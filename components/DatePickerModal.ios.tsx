import DateTimePicker from "@react-native-community/datetimepicker"
import React, { useState } from "react"
import { useTranslation } from "react-i18next"
import { Modal, Pressable, StyleSheet, Text, View } from "react-native"
import AnimatedPressable from "~/components/Animations/AnimatedPressable"
import type { DatePickerModalProps } from "~/components/DatePickerModal"
import { useTheme } from "~/hooks/useTheme"
import useThemeStore from "~/stores/themeStore"
import tw from "~/tw.config"

const DatePickerModal = ({ open, date, mode = "date", onConfirm, onCancel }: DatePickerModalProps) => {
    const { t } = useTranslation()
    const theme = useTheme()
    const { colorScheme } = useThemeStore()
    // The calendar reports every tap, the form only gets the date on Done
    const [draft, setDraft] = useState<Date | null>(null)

    const cancel = () => {
        setDraft(null)
        onCancel()
    }

    const confirm = () => {
        setDraft(null)
        onConfirm(draft ?? date)
    }

    return (
        <Modal visible={open} transparent animationType="fade" onRequestClose={cancel}>
            <View style={tw`flex-1 items-center justify-center`}>
                <Pressable style={[StyleSheet.absoluteFill, tw`bg-black/50`]} onPress={cancel} accessibilityRole="button" accessibilityLabel={t("Cancel")} />
                <View style={[tw`rounded-2xl border p-3`, { backgroundColor: theme.colors.background.default, borderColor: theme.colors.border.default }]}>
                    <DateTimePicker mode={mode} display={mode === "time" ? "spinner" : "inline"} value={draft ?? date} locale={Intl.DateTimeFormat().resolvedOptions().locale} themeVariant={colorScheme} style={tw`w-80`}
                        onChange={(_, selected) => selected && setDraft(selected)}
                    />
                    <View style={tw`flex-row justify-end gap-2`}>
                        <AnimatedPressable testID="date-picker-cancel" style={tw`px-4 py-3`} onPress={cancel}>
                            <Text style={[tw`font-HKGrotesk-Regular text-base`, { color: theme.colors.text.secondary }]}>{t("Cancel")}</Text>
                        </AnimatedPressable>
                        <AnimatedPressable testID="date-picker-done" style={tw`px-4 py-3`} onPress={confirm}>
                            <Text style={[tw`font-HKGrotesk-Bold text-base`, { color: theme.colors.text.primary }]}>{t("Done")}</Text>
                        </AnimatedPressable>
                    </View>
                </View>
            </View>
        </Modal>
    )
}

export default DatePickerModal
