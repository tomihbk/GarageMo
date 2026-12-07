import React from 'react'
import { View, Text, Dimensions, StyleSheet } from 'react-native'
import tw from '~/tw.config'
import { LinearGradient } from 'expo-linear-gradient'
import GlobalStateStore from '~/stores/globalStateStore'
import { Calendar, Gauge } from 'lucide-react-native'
import VehicleImage from './VehicleImage'
import { useFetchImageAccent } from '~/hooks/useFetchImageAccent'
import { router } from 'expo-router'
import useThemeStore from '~/stores/themeStore'
import AnimatedPressable from './Animations/AnimatedPressable'
import NumberHandler from '~/utils/NumberHandler'

type FavoriteCarShowCaseProps = {
    CarID: number
    Year: string
    PlateNumber: string
    Mileage: string
    Make: string
    Model: string
    CarPhotoUri: string
    vehicleName: string
}

const FavoriteCarShowcase = (props: FavoriteCarShowCaseProps) => {
    const { width } = Dimensions.get('window')
    const CARD_HEIGHT = width * 0.15
    const pathname = "/car-detail/[id]"

    const { preferredDistanceMeasurement } = GlobalStateStore((state) => state)
    const avgColor = useFetchImageAccent(props.CarPhotoUri)

    const { colorScheme } = useThemeStore()

    return (
        <AnimatedPressable style={tw``} onPress={() => {
            router.push({
                pathname, params: { id: props.CarID, actionType: "home", vehicleName: props.vehicleName }
            })
        }}>
            <View style={[tw`relative overflow-hidden rounded-3xl h-[${CARD_HEIGHT}] shadow-xl dark:shadow-none shadow-blue-900/80`,{elevation: colorScheme === 'light' ? 10 : 0}]}>
                <VehicleImage
                    uri={props.CarPhotoUri}
                    style={StyleSheet.absoluteFill}
                    resizeMode="cover" />

                <LinearGradient
                    colors={[avgColor, 'transparent']}
                    style={StyleSheet.absoluteFill}
                    start={{ x: 0, y: 1 }}
                    end={{ x: 0, y: 0.4 }}>
                    <View style={[tw`h-full justify-between`]}>
                        <Text
                            style={tw`text-white m-3 text-xs font-HKGrotesk-Medium self-end rounded-full bg-black/40 px-3 py-1.5 mb-3`}>
                            {props.PlateNumber}
                        </Text>

                        <View style={tw`p-3`}>
                            <Text style={tw`text-white text-xs uppercase tracking-wider font-HKGrotesk-SemiBold`} numberOfLines={1}>
                                {props.Make}
                            </Text>

                            <Text style={tw`text-white text-2xl font-HKGrotesk-Bold leading-7`} numberOfLines={1}>
                                {props.Model}
                            </Text>

                            <View style={tw`flex-row gap-3 mt-2`}>
                                <View style={tw`flex-row items-center gap-2 bg-black/40 rounded-xl px-3 py-2`}>
                                    <Gauge size={16} color="rgba(255,255,255,0.7)" />
                                    <Text style={tw`text-white text-xs font-HKGrotesk-Medium`}>
                                        {props.Mileage != null && NumberHandler(Number(props.Mileage))} {preferredDistanceMeasurement}
                                    </Text>
                                </View>

                                <View style={tw`flex-row items-center gap-2 bg-black/40 rounded-xl px-3 py-2`}>
                                    <Calendar size={16} color="rgba(255,255,255,0.7)" />
                                    <Text style={tw`text-white text-xs font-HKGrotesk-Medium`}>{props.Year}</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                </LinearGradient>
            </View>
        </AnimatedPressable>
    )
}

export default FavoriteCarShowcase
