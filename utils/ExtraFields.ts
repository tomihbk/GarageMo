import type { ExtraField, ExtraFieldDefinition } from "~/api/index-records.types"

// Position = the number the API uses for the type on a record's fields
const FIELD_TYPES: ExtraFieldDefinition["fieldType"][] = ["Text", "Number", "Decimal", "Date", "Time", "Location"]

// The fields to show in a form. Without the server's list, only those already filled in on the record are known
export const GetVisibleExtraFields = (definitions: ExtraFieldDefinition[] | undefined, values: ExtraField[]): ExtraFieldDefinition[] =>
  definitions ?? values.map(({ name, isRequired, fieldType }) => ({ name, isRequired: !!isRequired, fieldType: FIELD_TYPES[fieldType ?? 0] ?? "Text" }))

export const GetExtraFieldValue = (values: ExtraField[], name: string): string => values.find((item) => item.name === name)?.value ?? ""

// Other values are kept, including those of fields since removed from the server settings
export const SetExtraFieldValue = (values: ExtraField[], field: ExtraFieldDefinition, value: string): ExtraField[] => {
  const updated = { name: field.name, value, isRequired: field.isRequired, fieldType: FIELD_TYPES.indexOf(field.fieldType) }
  return values.some((item) => item.name === field.name)
    ? values.map((item) => (item.name === field.name ? updated : item))
    : [...values, updated]
}

export const GetExtraFieldError = (field: ExtraFieldDefinition, value: string): string | undefined =>
  field.isRequired && !value.trim() ? "Required Field" : undefined

const pad = (value: number) => String(value).padStart(2, "0")

export const IsSupportedDateFormat = (format: string): boolean =>
  [...(format.match(/[a-z]+/gi) ?? [])].map((part) => part[0]).sort().join("") === "Mdy" && /yyyy/.test(format) && !/MMM|ddd/.test(format)

// Extra dates are saved as text in the server's format, zero-padded like LubeLogger's web form
export const FormatExtraDate = (date: Date, format: string): string =>
  format.replace(/y+|M+|d+/g, (part) => (part[0] === "y" ? String(date.getFullYear()) : pad(part[0] === "M" ? date.getMonth() + 1 : date.getDate())))

export const ParseExtraDate = (value: string, format: string): Date | undefined => {
  const parts = format.match(/y+|M+|d+/g) ?? []
  const numbers = value.match(/\d+/g) ?? []
  if (numbers.length !== 3) return undefined

  const get = (letter: string) => Number(numbers[parts.findIndex((part) => part[0] === letter)])
  const date = new Date(get("y"), get("M") - 1, get("d"))
  // Rejects dates written in another order: "2026-12-28" read as month/day/year
  return date.getFullYear() === get("y") && date.getMonth() === get("M") - 1 && date.getDate() === get("d") ? date : undefined
}

export const FormatExtraTime = (date: Date): string => `${pad(date.getHours())}:${pad(date.getMinutes())}`

export const ParseExtraTime = (value: string): Date | undefined => {
  const [, hours, minutes] = value.trim().match(/^([01]?\d|2[0-3]):([0-5]\d)$/) ?? []
  if (!hours) return undefined
  const date = new Date()
  date.setHours(Number(hours), Number(minutes), 0, 0)
  return date
}

// Like LubeLogger's web form, only filled in fields are saved
export const ConvertExtraFieldsToAPI = (values: ExtraField[]): ExtraField[] =>
  values.filter((item) => item.value?.trim()).map((item) => ({ ...item, value: item.value.trim() }))
