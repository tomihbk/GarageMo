import { axios } from "./axios"
import type { ServerInfo, ServerVersion } from "./index-records.types"

const ENDPOINT = "/api/version"

export const getServerInfo = async () => {
  const { data } = await axios.get<ServerInfo>("/api/info")
  return data
}

export const getServerVersion = async () => {
  const { data } = await axios.get<ServerVersion>(ENDPOINT)
  return data
}
