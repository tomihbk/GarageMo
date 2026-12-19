import { FlashList } from "@shopify/flash-list"
import { Check, X } from "lucide-react-native"
import React, { useState } from "react"
import { View, Text, Modal, Pressable } from "react-native"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { useTheme } from "~/hooks/useTheme"
import GlobalStateStore from "~/stores/globalStateStore"
import tw from "~/tw.config"
import { useAnalytics } from "~/utils/Analytics"
import { CURRENCIES as currencies, Currency } from "~/constants/currencies"

interface CurrencySelectorProps {
    savedCurrencyCode?: string
    onCurrencyChange?: (currency: Currency) => void
}

export const CurrencySelector: React.FC<CurrencySelectorProps> = ({
    savedCurrencyCode,
    onCurrencyChange,
}) => {
    const theme = useTheme()
    const insets = useSafeAreaInsets()
    const { preferredCurrencySymbol, setPreferredCurrencySymbol } = GlobalStateStore((state) => state)
    const analytics = useAnalytics()

    // Find currency from saved code or preferredCurrencySymbol or default to USD
    const getInitialCurrency = (): Currency => {
        const codeToFind = savedCurrencyCode || preferredCurrencySymbol
        if (codeToFind) {
            const found = currencies.find((c) => c.code === codeToFind)
            if (found) return found
        }
        return currencies[0]
    }

    const [selectedCurrency, setSelectedCurrency] = useState<Currency>(getInitialCurrency())
    const [modalVisible, setModalVisible] = useState<boolean>(false)

    const handleSelect = (currency: Currency): void => {
        setSelectedCurrency(currency)
        setModalVisible(false)

        // Update global state
        setPreferredCurrencySymbol(currency.code)
        analytics.settingChanged("currency", currency.code)

        // Call the callback if provided
        if (onCurrencyChange) {
            onCurrencyChange(currency)
        }
    }

    const renderCurrencyItem = ({ item }: { item: Currency }) => (
        <Pressable
            style={[
                tw`flex-row items-center justify-between rounded-xl border p-4 mb-3 mx-5`,
                {
                    backgroundColor: selectedCurrency.code === item.code ? theme.colors.brand.primary + "12" : theme.colors.background.field,
                    borderColor: selectedCurrency.code === item.code ? theme.colors.brand.primary : theme.colors.border.default
                },
            ]}
            onPress={() => handleSelect(item)}>
            <View style={tw`flex-row items-center gap-3`}>
                <Text style={tw`text-[28px]`}>{item.flag}</Text>
                <View style={tw`gap-0.5`}>
                    <Text style={[tw`text-sm font-HKGrotesk-SemiBold`, { color: theme.colors.text.primary }]}>{item.code}</Text>
                    <Text style={[tw`text-xs font-HKGrotesk-Regular`, { color: theme.colors.text.secondary }]}>{item.name}</Text>
                </View>
            </View>
            {selectedCurrency.code === item.code && (
                // <Text style={[tw`text-xl font-semibold`, { color: theme.colors.text.link }]}>✓</Text>
                <View
                    style={[
                        tw`w-6 h-6 rounded-full border items-center justify-center`,
                        {
                            backgroundColor: theme.colors.brand.primary,
                            borderColor: theme.colors.brand.primary,
                        },
                    ]}>
                    {<Check size={14} color="white" />}
                </View>
            )}
        </Pressable>
    )

    return (
        <View>
            <Pressable
                style={[tw`flex-row items-center justify-between border rounded-lg p-4`, { backgroundColor: theme.colors.surface.card, borderColor: theme.colors.border.default }]}
                onPress={() => setModalVisible(true)}>
                <View style={tw`flex-row items-center gap-3`}>
                    <Text style={tw`text-[28px]`}>{selectedCurrency.flag}</Text>
                    <View style={tw`gap-0.5`}>
                        <Text style={[tw`text-sm font-HKGrotesk-SemiBold`, { color: theme.colors.text.primary }]}>{selectedCurrency.code}</Text>
                        <Text style={[tw`text-xs font-HKGrotesk-Regular`, { color: theme.colors.text.secondary }]}>{selectedCurrency.name}</Text>
                    </View>
                </View>
            </Pressable>

            <Modal
                visible={modalVisible}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setModalVisible(false)}>
                <SafeAreaView edges={["top", "left", "right"]} style={[tw`flex-1`, { backgroundColor: theme.colors.background.default }]}>
                    <View style={[tw`flex-row items-center justify-between px-4 py-4`]}>
                        <Text style={[tw`text-lg font-HKGrotesk-SemiBold`, { color: theme.colors.text.primary }]}>Select Currency</Text>
                        <Pressable
                            onPress={() => setModalVisible(false)}
                            style={tw`px-2 py-1`}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                            <X size={24} color={theme.colors.text.primary} />
                        </Pressable>
                    </View>
                    <FlashList
                        data={currencies}
                        renderItem={renderCurrencyItem}
                        keyExtractor={(item) => item.code}
                        keyboardShouldPersistTaps="handled"
                        contentContainerStyle={{ paddingBottom: insets.bottom }}
                    />
                </SafeAreaView>
            </Modal>
        </View>
    )
}

export default CurrencySelector