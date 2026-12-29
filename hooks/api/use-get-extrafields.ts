import { useQuery } from "@tanstack/react-query"
import { getExtraFields } from "~/api/extra-fields"
import type { ExtraFieldDefinition, RecordExtraFields } from "~/api/index-records.types"
import { FuelFunctionStore, OdometerFunctionStore, RepairFunctionStore, ServiceFunctionStore, SupplyFunctionStore, TaxFunctionStore, UpgradeFunctionStore } from "~/stores/RecordButtons"
import { useServerSupports } from "./use-get-serverversion"

const QUERY_KEY = "extrafields"

// LubeLogger has no extra fields on reminders
const SERVER_RECORD_TYPE: Record<string, string> = {
  [FuelFunctionStore.key]: "GasRecord",
  [OdometerFunctionStore.key]: "OdometerRecord",
  [ServiceFunctionStore.key]: "ServiceRecord",
  [RepairFunctionStore.key]: "RepairRecord",
  [UpgradeFunctionStore.key]: "UpgradeRecord",
  [TaxFunctionStore.key]: "TaxRecord",
  [SupplyFunctionStore.key]: "SupplyRecord",
}

// The fields set up on the server for a record type. Undefined while unknown: loading, failed or server too old
export const useExtraFields = (recordType: string): ExtraFieldDefinition[] | undefined => {
  const { isSupported } = useServerSupports("extraFields")
  const serverRecordType = SERVER_RECORD_TYPE[recordType]
  const { data } = useQuery<RecordExtraFields>({
    queryKey: [QUERY_KEY],
    queryFn: async () => await getExtraFields(),
    enabled: isSupported === true && !!serverRecordType,
  })

  if (!Array.isArray(data)) return undefined
  return data.find((item) => item.recordType === serverRecordType)?.extraFields ?? []
}
