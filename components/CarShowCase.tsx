import { View, Text } from 'react-native'
import React from 'react'
import tw from '~/tw.config'
import { LinearGradient } from 'expo-linear-gradient'
import { Heart } from 'lucide-react-native'
import { router } from 'expo-router'
import GlobalStateStore from '~/stores/globalStateStore'
import { useLastOdometerRecord } from '~/hooks/api/use-get-odometerrecords'
import VehicleImage from './VehicleImage'
import AnimatedPressable from './Animations/AnimatedPressable'
import { useAnalytics } from '~/utils/Analytics'
import { haptics } from '~/utils/Haptics'
import NumberHandler from '~/utils/NumberHandler'

type CarShowCaseProps = {
    Year: number
    PlateNumber: string
    Make: string
    Model: string
    CarPhotoUri: string
    carId: number
    vehicleName: string
}

const CarShowCase = (props: CarShowCaseProps) => {
    const { setFavoriteCar, favoriteCarId } = GlobalStateStore((state) => state)
    const { data: lastOdometerRecord } = useLastOdometerRecord(props.carId)
    const { preferredDistanceMeasurement } = GlobalStateStore((state) => state)
    const analytics = useAnalytics()

    return (
        <AnimatedPressable style={tw`mb-5 z-50`} onPress={() => router.push({
            pathname: "/car-detail/[id]",
            params: { id: props.carId, actionType: "home", vehicleName: props.vehicleName }
        })}>
            <View style={[tw`h-52 rounded-2xl overflow-hidden`]}>
                <VehicleImage uri={props.CarPhotoUri} resizeMode="cover" style={tw`absolute w-full h-full`} />
                <LinearGradient
                    colors={['rgba(0,0,0,0.85)', 'transparent']}
                    style={tw`flex flex-col w-full h-full`}
                    start={{ x: 0, y: 1 }}
                    end={{ x: 0, y: .3 }}>
                    <View style={tw`flex flex-col h-full justify-between`}>
                        <AnimatedPressable style={tw`self-end m-5`} onPress={() => {
                            haptics.tap()
                            setFavoriteCar(props.carId)
                            analytics.primaryVehicleChanged()
                        }}>
                            <Heart color={favoriteCarId != props.carId ? "white" : "red"} fill={favoriteCarId != props.carId ? "rgba(0,0,0,0)" : "red"} size={24} />
                        </AnimatedPressable>
                        <View style={tw`w-full pb-5 px-5`}>
                            <Text style={tw`text-white text-xs uppercase tracking-wider font-HKGrotesk-SemiBold`} numberOfLines={1}>{props.Make}</Text>
                            <View style={tw`flex-row items-end justify-between pb-1`}>
                                <Text style={tw`flex-1 mr-3 text-white text-base font-HKGrotesk-Bold`} numberOfLines={1}>{props.Model}</Text>
                                <Text style={tw`text-white text-base font-HKGrotesk-Bold`}>{lastOdometerRecord != null && NumberHandler(Number(lastOdometerRecord))} {preferredDistanceMeasurement}</Text>
                            </View>
                            <View style={tw`flex-row justify-between`}>
                                <Text style={tw`flex-1 mr-3 text-white text-base font-HKGrotesk-Bold`} numberOfLines={1}>{props.PlateNumber}</Text>
                                <Text style={tw`text-white text-base font-HKGrotesk-Bold`}>{props.Year}</Text>
                            </View>
                        </View>
                    </View>

                </LinearGradient>
            </View>
        </AnimatedPressable>
    )
}

export default CarShowCase