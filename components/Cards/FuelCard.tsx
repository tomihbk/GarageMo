import { View, Text, ScrollView, Pressable } from 'react-native'
import React, { useState } from 'react'
import GlobalStateStore from '~/stores/globalStateStore'
import tw from '~/tw.config'
import DateHandler from '~/utils/DateHandler'
import { RecordBase } from '~/api/records-base.types'
import { useDeleteFuelRecord } from '~/hooks/api/use-get-fuelrecords'
import DeleteButton from '../DeleteButton'
import { router } from 'expo-router'
import { FuelFunctionStore } from '~/stores/RecordButtons'
import NumberHandler, { FormatCurrency } from '~/utils/NumberHandler'
import Tag from '../TagComponent'
import { Droplet } from 'lucide-react-native'
import { useTheme } from '~/hooks/useTheme'
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated'

const FuelCard = ({ item, odometerDelta, selectedButtonHexColor, vehicleId }: { item: RecordBase[0], odometerDelta: number, selectedButtonHexColor: string, vehicleId: number }) => {
    const { preferredCurrencySymbol, preferredDistanceMeasurement, preferredLiquidMeasurement } = GlobalStateStore((state) => state)

    const cost = FormatCurrency(item.cost, preferredCurrencySymbol)
    const costPerUnit = FormatCurrency(parseFloat(item.cost) / parseFloat(item.fuelConsumed), preferredCurrencySymbol)
    const [showDeleteButton, setShowDeleteButton] = useState(false)
    const { mutateAsync: deleteFuelRecord } = useDeleteFuelRecord()
    const theme = useTheme()

    const handleDelete = async (id: number) => {
        await deleteFuelRecord({ recordID: id, vehicleId })
    }

    return (
        <View style={tw`mb-2`}>
            <Pressable style={[tw`p-4 pt-3 pb-0 rounded-tr-3xl rounded-tl-3xl ${item.tags ? 'rounded-bl-none' : 'rounded-3xl p-4 pt-3'}`, { backgroundColor: theme.colors.surface.neutral }]}
                onLongPress={() => setShowDeleteButton(prev => !prev)}
                onPress={() => {
                    router.push({
                        pathname: "/update-record/[id]",
                        params: { id: item.id?.toString(), actionType: FuelFunctionStore.key, data: JSON.stringify(item), vehicleId }
                    })
                }}>
                <View style={tw`flex flex-row flex-wrap justify-between`}>
                    <Text style={[tw`font-HKGrotesk-Bold text-base w-1/2`, { color: theme.colors.text.primary }]}>
                        {DateHandler(item.date).toString()}
                    </Text>
                    <Text style={[tw`font-HKGrotesk-Bold text-base w-1/2 text-right`, { color: theme.colors.text.primary }]}>
                        {Number(item.odometer) > 0 && `${NumberHandler(parseInt(item.odometer))} ${preferredDistanceMeasurement}`}
                    </Text>
                    <Text style={[tw`font-HKGrotesk-Medium text-sm w-1/2 mt-2`, { color: theme.colors.text.secondary }]}>
                        VOLUME
                    </Text>
                    <Text style={[tw`font-HKGrotesk-Medium text-sm w-1/2 text-right mt-2`, { color: theme.colors.text.secondary }]}>
                        COST
                    </Text>
                    <View style={tw`w-2/5 flex flex-row`}>
                        <Droplet color={selectedButtonHexColor} size={20} />
                        <Text style={[tw`font-HKGrotesk-Bold text-base flex-1`, { color: theme.colors.text.primary }]}> {NumberHandler(parseFloat(item.fuelConsumed))}{preferredLiquidMeasurement}</Text>
                    </View>
                    <Text style={[tw`font-HKGrotesk-Bold text-base w-3/5 text-right`, { color: theme.colors.text.primary }]}>
                        {cost}
                    </Text>
                    <Text style={[tw`font-HKGrotesk-Medium text-sm w-1/2 mt-2`, { color: theme.colors.text.secondary }]}>
                        {Number.isFinite(odometerDelta) && `Δ${NumberHandler(odometerDelta)} ${preferredDistanceMeasurement}`}
                    </Text>
                    <Text style={[tw`font-HKGrotesk-Medium text-sm w-1/2 text-right mt-2`, { color: theme.colors.text.secondary }]}>
                        {costPerUnit}/{preferredLiquidMeasurement}
                    </Text>
                </View>
                {item.notes && (

                    <Text style={[tw`mt-2 rounded-xl p-2 font-HKGrotesk-Medium text-base`, { color: theme.colors.text.secondary, backgroundColor: selectedButtonHexColor + '20' }]} numberOfLines={item.description ? 1 : 2} ellipsizeMode="tail">{item.notes}</Text>
                )}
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

export default FuelCard