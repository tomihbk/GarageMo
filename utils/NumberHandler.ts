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

const wholePriceFmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 })
const centsPriceFmt = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// Prices: "58" rather than "58.00", but "58.50" rather than "58.5"
export const FormatPrice = (value: number | string): string => {
  const rounded = Math.round(Number(value) * 100) / 100
  return Number.isInteger(rounded) ? wholePriceFmt.format(rounded) : centsPriceFmt.format(rounded)
}

// Built once per currency: creating Intl formatters on every card render is slow on Hermes
const currencyFormatters: Record<string, { whole: Intl.NumberFormat, cents: Intl.NumberFormat } | null> = {}
const getCurrencyFormatters = (currency: string) => {
  if (!(currency in currencyFormatters)) {
    try {
      const options: Intl.NumberFormatOptions = { style: "currency", currency, currencyDisplay: "narrowSymbol" }
      currencyFormatters[currency] = {
        whole: new Intl.NumberFormat(locale, { ...options, minimumFractionDigits: 0, maximumFractionDigits: 0 }),
        // The currency's own decimals: none for yen or won
        cents: new Intl.NumberFormat(locale, options),
      }
    } catch {
      // Unknown code or no currency support in the engine: the caller falls back to the code
      currencyFormatters[currency] = null
    }
  }
  return currencyFormatters[currency]
}

// Amounts with the symbol where the phone's language puts it: "$58", "58 €", "58,50 kr"
export const FormatCurrency = (value: number | string, currency: string): string => {
  const rounded = Math.round(Number(value) * 100) / 100
  const formatters = getCurrencyFormatters(currency)
  if (!formatters) return `${currency} ${FormatPrice(rounded)}`
  return (Number.isInteger(rounded) ? formatters.whole : formatters.cents).format(rounded)
}

// Decimal form input: the keyboard may type "," or "." depending on the phone language, we always keep one "."
export const SanitizeDecimalInput = (text: string): string => {
  const numericValue = text.replace(/,/g, ".").replace(/[^0-9.]/g, "")
  const firstDot = numericValue.indexOf(".")
  if (firstDot === -1) return numericValue

  // "12.5.3" becomes "12.53": extra dots are dropped
  return numericValue.slice(0, firstDot + 1) + numericValue.slice(firstDot + 1).replace(/\./g, "")
}

// Form values are strings, but the server must receive numbers: it parses strings with its own locale ("35.5" becomes 355 on a de-DE server)
const DECIMAL_FIELDS = ["cost", "fuelConsumed"]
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