import { axios } from "./axios"
import type { RecordExtraFields } from "./index-records.types"

const ENDPOINT = "/api/extrafields"

export const getExtraFields = async () => {
  const { data } = await axios.get<RecordExtraFields>(ENDPOINT)
  return data
}
