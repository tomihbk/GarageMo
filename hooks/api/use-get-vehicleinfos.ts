import { useMutation, useQuery } from "@tanstack/react-query"
import type { VehicleForm, VehicleInfo } from "~/api/index-records.types"
import { getAllVehicles, getVehicle, addVehicle, updateVehicle, deleteVehicle } from "~/api/vehicle-info"
import { queryClient } from "~/app/_layout"
import { ErrorTracking } from "~/utils/ErrorTracking"
import { useAnalytics } from "~/utils/Analytics"
import { VEHICLE_KEY as QUERY_KEY } from "./queryKeys"

export const getQueryKey = (
  requestType?: string,
  vehicleId?: number,
  vehicleInfo?: VehicleInfo,
  imageLocation?: string
) => {
  if (vehicleInfo) return [QUERY_KEY, vehicleInfo]
  if (imageLocation) return [QUERY_KEY, imageLocation]
  if (vehicleId) return [QUERY_KEY, requestType, vehicleId]
  return [QUERY_KEY, requestType]
}

export const useGetAllVehicles = () => {
  const query = useQuery<VehicleInfo[]>({
    queryKey: getQueryKey("all-vehicules-data"),
    queryFn: async () => await getAllVehicles(),
  })
  return query
}

export const useGetVehicle = (vehicleId: number) => {
  const query = useQuery<VehicleInfo>({
    queryKey: getQueryKey("vehicule-data", vehicleId),
    queryFn: async () => await getVehicle(vehicleId),
  })
  return query
}

// Every vehicle query (list and single vehicle) starts with QUERY_KEY, so one invalidation refreshes them all
const refreshVehicles = () => queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })

export const useAddVehicle = () => {
  const analytics = useAnalytics()
  const query = useMutation({
    mutationFn: async (vehicle: VehicleForm) => {
      ErrorTracking.addBreadcrumb("Adding vehicle", "vehicles")
      return await addVehicle(vehicle)
    },
    onError: (error) => analytics.vehicleActionFailed("create", error),
    onSuccess: () => {
      analytics.vehicleAdded()
      refreshVehicles()
    },
  })
  return query
}

export const useUpdateVehicle = () => {
  const analytics = useAnalytics()
  const query = useMutation({
    meta: { silentSuccess: true },
    mutationFn: async (vehicle: VehicleForm) => {
      ErrorTracking.addBreadcrumb("Updating vehicle", "vehicles")
      return await updateVehicle(vehicle)
    },
    onError: (error) => analytics.vehicleActionFailed("update", error),
    onSuccess: () => {
      analytics.vehicleUpdated()
      refreshVehicles()
    },
  })
  return query
}

export const useDeleteVehicle = () => {
  const analytics = useAnalytics()
  const query = useMutation({
    mutationFn: async (vehicleId: number) => {
      ErrorTracking.addBreadcrumb("Deleting vehicle", "vehicles")
      return await deleteVehicle(vehicleId)
    },
    onError: (error) => analytics.vehicleActionFailed("delete", error),
    onSuccess: () => {
      analytics.vehicleDeleted()
      refreshVehicles()
    },
  })
  return query
}
