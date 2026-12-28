import { View, Text, TextInput } from 'react-native'
import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getCalendars } from 'expo-localization'
import { CalendarDays, Clock, X } from 'lucide-react-native'
import { tint } from 'polished'
import type { ExtraField, ExtraFieldDefinition } from '~/api/index-records.types'
import AnimatedPressable from '~/components/Animations/AnimatedPressable'
import DatePickerModal from '~/components/DatePickerModal'
import { useServerDateFormat } from '~/hooks/api'
import { useTheme } from '~/hooks/useTheme'
import useThemeStore from '~/stores/themeStore'
import tw from '~/tw.config'
import { FormatExtraDate, FormatExtraTime, GetExtraFieldError, GetExtraFieldValue, IsSupportedDateFormat, ParseExtraDate, ParseExtraTime, SetExtraFieldValue } from '~/utils/ExtraFields'

type FieldInputProps = {
    field: ExtraFieldDefinition
    value: string
    onChange: (value: string) => void
    onBlur?: () => void
    color: string
    hasError: boolean
}

const locale = Intl.DateTimeFormat().resolvedOptions().locale

const PickerInput = ({ field, value, onChange, color, hasError, dateFormat }: FieldInputProps & { dateFormat: string }) => {
    const [open, setOpen] = useState(false)
    const theme = useTheme()
    const { colorScheme } = useThemeStore()
    const isTime = field.fieldType === "Time"
    const Icon = isTime ? Clock : CalendarDays
    const date = isTime ? ParseExtraTime(value) : ParseExtraDate(value, dateFormat)
    const text = !date ? value : isTime
        ? (getCalendars()[0]?.uses24hourClock ? FormatExtraTime(date) : date.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit', hour12: true }))
        : date.toLocaleDateString(locale, { weekday: 'long', year: 'numeric', month: '2-digit', day: '2-digit' })

    return (
        <View>
            <AnimatedPressable accessibilityRole="button" accessibilityLabel={field.name} accessibilityValue={{ text }} onPress={() => setOpen(true)}>
                <View pointerEvents="none">
                    <TextInput
                        style={[tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2 mb-2 pr-20`, { color: theme.colors.text.primary, backgroundColor: theme.colors.background.field, borderColor: hasError ? theme.colors.status.danger : color + '40' }]}
                        readOnly={true}
                        value={text} />
                    <View style={tw`absolute right-4 top-0 bottom-2 justify-center`}>
                        <Icon size={22} color={tint(colorScheme === 'light' ? 0.6 : 0, color)} />
                    </View>
                </View>
            </AnimatedPressable>
            {!field.isRequired && !!value &&
                <AnimatedPressable accessibilityRole="button" accessibilityLabel={`Clear ${field.name}`} hitSlop={8} style={tw`absolute right-12 top-0 bottom-2 justify-center`} onPress={() => onChange("")}>
                    <X size={20} color={theme.colors.text.secondary} />
                </AnimatedPressable>}
            <DatePickerModal open={open} mode={isTime ? "time" : "date"} date={date ?? new Date()}
                onConfirm={(picked) => {
                    setOpen(false)
                    onChange(isTime ? FormatExtraTime(picked) : FormatExtraDate(picked, dateFormat))
                }}
                onCancel={() => setOpen(false)}
            />
        </View>
    )
}

const TypedInput = ({ field, value, onChange, onBlur, color, hasError }: FieldInputProps) => {
    const theme = useTheme()
    const isNumeric = field.fieldType === "Number" || field.fieldType === "Decimal"

    return (
        <TextInput
            accessibilityLabel={field.name}
            style={[tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2 mb-2`, { color: theme.colors.text.primary, backgroundColor: theme.colors.background.field, borderColor: hasError ? theme.colors.status.danger : color + '40' }]}
            value={value}
            onChangeText={(text) => onChange(isNumeric ? text.replace(/[^0-9.,-]/g, '') : text)}
            onBlur={onBlur}
            returnKeyType='next'
            keyboardType={field.fieldType === "Number" ? "numeric" : field.fieldType === "Decimal" ? "decimal-pad" : "default"}
        />
    )
}

type ExtraFieldsInputProps = {
    fields: ExtraFieldDefinition[]
    values: ExtraField[]
    onChange: (values: ExtraField[]) => void
    onBlur?: () => void
    color: string
    showErrors: boolean
}

const ExtraFieldsInput = ({ fields, values, onChange, onBlur, color, showErrors }: ExtraFieldsInputProps) => {
    const { t } = useTranslation()
    const theme = useTheme()
    const dateFormat = useServerDateFormat(fields.some((field) => field.fieldType === "Date")) ?? ""

    return (
        <View style={tw`pt-2`}>
            {fields.map((field) => {
                const value = GetExtraFieldValue(values, field.name)
                const error = showErrors ? GetExtraFieldError(field, value) : undefined
                // Without the server's date format, a picked date could be misread by the web app
                const hasPicker = field.fieldType === "Time" || (field.fieldType === "Date" && IsSupportedDateFormat(dateFormat))
                const inputProps = { field, value, onBlur, color, hasError: !!error, onChange: (text: string) => onChange(SetExtraFieldValue(values, field, text)) }
                return (
                    <View key={field.name}>
                        <Text style={[tw`font-HKGrotesk-SemiBold text-base`, { color: theme.colors.text.primary }]}>{field.name}
                            {!field.isRequired && <Text style={[tw`font-HKGrotesk-Italic italic text-sm`, { color: theme.colors.text.secondary }]}>{" - " + t("Optional")}</Text>}</Text>
                        {hasPicker ? <PickerInput {...inputProps} dateFormat={dateFormat} /> : <TypedInput {...inputProps} />}
                        {error && <Text style={[tw`font-HKGrotesk-Regular text-right -mt-1 mb-1`, { color: theme.colors.status.danger }]}>{error}</Text>}
                    </View>
                )
            })}
        </View>
    )
}

export default ExtraFieldsInput
