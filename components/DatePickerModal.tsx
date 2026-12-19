import React from "react"
import DatePicker from "react-native-date-picker"
import useThemeStore from "~/stores/themeStore"

export interface DatePickerModalProps {
    open: boolean
    date: Date
    onConfirm: (date: Date) => void
    onCancel: () => void
}

// iOS uses DatePickerModal.ios.tsx
const DatePickerModal = (props: DatePickerModalProps) => {
    const { colorScheme } = useThemeStore()

    return <DatePicker modal mode="date" locale={Intl.DateTimeFormat().resolvedOptions().locale} theme={colorScheme} {...props} />
}

export default DatePickerModal
