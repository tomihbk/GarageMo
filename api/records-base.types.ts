export type ExtraField = {
  name: string
  value: string
  isRequired?: boolean
  fieldType?: number
}
export type RecordFile = {
  name: string
  location: string
  isPending: boolean
}
export type RecordBase = {
  id?: string,
  date: string
  odometer?: string
  description?: string
  notes?: string
  cost: string
  tags?: string
  extraFields?: ExtraField[]
  files?: RecordFile[]
}[]
