import { View, Text, ScrollView, Pressable } from 'react-native'
import React, { useState } from 'react'
import GlobalStateStore from '~/stores/globalStateStore'
import tw from '~/tw.config'
import { FormatCurrency } from '~/utils/NumberHandler'
import DateHandler, { GetWeekday } from '~/utils/DateHandler'
import { useDeleteSupplyRecord } from '~/hooks/api'
import { router } from 'expo-router'
import { SupplyFunctionStore } from '~/stores/RecordButtons'
import DeleteButton from '../DeleteButton'
import { SupplyRecord } from '~/api/index-records.types'
import Tag from '../TagComponent'
import NumberHandler from '~/utils/NumberHandler'
import { useTheme } from '~/hooks/useTheme'
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated'

const SupplyCard = ({ item, selectedButtonHexColor, vehicleId }: { item: SupplyRecord[0], selectedButtonHexColor: string, vehicleId: number }) => {
    const { preferredCurrencySymbol } = GlobalStateStore((state) => state)
    const [showDeleteButton, setShowDeleteButton] = useState(false)
    const { mutateAsync: deleteSupplyRecord } = useDeleteSupplyRecord()
    const theme = useTheme()
    const partDetails = [item.partNumber, item.partSupplier].filter(Boolean).join(" · ")

    const handleDelete = async (id: number) => {
        await deleteSupplyRecord({ recordID: id, vehicleId })
    }

    return (
        <View style={tw`mb-2`}>
            <Pressable
                style={[tw`p-4 pt-3 pb-0 rounded-tr-3xl rounded-tl-3xl ${item.tags ? 'rounded-bl-none' : 'rounded-3xl p-4 pt-3'}`, { backgroundColor: theme.colors.surface.neutral }]}
                onLongPress={() => setShowDeleteButton(prev => !prev)}
                onPress={() => {
                    router.push({
                        pathname: "/update-record/[id]",
                        params: { id: item.id?.toString(), actionType: SupplyFunctionStore.key, data: JSON.stringify(item), vehicleId }
                    })
                }}>
                <View style={tw`flex flex-row flex-wrap justify-between`}>
                    <Text style={[tw`font-HKGrotesk-Bold text-lg w-1/2`, { color: theme.colors.text.primary }]}>{DateHandler(item.date).toString()}</Text>
                    <Text style={[tw`font-HKGrotesk-Bold text-lg text-right w-1/2`, { color: theme.colors.text.primary }]}>{FormatCurrency(item.cost, preferredCurrencySymbol)}</Text>
                    <Text style={[tw`font-HKGrotesk-Regular text-xs text-left`, { color: theme.colors.text.primary }]}>{GetWeekday(item.date)}</Text>
                    <Text style={[tw`font-HKGrotesk-SemiBold text-xs text-right`, { color: theme.colors.text.primary }]}>{Number(item.partQuantity) > 0 ? `Qty ${NumberHandler(Number(item.partQuantity))}` : "Out of stock"}</Text>
                </View>
                {item.description && <Text style={[tw`mt-2 rounded-xl p-2 font-HKGrotesk-Medium text-base`, { color: theme.colors.text.secondary, backgroundColor: selectedButtonHexColor + '20' }]} numberOfLines={item.notes ? 1 : 2} ellipsizeMode="tail">{item.description}</Text>}

                {!!partDetails && <Text style={[tw`mt-2 font-HKGrotesk-Medium text-sm`, { color: theme.colors.text.secondary }]} numberOfLines={1} ellipsizeMode="tail">{partDetails}</Text>}

                {item.notes && <Text style={[tw`mt-2 rounded-xl p-2 font-HKGrotesk-Medium text-base`, { color: theme.colors.text.secondary, backgroundColor: selectedButtonHexColor + '20' }]} numberOfLines={item.description ? 1 : 2} ellipsizeMode="tail">{item.notes}</Text>}
            </Pressable>
            {item.tags && <View style={[tw`px-4 pb-3 rounded-br-3xl rounded-bl-3xl`, { backgroundColor: theme.colors.surface.neutral }]}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {item.tags && <Tag tags={item.tags} color={selectedButtonHexColor} />}
                </ScrollView>
            </View>}

            {showDeleteButton && (
                <Animated.View
                    entering={FadeInDown.duration(180)}
                    exiting={FadeOutUp.duration(180)}>
                    <DeleteButton
                        onPress={() => {
                            setShowDeleteButton(false)
                            if (item.id) return handleDelete(parseInt(item.id))
                        }} />
                </Animated.View>
            )}
        </View>
    )
}

export default SupplyCard