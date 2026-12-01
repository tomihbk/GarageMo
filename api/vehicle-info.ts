import { ApiTypeEnum } from "./api-enum"
import { axios } from "./axios"
import type { VehicleForm, VehicleInfo } from "./index-records.types"

const ENDPOINT_vehicles = "/api/vehicles"
const ENDPOINT_vehicle = "/api/vehicle/info"

export const getAllVehicles = async () => {
  const { data } = await axios.get<VehicleInfo[]>(ENDPOINT_vehicles)
  return data
}

export const getVehicle = async (_vehicleId: number) => {
  const { data } = await axios.get<VehicleInfo>(ENDPOINT_vehicle, {
    params: { vehicleId: _vehicleId },
  })
  return data
}

export const addVehicle = async (_vehicleData: VehicleForm) => {
  const { data } = await axios.post(`${ENDPOINT_vehicles}/${ApiTypeEnum.ADD}`, _vehicleData)
  return data
}

export const updateVehicle = async (_vehicleData: VehicleForm) => {
  const { data } = await axios.put(`${ENDPOINT_vehicles}/${ApiTypeEnum.UPDATE}`, _vehicleData)
  return data
}

export const deleteVehicle = async (_vehicleId: number) => {
  const { data } = await axios.delete(`${ENDPOINT_vehicles}/${ApiTypeEnum.DELETE}`, {
    params: { id: _vehicleId }
  })
  return data
}
