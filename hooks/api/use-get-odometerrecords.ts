import { useMutation, useQuery } from "@tanstack/react-query"
import {
  getOdometerRecords,
  addOdometerRecord,
  getLastOdometerRecord,
  updateOdometerRecord,
  deleteOdometerRecord,
} from "~/api/odometer-records"
import type { OdometerRecord } from "~/api/index-records.types"
import { queryClient } from "~/app/_layout"
import { recordKeys } from "./queryKeys"
import { ErrorTracking } from "~/utils/ErrorTracking"
import { useAnalytics } from "~/utils/Analytics"

const _queryClient = queryClient

export const useOdometerRecords = (vehicleId: number) => {
  const query = useQuery<OdometerRecord>({
    queryKey: recordKeys.odometer.allRecords(vehicleId),
    queryFn: async () => await getOdometerRecords(vehicleId),
  })
  return query
}

export const useLastOdometerRecord = (vehicleId: number) => {
  const query = useQuery<OdometerRecord>({
    queryKey: recordKeys.odometer.last(vehicleId),
    queryFn: async () => await getLastOdometerRecord(vehicleId),
  })
  return query
}

export const useAddOdometerRecord = () => {
  const analytics = useAnalytics()
  const query = useMutation({
    mutationFn: async ({
      vehicleId,
      odometerRecord,
    }: {
      vehicleId: number
      odometerRecord: OdometerRecord
    }) => {
      ErrorTracking.addBreadcrumb("Adding odometer record", "records.odometer")
      return await addOdometerRecord(vehicleId, odometerRecord)
    },
    onError: (error) => analytics.recordActionFailed("odometer", "create", error),
    onSuccess: (_, variables) => {
      analytics.recordCreated("odometer")
      const { vehicleId } = variables
      _queryClient.invalidateQueries({
        queryKey: recordKeys.odometer.allRecords(vehicleId),
      })
    },
  })
  return query
}

export const useUpdateOdometerRecord = () => {
  const analytics = useAnalytics()
  const query = useMutation({
    meta: { silentSuccess: true },
    mutationFn: async ({
      recordID,
      vehicleId,
      odometerRecord,
    }: {
      recordID: number
      vehicleId: number
      odometerRecord: OdometerRecord
    }) => {
      ErrorTracking.addBreadcrumb(
        "Updating odometer record",
        "records.odometer",
      )
      return await updateOdometerRecord(recordID, odometerRecord)
    },
    onError: (error) => analytics.recordActionFailed("odometer", "update", error),
    onSuccess: (_, { vehicleId }) => {
      analytics.recordUpdated("odometer")
      _queryClient.invalidateQueries({
        queryKey: recordKeys.odometer.allRecords(vehicleId),
      })
    },
  })
  return query
}

export const useDeleteOdometerRecord = () => {
  const analytics = useAnalytics()
  const query = useMutation({
    mutationFn: async ({
      recordID,
      vehicleId,
    }: {
      recordID: number
      vehicleId: number
    }) => {
      ErrorTracking.addBreadcrumb(
        "Deleting odometer record",
        "records.odometer",
      )
      return await deleteOdometerRecord(recordID)
    },
    onError: (error) => analytics.recordActionFailed("odometer", "delete", error),
    onSuccess: (_, variables) => {
      analytics.recordDeleted("odometer")
      const { vehicleId } = variables
      _queryClient.invalidateQueries({
        queryKey: recordKeys.odometer.allRecords(vehicleId),
      })
    },
  })
  return query
}
