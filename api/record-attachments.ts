import { randomUUID } from "expo-crypto";
import { Directory, File, Paths } from "expo-file-system";
import { fetch } from "expo/fetch";
import type { DocumentPickerAsset } from "expo-document-picker";
import { getAuthHeaders, getServerSettings } from "./axios";
import type { RecordFile } from "./records-base.types";

export type RecordAttachment = RecordFile | DocumentPickerAsset;

const getDocumentPath = (location: string) =>
  /^\/?documents\/[a-z0-9][a-z0-9._-]*$/i.test(location)
    ? location.replace(/^\//, "")
    : null;

const request = (path: string, body?: FormData) => {
  const { baseURL, ...auth } = getServerSettings();
  return fetch(`${baseURL.replace(/\/+$/, "")}/${path}`, {
    method: body ? "POST" : "GET",
    headers: getAuthHeaders(auth),
    body,
    redirect: "error",
  });
};

const uploadAttachment = async (
  asset: DocumentPickerAsset,
): Promise<RecordFile> => {
  const body = new FormData();
  const source = new File(asset.uri);
  // The picker can give its cache copy a generated name. Expo fetch reads File.name directly.
  Object.defineProperty(source, "name", { value: asset.name });
  body.append("documents", source);
  const response = await request("api/documents/upload", body);
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(
      typeof error?.message === "string"
        ? error.message
        : `Attachment upload failed (HTTP ${response.status}).`,
    );
  }
  const files: RecordFile[] = await response.json();
  const file =
    Array.isArray(files) && files.length === 1 ? files[0] : undefined;
  if (
    typeof file?.name !== "string" ||
    typeof file.location !== "string" ||
    !getDocumentPath(file.location)
  ) {
    throw new Error(
      "The server returned an invalid attachment upload response.",
    );
  }
  // Expo percent-encodes the multipart filename. Keep the original display name.
  return { ...file, name: asset.name };
};

export const uploadRecordAttachments = async (
  attachments: RecordAttachment[],
  onUpload: (attachments: RecordAttachment[]) => void,
): Promise<RecordFile[]> => {
  const files: RecordFile[] = [];
  const remaining = [...attachments];
  for (const [index, attachment] of attachments.entries()) {
    if ("location" in attachment) {
      files.push(attachment);
    } else {
      const file = await uploadAttachment(attachment);
      files.push(file);
      remaining[index] = file;
      // Keep completed uploads in the form when a later upload or the record save fails.
      onUpload([...remaining]);
    }
  }
  return files;
};

export const downloadRecordAttachment = async (attachment: RecordFile) => {
  const path = getDocumentPath(attachment.location);
  if (!path) throw new Error("This attachment has an invalid file path.");

  const response = await request(path);
  if (!response.ok)
    throw new Error(`Could not open the attachment (HTTP ${response.status}).`);

  const directory = new Directory(
    Paths.cache,
    "record-attachments",
    randomUUID(),
  );
  const safeName = attachment.name.replace(/[^\p{L}\p{N} ._()-]/gu, "_").trim();
  const file = new File(
    directory,
    safeName && !/^\.+$/.test(safeName) ? safeName : "attachment",
  );
  try {
    directory.create({ intermediates: true });
    if (!response.body) throw new Error("The attachment download was empty.");
    file.create();
    await response.body.pipeTo(file.writableStream());
    return file;
  } catch (error) {
    if (directory.exists) directory.delete();
    throw error;
  }
};
