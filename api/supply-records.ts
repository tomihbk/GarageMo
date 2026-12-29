import { ApiTypeEnum } from "./api-enum"
import { axios } from "./axios"
import type { SupplyRecord } from "./index-records.types"

const ENDPOINT = "/api/vehicle/supplyrecords"

export const getSupplyRecords = async (_vehicleId: number) => {
  const { data } = await axios.get<SupplyRecord>(ENDPOINT, {
    params: { vehicleId: _vehicleId },
  })
  return data
}

export const addSupplyRecord = async (
  _vehicleId: number,
  _supplyRecordData: SupplyRecord
) => {
  const { data } = await axios.post(`${ENDPOINT}/${ApiTypeEnum.ADD}`, {
    vehicleId: _vehicleId,
    ..._supplyRecordData[0],
  })
  return data
}

export const updateSupplyRecord = async (
  _recordID: number,
  _supplyRecordData: SupplyRecord
) => {
  const { data } = await axios.put(`${ENDPOINT}/${ApiTypeEnum.UPDATE}`, {
    id: _recordID,
    ..._supplyRecordData[0],
  })
  return data
}

export const deleteSupplyRecord = async (
  _recordID: number
) => {
  const { data } = await axios.delete(`${ENDPOINT}/${ApiTypeEnum.DELETE}`, {
    params: { id: _recordID }
  })
  return data
}
