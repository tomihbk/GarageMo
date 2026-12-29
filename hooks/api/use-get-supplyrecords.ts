import { useMutation, useQuery } from "@tanstack/react-query"
import {
  getSupplyRecords,
  addSupplyRecord,
  updateSupplyRecord,
  deleteSupplyRecord,
} from "~/api/supply-records"
import type { SupplyRecord } from "~/api/index-records.types"
import { queryClient } from "~/app/_layout"
import { recordKeys } from "./queryKeys"
import { useServerSupports } from "./use-get-serverversion"
import { ErrorTracking } from "~/utils/ErrorTracking"
import { useAnalytics } from "~/utils/Analytics"

const _queryClient = queryClient

export const useSupplyRecords = (vehicleId: number) => {
  const { isSupported } = useServerSupports("supplies")
  const query = useQuery<SupplyRecord>({
    queryKey: recordKeys.supply.allRecords(vehicleId),
    queryFn: async () => await getSupplyRecords(vehicleId),
    enabled: isSupported === true,
  })
  return query
}

export const useAddSupplyRecord = () => {
  const analytics = useAnalytics()
  const query = useMutation({
    mutationFn: async ({
      vehicleId,
      supplyRecord,
    }: {
      vehicleId: number
      supplyRecord: SupplyRecord
    }) => {
      ErrorTracking.addBreadcrumb("Adding supply record", "records.supply")
      return await addSupplyRecord(vehicleId, supplyRecord)
    },
    onError: (error) => analytics.recordActionFailed("supply", "create", error),
    onSuccess: (_, variables) => {
      analytics.recordCreated("supply")
      const { vehicleId } = variables
      _queryClient.invalidateQueries({
        queryKey: recordKeys.supply.allRecords(vehicleId),
      })
    },
  })
  return query
}

export const useUpdateSupplyRecord = () => {
  const analytics = useAnalytics()
  const query = useMutation({
    meta: { silentSuccess: true },
    mutationFn: async ({
      recordID,
      supplyRecord,
    }: {
      recordID: number
      vehicleId: number
      supplyRecord: SupplyRecord
    }) => {
      ErrorTracking.addBreadcrumb("Updating supply record", "records.supply")
      return await updateSupplyRecord(recordID, supplyRecord)
    },
    onError: (error) => analytics.recordActionFailed("supply", "update", error),
    onSuccess: (_, variables) => {
      analytics.recordUpdated("supply")
      const { vehicleId } = variables
      _queryClient.invalidateQueries({
        queryKey: recordKeys.supply.allRecords(vehicleId),
      })
    },
  })
  return query
}

export const useDeleteSupplyRecord = () => {
  const analytics = useAnalytics()
  const query = useMutation({
    mutationFn: async ({
      recordID,
    }: {
      recordID: number
      vehicleId: number
    }) => {
      ErrorTracking.addBreadcrumb("Deleting supply record", "records.supply")
      return await deleteSupplyRecord(recordID)
    },
    onError: (error) => analytics.recordActionFailed("supply", "delete", error),
    onSuccess: (_, variables) => {
      analytics.recordDeleted("supply")
      const { vehicleId } = variables
      _queryClient.invalidateQueries({
        queryKey: recordKeys.supply.allRecords(vehicleId),
      })
    },
  })
  return query
}
