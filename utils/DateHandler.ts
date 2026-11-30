const locale = Intl.DateTimeFormat().resolvedOptions().locale

const DateHandler = (
  date: string,
  getISODate: boolean = false,
  format: {
    year?: "2-digit" | "numeric",
    month?: "short" | "2-digit" | "numeric",
    day?: "2-digit" | "numeric",
  } = {
    year: "2-digit",
    month: "short",
    day: "2-digit",
  }
): Date | string => {
  // API dates are yyyy-MM-dd on every server locale (culture-invariant header), read as a local calendar date
  const [YYYY, MM, DD] = date.split("-").map((part) => parseInt(part, 10))
  // Months start by 0 and not 1, don't ask me why
  const parsedDate = new Date(YYYY, MM - 1, DD)
  return getISODate ? parsedDate : parsedDate.toLocaleDateString(locale, format)
}

const GetWeekday = (date: string) => {
  return (DateHandler(date, true) as Date).toLocaleDateString(Intl.DateTimeFormat().resolvedOptions().locale, { weekday: 'long' }).replace(/^./, c => c.toUpperCase())
} 

// yyyy-MM-dd is parsed the same by every server locale (M/D/YYYY was misread as D/M on non-US servers)
const ConvertDateToAPIFormat = (date: Date) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

export { GetWeekday, ConvertDateToAPIFormat }
export default DateHandler