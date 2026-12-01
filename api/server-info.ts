import { axios } from "./axios"
import type { ServerVersion } from "./index-records.types"

const ENDPOINT = "/api/version"

export const getServerVersion = async () => {
  const { data } = await axios.get<ServerVersion>(ENDPOINT)
  return data
}
