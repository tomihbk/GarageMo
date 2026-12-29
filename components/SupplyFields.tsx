import { View, Text, TextInput } from 'react-native'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { Control, Controller, FieldValues, Path } from 'react-hook-form'
import { CircleDollarSign, Hash } from 'lucide-react-native'
import { tint } from 'polished'
import { useTheme } from '~/hooks/useTheme'
import useThemeStore from '~/stores/themeStore'
import tw from '~/tw.config'
import { SanitizeDecimalInput } from '~/utils/NumberHandler'

// Generic because the add and update forms have different value types
type SupplyFieldsProps<T extends FieldValues, V> = {
    control: Control<T, unknown, V>
    color: string
}

const SupplyFields = <T extends FieldValues, V>({ control, color }: SupplyFieldsProps<T, V>) => {
    const { t } = useTranslation()
    const theme = useTheme()
    const { colorScheme } = useThemeStore()

    const inputStyle = [tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2 mb-2`, { color: theme.colors.text.primary, backgroundColor: theme.colors.background.field, borderColor: color + '40' }]
    const optionalText = <Text style={[tw`font-HKGrotesk-Italic italic text-sm`, { color: theme.colors.text.secondary }]}>{" - " + t("Optional")}</Text>

    const numberField = (name: string, label: string, testID: string, Icon: typeof Hash) => (
        <>
            <Text style={[tw`font-HKGrotesk-SemiBold text-base`, { color: theme.colors.text.primary }]}>{label}</Text>
            <Controller control={control} name={name as Path<T>} rules={{ required: true }}
                render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                    <>
                        <View style={tw`relative flex-row items-center`}>
                            <TextInput
                                testID={testID}
                                style={[inputStyle, tw`pr-10`, error && { borderColor: theme.colors.status.danger }]}
                                onBlur={onBlur}
                                onChangeText={(text) => onChange(SanitizeDecimalInput(text))}
                                returnKeyType='next'
                                keyboardType="decimal-pad"
                                inputMode="decimal"
                                value={value} />
                            <View style={tw`absolute right-3 top-0 bottom-2 justify-center`}>
                                <Icon size={22} color={tint(colorScheme === 'light' ? 0.6 : 0, color)} />
                            </View>
                        </View>
                        {error && <Text style={[tw`font-HKGrotesk-Regular text-right`, { color: theme.colors.status.danger }]}>Required Field</Text>}
                    </>
                )} />
        </>
    )

    return (
        <>
            <Text style={[tw`font-HKGrotesk-SemiBold text-base`, { color: theme.colors.text.primary }]}>{t("Part_Number")}{optionalText}</Text>
            <Controller control={control} name={"PartNumber" as Path<T>}
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput testID="record-part-number-input" style={inputStyle} onBlur={onBlur} onChangeText={onChange} returnKeyType='next' autoCapitalize="characters" autoCorrect={false} value={value} />
                )} />

            <Text style={[tw`font-HKGrotesk-SemiBold text-base`, { color: theme.colors.text.primary }]}>{t("Supplier")}{optionalText}</Text>
            <Controller control={control} name={"PartSupplier" as Path<T>}
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput testID="record-supplier-input" style={inputStyle} onBlur={onBlur} onChangeText={onChange} returnKeyType='next' value={value} />
                )} />

            <View style={tw`flex-row gap-3`}>
                <View style={tw`flex-2`}>{numberField("Cost", t("Cost"), "record-cost-input", CircleDollarSign)}</View>
                <View style={tw`flex-1`}>{numberField("PartQuantity", t("Quantity"), "record-quantity-input", Hash)}</View>
            </View>
        </>
    )
}

export default SupplyFields
