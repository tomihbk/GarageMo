const locale = Intl.DateTimeFormat().resolvedOptions().locale
const fmt = new Intl.NumberFormat(locale, {
  useGrouping:  true,          // thousand separators
  minimumFractionDigits: 0,    // adjust as needed
  maximumFractionDigits: 2
})

const NumberHandler = (
  number: number,
): string => {
  return fmt.format(number)
}

// Prices never show trailing zeros, to save space: "58", "58.5", "58.25"
export const FormatPrice = (value: number | string): string => fmt.format(Math.round(Number(value) * 100) / 100)

// Built once per currency: creating Intl formatters on every card render is slow on Hermes
const currencyFormatters: Record<string, Intl.NumberFormat | null> = {}
const getCurrencyFormatter = (currency: string) => {
  if (!(currency in currencyFormatters)) {
    try {
      // At most the currency's own decimals: none for yen or won
      currencyFormatters[currency] = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", minimumFractionDigits: 0 })
    } catch {
      // Unknown code or no currency support in the engine: the caller falls back to the code
      currencyFormatters[currency] = null
    }
  }
  return currencyFormatters[currency]
}

// Amounts with the symbol where the phone's language puts it: "$58", "58 €", "58,5 kr"
export const FormatCurrency = (value: number | string, currency: string): string => {
  const rounded = Math.round(Number(value) * 100) / 100
  const formatter = getCurrencyFormatter(currency)
  return formatter ? formatter.format(rounded) : `${currency} ${FormatPrice(rounded)}`
}

// Decimal form input: the keyboard may type "," or "." depending on the phone language, we always keep one "."
export const SanitizeDecimalInput = (text: string): string => {
  const numericValue = text.replace(/,/g, ".").replace(/[^0-9.]/g, "")
  const firstDot = numericValue.indexOf(".")
  if (firstDot === -1) return numericValue

  // "12.5.3" becomes "12.53": extra dots are dropped
  return numericValue.slice(0, firstDot + 1) + numericValue.slice(firstDot + 1).replace(/\./g, "")
}

// Total of a fill-up from its price per unit, rounded like LubeLogger's web form. Empty until both values are valid
export const FuelTotalCost = (pricePerUnit: string, volume: string): string => {
  if (!pricePerUnit.trim() || !volume.trim()) return ""
  const total = Number(pricePerUnit) * Number(volume)
  return isNaN(total) ? "" : total.toFixed(2)
}

// Form values are strings, but the server must receive numbers: it parses strings with its own locale ("35.5" becomes 355 on a de-DE server)
const DECIMAL_FIELDS = ["cost", "fuelConsumed", "partQuantity"]
const INTEGER_FIELDS = ["odometer", "initialOdometer", "dueOdometer"]

export const ConvertFormToAPINumbers = (record: object) => {
  const payload: Record<string, unknown> = { ...record }

  for (const key of [...DECIMAL_FIELDS, ...INTEGER_FIELDS]) {
    const value = payload[key]
    // Empty or invalid values are sent as they are, so the server answers with its own validation message
    if (typeof value !== "string" || value.trim() === "") continue

    const number = Number(value)
    const isValid = INTEGER_FIELDS.includes(key) ? Number.isInteger(number) : !isNaN(number)
    if (isValid) payload[key] = number
  }

  return payload
}
export default NumberHandler