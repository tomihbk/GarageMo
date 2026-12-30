export const MIN_SERVER_VERSION = "1.5.3"
// Update when the app has been tested against a newer LubeLogger release
export const TESTED_SERVER_VERSION = "1.7.5"

export const FEATURE_MIN_VERSION = {
  vehicleManagement: "1.5.6",
  extraFields: "1.5.4",
  supplies: "1.5.5",
  serverInfo: "1.6.5",
  attachmentApiKeyDownload: "1.6.5",
}

const KNOWN_ISSUES = [
  { version: "1.6.9", message: "This version has a known bug: adding fuel records fails. It is fixed in LubeLogger 1.7.0." },
]

const ParseVersion = (version: string) => {
  return version.trim().replace(/^v/i, "").split(".").map((part) => parseInt(part, 10) || 0)
}

// -1 when a is older than b, 0 when equal, 1 when newer
export const CompareVersions = (a: string, b: string): number => {
  const partsA = ParseVersion(a)
  const partsB = ParseVersion(b)

  for (let i = 0; i < Math.max(partsA.length, partsB.length); i++) {
    const difference = (partsA[i] ?? 0) - (partsB[i] ?? 0)
    if (difference !== 0) return difference > 0 ? 1 : -1
  }
  return 0
}

export const IsServerAtLeast = (serverVersion: string | undefined, minVersion: string): boolean => {
  if (!serverVersion) return false
  return CompareVersions(serverVersion, minVersion) >= 0
}

export type ServerCompatibility = {
  status: "supported" | "untested" | "knownIssue" | "unsupported"
  message: string
}

export const GetServerCompatibility = (serverVersion: string): ServerCompatibility => {
  const knownIssue = KNOWN_ISSUES.find((issue) => CompareVersions(serverVersion, issue.version) === 0)
  if (knownIssue) {
    return { status: "knownIssue", message: `${knownIssue.message} Please update your server.` }
  }

  if (CompareVersions(serverVersion, MIN_SERVER_VERSION) < 0) {
    return { status: "unsupported", message: `This app needs LubeLogger ${MIN_SERVER_VERSION} or newer. Some screens may not work until you update your server.` }
  }

  if (CompareVersions(serverVersion, TESTED_SERVER_VERSION) > 0) {
    return { status: "untested", message: `This app was tested up to LubeLogger ${TESTED_SERVER_VERSION}. Everything should work, but if something doesn't, please let us know.` }
  }

  return { status: "supported", message: `Fully supported: this app works with LubeLogger v${MIN_SERVER_VERSION} to v${TESTED_SERVER_VERSION}` }
}
