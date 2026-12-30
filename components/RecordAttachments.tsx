import React, { useRef, useState, type RefObject } from "react";
import { Linking, Text, View } from "react-native";
import { Paperclip, Plus, X } from "lucide-react-native";
import {
  downloadRecordAttachment,
  type RecordAttachment,
} from "~/api/record-attachments";
import AnimatedPressable from "~/components/Animations/AnimatedPressable";
import { useServerSupports } from "~/hooks/api";
import { useTheme } from "~/hooks/useTheme";
import ServerSettingsStore from "~/stores/serverSettingsStore";
import tw from "~/tw.config";

type Props = {
  value: RecordAttachment[];
  onChange: (attachments: RecordAttachment[]) => void;
  disabled: boolean;
  isSaving: RefObject<boolean>;
  color?: string;
};

export default function RecordAttachments({
  value,
  onChange,
  disabled,
  isSaving,
  color,
}: Props) {
  const theme = useTheme();
  const { isSupported: supportsKeyDownloads } = useServerSupports(
    "attachmentApiKeyDownload",
  );
  const usesApiKey = ServerSettingsStore(
    (state) => state.settings?.authType === "apiKey",
  );
  const operation = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (action: () => Promise<void>) => {
    if (operation.current || isSaving.current) return;
    operation.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (issue) {
      setError(
        issue instanceof Error
          ? issue.message
          : "Could not access the attachment.",
      );
    } finally {
      operation.current = false;
      setBusy(false);
    }
  };

  const pick = () =>
    run(async () => {
      try {
        const { getDocumentAsync } = await import("expo-document-picker");
        const result = await getDocumentAsync({
          multiple: true,
          copyToCacheDirectory: true,
        });
        if (!result.canceled && !isSaving.current)
          onChange([...value, ...result.assets]);
      } catch {
        throw new Error("Could not select the attachment.");
      }
    });

  const open = (attachment: RecordAttachment) =>
    run(async () => {
      if (
        "location" in attachment &&
        /^https?:\/\//i.test(attachment.location)
      ) {
        await Linking.openURL(attachment.location).catch(() => {
          throw new Error("Could not open the attachment link.");
        });
        return;
      }
      if (
        "location" in attachment &&
        usesApiKey &&
        supportsKeyDownloads === false
      ) {
        throw new Error(
          "Opening uploaded files with an API key requires LubeLogger 1.6.5 or newer.",
        );
      }
      try {
        const { isAvailableAsync, shareAsync } = await import("expo-sharing");
        if (!(await isAvailableAsync()))
          throw new Error("Opening files is unavailable on this device.");
        const file =
          "uri" in attachment
            ? attachment
            : await downloadRecordAttachment(attachment);
        const mimeType =
          "location" in attachment && "type" in file
            ? file.type
            : "mimeType" in attachment
              ? attachment.mimeType
              : undefined;
        await shareAsync(file.uri, {
          mimeType: mimeType || "application/octet-stream",
        });
      } catch {
        throw new Error("Could not open the attachment.");
      }
    });

  const locked = disabled || busy;
  const accent = color ?? theme.colors.text.link;
  return (
    <View style={tw`mt-3 gap-2`}>
      <Text
        style={[
          tw`font-HKGrotesk-SemiBold text-base`,
          { color: theme.colors.text.primary },
        ]}
      >
        Attachments
      </Text>
      {value.map((attachment, index) => (
        <View
          key={`${"location" in attachment ? attachment.location : attachment.uri}:${index}`}
          style={[
            tw`flex-row items-center rounded-lg border`,
            {
              borderColor: theme.colors.border.default,
              backgroundColor: theme.colors.background.field,
            },
          ]}
        >
          <AnimatedPressable
            accessibilityRole="button"
            accessibilityLabel={`Open ${attachment.name}`}
            onPress={() => open(attachment)}
            disabled={locked}
            style={tw`flex-1 min-h-11 flex-row items-center gap-2 px-3 py-2`}
          >
            <Paperclip size={16} color={theme.colors.text.secondary} />
            <Text
              numberOfLines={1}
              style={[
                tw`flex-1 font-HKGrotesk-Regular`,
                { color: theme.colors.text.primary },
              ]}
            >
              {attachment.name}
            </Text>
          </AnimatedPressable>
          <AnimatedPressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${attachment.name}`}
            onPress={() => {
              if (operation.current || isSaving.current) return;
              setError("");
              onChange(value.filter((_, itemIndex) => itemIndex !== index));
            }}
            disabled={locked}
            style={tw`min-w-11 min-h-11 items-center justify-center`}
          >
            <X size={18} color={theme.colors.text.secondary} />
          </AnimatedPressable>
        </View>
      ))}
      <AnimatedPressable
        accessibilityRole="button"
        accessibilityState={{ disabled: locked }}
        onPress={pick}
        disabled={locked}
        style={[
          tw`min-h-13 flex-row items-center gap-3 rounded-xl border border-dashed px-3 py-2`,
          {
            backgroundColor: theme.colors.background.field,
            borderColor: accent + "80",
            opacity: locked ? 0.5 : 1,
          },
        ]}
      >
        <View
          style={[
            tw`h-8 w-8 items-center justify-center rounded-full`,
            { backgroundColor: accent + "1A" },
          ]}
        >
          <Paperclip size={17} color={accent} />
        </View>
        <Text
          style={[
            tw`flex-1 font-HKGrotesk-SemiBold text-base`,
            { color: theme.colors.text.primary },
          ]}
        >
          Add attachments
        </Text>
        <Plus size={18} color={accent} />
      </AnimatedPressable>
      {!!error && (
        <Text
          accessibilityLiveRegion="polite"
          style={{ color: theme.colors.status.danger }}
        >
          {error}
        </Text>
      )}
    </View>
  );
}
