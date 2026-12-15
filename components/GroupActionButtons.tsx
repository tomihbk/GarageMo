import { View } from 'react-native'
import React from 'react'
import ActionButton from './ActionButton'
import tw from '~/tw.config'
import GlobalStateStore from '~/stores/globalStateStore'
import useThemeStore from "~/stores/themeStore"
import { router } from 'expo-router'
import { OdometerFunctionStore, ServiceFunctionStore, RepairFunctionStore, UpgradeFunctionStore, FuelFunctionStore, TaxFunctionStore, ReminderFunctionStore } from '~/stores/RecordButtons'

// The name is the car detail's title until its own vehicle list has loaded
export default function GroupActionButtons({ vehicleName }: { vehicleName: string }) {
    const favoriteCarID = GlobalStateStore((state) => state.favoriteCarId)
    const pathname = "/car-detail/[id]"
    const { colorScheme } = useThemeStore()

    return (
        <View style={tw`flex flex-wrap flex-row gap-3 my-5`}>
            <ActionButton testID="action-odometer" ButtonTitle="Odo" LucideIconName="gauge" ThemeHexColor={OdometerFunctionStore.buttonColor[colorScheme]} OnPress={() => {
                router.push({
                    pathname, params: { id: favoriteCarID, actionType: OdometerFunctionStore.key, vehicleName }
                })
            }} />
            <ActionButton ButtonTitle="Service" LucideIconName="clipboard-check" ThemeHexColor={ServiceFunctionStore.buttonColor[colorScheme]} OnPress={() => {
                router.push({
                    pathname, params: { id: favoriteCarID, actionType: ServiceFunctionStore.key, vehicleName }
                })
            }} />
            <ActionButton ButtonTitle="Repairs" LucideIconName="construction" ThemeHexColor={RepairFunctionStore.buttonColor[colorScheme]} OnPress={() => {
                router.push({
                    pathname, params: { id: favoriteCarID, actionType: RepairFunctionStore.key, vehicleName }
                })
            }} />
            <ActionButton ButtonTitle="Upgrades" LucideIconName="package-plus" ThemeHexColor={UpgradeFunctionStore.buttonColor[colorScheme]} OnPress={() => {
                router.push({
                    pathname, params: { id: favoriteCarID, actionType: UpgradeFunctionStore.key, vehicleName }
                })
            }} />
            <ActionButton testID="action-fuel" ButtonTitle="Fuel" LucideIconName="fuel" ThemeHexColor={FuelFunctionStore.buttonColor[colorScheme]} OnPress={() => {
                router.push({
                    pathname, params: { id: favoriteCarID, actionType: FuelFunctionStore.key, vehicleName }
                })
            }} />
            {/* <ActionButton ButtonTitle="Taxes" LucideIconName="landmark" ThemeHexColor={TaxFunctionStore.buttonColor} OnPress={() => {
                router.push({
                    pathname, params: { id: favoriteCarID, actionType: TaxFunctionStore.key, vehicleName }
                })
            }} /> */}
            <ActionButton ButtonTitle="Reminder" LucideIconName="bell" ThemeHexColor={ReminderFunctionStore.buttonColor[colorScheme]} OnPress={() => {
                router.push({
                    pathname, params: { id: favoriteCarID, actionType: ReminderFunctionStore.key, vehicleName }
                })
            }} />
        </View>
    )
}