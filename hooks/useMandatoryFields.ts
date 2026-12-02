import { useGetAllVehicles } from "~/hooks/api"
import { IsFieldVisible } from "~/stores/RecordButtons/visible-field.types"

type RecordRules = { mandatoryFields: IsFieldVisible, allowsOptionalOdometer?: boolean }

// The record type's fixed rules, with the odometer made optional when the vehicle allows it.
// Older servers don't send odometerOptional, so the fixed rules apply unchanged.
export const useMandatoryFields = (recordType: RecordRules, vehicleId: number): IsFieldVisible => {
    const { data: vehicles } = useGetAllVehicles()
    const vehicle = Array.isArray(vehicles) ? vehicles.find((item) => item.id === vehicleId) : undefined

    if (!recordType.allowsOptionalOdometer || !vehicle?.odometerOptional) return recordType.mandatoryFields
    return { ...recordType.mandatoryFields, odometer: false }
}
