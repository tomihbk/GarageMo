import { useQuery } from "@tanstack/react-query"
import type { ServerInfo, ServerVersion } from "~/api/index-records.types"
import { getServerInfo, getServerVersion } from "~/api/server-info"
import { FEATURE_MIN_VERSION, IsServerAtLeast } from "~/utils/VersionHandler"

const QUERY_KEY = "serverversion"

export const useServerVersion = (enabled = true) => {
  const query = useQuery<ServerVersion>({
    queryKey: [QUERY_KEY],
    queryFn: async () => await getServerVersion(),
    staleTime: 60 * 60 * 1000,
    enabled,
  })
  return query
}

// isSupported stays undefined until the version is known, so nothing is shown as unavailable while loading
export const useServerSupports = (feature: keyof typeof FEATURE_MIN_VERSION) => {
  const { data } = useServerVersion()
  const serverVersion = data?.currentVersion
  const isSupported = serverVersion ? IsServerAtLeast(serverVersion, FEATURE_MIN_VERSION[feature]) : undefined

  return { isSupported, serverVersion, minVersion: FEATURE_MIN_VERSION[feature] }
}

// The server's own short date format, like "dd.MM.yyyy". Undefined when the server is too old to tell
export const useServerDateFormat = (enabled: boolean): string | undefined => {
  const { isSupported } = useServerSupports("serverInfo")
  const { data } = useQuery<ServerInfo>({
    queryKey: ["serverinfo"],
    queryFn: async () => await getServerInfo(),
    staleTime: 60 * 60 * 1000,
    enabled: enabled && isSupported === true,
  })
  return data?.dateFormat
}
