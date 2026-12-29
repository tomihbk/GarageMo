import { IsFieldVisible } from "./visible-field.types"

export interface SupplyFunctionStoreProp {
  key: string
  buttonColor: { light: string; dark: string }
  visibleFields: IsFieldVisible
  mandatoryFields: IsFieldVisible
}

// Part number, supplier, cost and quantity are in SupplyFields, so the shared cost field is hidden
const SupplyFunctionStore: SupplyFunctionStoreProp = {
  key: "supply",
  buttonColor: {
    light: "#0284C7",
    dark: "#38BDF8",
  },
  visibleFields: {
    date: true,
    initialOdometer: false,
    odometer: false,
    cost: false,
    notes: true,
    description: true,
    fuelConsumed: false,
    isFulltoFill: false,
    missedFuelUp: false,
    tags: true,
    dueOdometer: false,
    dueDate: false,
    metric: false,
  },
  mandatoryFields: {
    date: true,
    initialOdometer: false,
    odometer: false,
    cost: false,
    notes: false,
    description: true,
    fuelConsumed: false,
    isFulltoFill: false,
    missedFuelUp: false,
    tags: false,
    dueOdometer: false,
    dueDate: false,
    metric: false,
  },
}

export default SupplyFunctionStore
