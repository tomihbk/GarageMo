import React from "react"
import DatePicker from "react-native-date-picker"
import useThemeStore from "~/stores/themeStore"

export interface DatePickerModalProps {
    open: boolean
    date: Date
    mode?: "date" | "time"
    onConfirm: (date: Date) => void
    onCancel: () => void
}

// iOS uses DatePickerModal.ios.tsx
const DatePickerModal = ({ mode = "date", ...props }: DatePickerModalProps) => {
    const { colorScheme } = useThemeStore()

    return <DatePicker modal mode={mode} locale={Intl.DateTimeFormat().resolvedOptions().locale} theme={colorScheme} {...props} />
}

export default DatePickerModal
