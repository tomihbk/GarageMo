import { View, Text, TextInput} from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { router, Stack, useLocalSearchParams } from 'expo-router'
import tw from '~/tw.config'
import { useForm, Controller } from "react-hook-form"
import { useAddServiceRecord, useAddOdometerRecord, useAddRepairRecord, useAddUpgradeRecord, useAddFuelRecord, useAddTaxRecord, useAddSupplyRecord, useLastOdometerRecord, useAddReminderRecord, useExtraFields } from '~/hooks/api/index'
import { OdometerFunctionStore, ServiceFunctionStore, RepairFunctionStore, UpgradeFunctionStore, FuelFunctionStore, TaxFunctionStore, SupplyFunctionStore, ReminderFunctionStore } from '~/stores/RecordButtons'
import { OdometerFunctionStoreProp } from '~/stores/RecordButtons/odometerFunctionStore'
import { useTranslation } from 'react-i18next'
import TagInput from '~/components/TagInput'
import DatePickerModal from '~/components/DatePickerModal'
import { CalendarDays, GaugeCircle, CircleDollarSign, FuelIcon, Info, X, PenSquare } from 'lucide-react-native'
import { tint } from 'polished'
import { ConvertDateToAPIFormat } from '~/utils/DateHandler'
import ModernSwitch from '~/components/ModernSwitch'
import NumberHandler, { FormatCurrency, FuelTotalCost, SanitizeDecimalInput } from '~/utils/NumberHandler'
import { getApiErrorMessage } from '~/api/axios'
import GlobalStateStore from '~/stores/globalStateStore'
import useThemeStore from '~/stores/themeStore'
import { useTheme } from '~/hooks/useTheme'
import { useMandatoryFields } from '~/hooks/useMandatoryFields'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"
import AnimatedPressable from '~/components/Animations/AnimatedPressable'
import OdometerHint from '~/components/OdometerHint'
import CapitalizeFirstLetter from '~/utils/StringCapitalizer'
import { uploadRecordAttachments, type RecordAttachment } from '~/api/record-attachments'
import RecordAttachments from '~/components/RecordAttachments'
import ExtraFieldsInput from '~/components/ExtraFieldsInput'
import SupplyFields from '~/components/SupplyFields'
import type { ExtraField } from '~/api/index-records.types'
import { ConvertExtraFieldsToAPI, GetExtraFieldError, GetExtraFieldValue, GetVisibleExtraFields } from '~/utils/ExtraFields'

const NewRecord = () => {
    const { t } = useTranslation()
    const { id, actionType }: { id: string, actionType: string } = useLocalSearchParams()
    const CarId = parseInt(id)
    const [currentActionType, setCurrentActionType] = useState<OdometerFunctionStoreProp>(OdometerFunctionStore)
    const mandatoryFields = useMandatoryFields(currentActionType, CarId)
    const extraFieldDefinitions = useExtraFields(actionType)
    const { mutateAsync: addServiceRecord } = useAddServiceRecord()
    const { mutateAsync: addOdometerRecord } = useAddOdometerRecord()
    const { mutateAsync: addRepairRecord } = useAddRepairRecord()
    const { mutateAsync: addUpgradeRecord } = useAddUpgradeRecord()
    const { mutateAsync: addFuelRecord } = useAddFuelRecord()
    const { mutateAsync: addTaxRecord } = useAddTaxRecord()
    const { mutateAsync: addSupplyRecord } = useAddSupplyRecord()
    const { mutateAsync: addReminderRecord } = useAddReminderRecord()
    const [openDatePickerModal, setOpenDatePickerModal] = useState(false)
    const [showTooltip, setShowTooltip] = useState(false)
    const [initialOdometerEditable, setInitialOdometerEditable] = useState(false)
    const { preferredDistanceMeasurement, preferredLiquidMeasurement, preferredCurrencySymbol, isFuelCostPerUnit, setFuelCostPerUnit } = GlobalStateStore((state) => state)
    const { data: lastOdometerReading } = useLastOdometerRecord(CarId)
    const [showMetricFieldDueDate, setShowMetricFieldDueDate] = useState(true)
    const [showMetricFieldDueOdometer, setShowMetricFieldDueOdometer] = useState(false)
    const [submitError, setSubmitError] = useState<string | null>(null)
    const isSaving = useRef(false) // blocks a fast double tap before the button re-renders as disabled
    let convertedDate: string
    const theme = useTheme()
    const insets = useSafeAreaInsets()
    const { colorScheme } = useThemeStore()
    const colorTintValue = colorScheme === 'light' ? 0.6 : 0

    const { control, handleSubmit, setValue, watch, formState: { errors, isSubmitting, isSubmitted } } = useForm({
        defaultValues: {
            Date: new Date(),
            Odometer: "",
            InitialOdometer: lastOdometerReading?.toString() || "",
            Cost: "",
            Notes: "",
            Description: "",
            ConsumedFuel: "",
            PartNumber: "",
            PartSupplier: "",
            PartQuantity: "",
            isFillToFull: false,
            MissedFuelUp: false,
            Tags: "",
            metric: "Date" as const,
            DueOdometer: "",
            DueDate: new Date(),
            Attachments: [] as RecordAttachment[],
            ExtraFields: [] as ExtraField[]
        },
        mode: "onChange"
    })
    type formDataType = {
        Date: Date;
        Odometer: string;
        InitialOdometer: string;
        Cost: string;
        Notes: string;
        Description: string;
        ConsumedFuel: string;
        PartNumber: string;
        PartSupplier: string;
        PartQuantity: string;
        isFillToFull: boolean;
        MissedFuelUp: boolean;
        Tags: string;
        metric: "Date" | "Odometer" | "Both";
        DueDate: Date;
        DueOdometer: string;
        Attachments: RecordAttachment[];
        ExtraFields: ExtraField[];
    }
    const handleForm = async (formData: formDataType) => {
        //console.log("formData : " + JSON.stringify(formData))
        if (isSaving.current) return
        isSaving.current = true
        setSubmitError(null)

        if (currentActionType?.key === ReminderFunctionStore.key) {
            convertedDate = ConvertDateToAPIFormat(formData.DueDate)
        } else {
            convertedDate = ConvertDateToAPIFormat(formData.Date)
        }

        // Convert comma-separated tags to space-separated string
        // LubeLogger saves a blank optional odometer as 0, and its API rejects a blank one
        const odometer = formData.Odometer?.trim() || "0"
        const tags = formData.Tags ? formData.Tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '').join(' ') : ''

        try {
            const files = actionType === ReminderFunctionStore.key ? undefined : await uploadRecordAttachments(formData.Attachments, (attachments) => setValue("Attachments", attachments))
            const recordFields = { files, extraFields: ConvertExtraFieldsToAPI(formData.ExtraFields) }
            switch (actionType) {
                case ServiceFunctionStore.key:
                    await addServiceRecord({
                        vehicleId: CarId,
                        serviceRecord: [{ cost: formData.Cost, date: convertedDate, description: formData.Description, odometer, notes: formData.Notes, tags, ...recordFields }]
                    })
                    break
                case OdometerFunctionStore.key:
                    await addOdometerRecord({
                        vehicleId: CarId,
                        odometerRecord: [{ date: convertedDate, initialOdometer: formData.InitialOdometer, odometer, notes: formData.Notes, tags, ...recordFields }]
                    })
                    break
                case RepairFunctionStore.key:
                    await addRepairRecord({
                        vehicleId: CarId,
                        repairRecord: [{ cost: formData.Cost, date: convertedDate, description: formData.Description, odometer, notes: formData.Notes, tags, ...recordFields }]
                    })
                    break
                case UpgradeFunctionStore.key:
                    await addUpgradeRecord({
                        vehicleId: CarId,
                        upgradeRecord: [{ cost: formData.Cost, date: convertedDate, description: formData.Description, odometer, notes: formData.Notes, tags, ...recordFields }]
                    })
                    break
                case FuelFunctionStore.key:
                    // The API only stores the total cost, so a price per unit is converted here
                    await addFuelRecord({
                        vehicleId: CarId,
                        fuelRecord: [{ cost: isFuelCostPerUnit ? FuelTotalCost(formData.Cost, formData.ConsumedFuel) : formData.Cost, date: convertedDate, description: formData.Description, odometer, notes: formData.Notes, fuelConsumed: formData.ConsumedFuel, isFillToFull: formData.isFillToFull, missedFuelUp: formData.MissedFuelUp, tags, ...recordFields }]
                    })
                    break
                case TaxFunctionStore.key:
                    await addTaxRecord({
                        vehicleId: CarId,
                        taxRecord: [{ cost: formData.Cost, date: convertedDate, description: formData.Description, notes: formData.Notes, tags, ...recordFields }]
                    })
                    break
                case SupplyFunctionStore.key:
                    await addSupplyRecord({
                        vehicleId: CarId,
                        supplyRecord: [{ cost: formData.Cost, date: convertedDate, description: formData.Description, partNumber: formData.PartNumber.trim(), partSupplier: formData.PartSupplier.trim(), partQuantity: formData.PartQuantity, notes: formData.Notes, tags, ...recordFields }]
                    })
                    break
                case ReminderFunctionStore.key:
                    await addReminderRecord({
                        vehicleId: CarId,
                        reminderRecord: [{ description: formData.Description, dueDate: convertedDate, dueOdometer: formData.DueOdometer, metric: formData.metric, notes: formData.Notes, tags }]
                    })
                    break
                default:
                    break
            }
            router.dismiss()
        } catch (error) {
            // Stay on the form so nothing typed is lost; the server message says what to fix
            setSubmitError(getApiErrorMessage(error))
        } finally {
            isSaving.current = false
        }
        //console.log("Error odo Type : " + JSON.stringify(errors))
    }

    const showMetricField = (option: formDataType["metric"]) => {
        switch (option) {
            case "Date":
                setShowMetricFieldDueDate(true)
                setShowMetricFieldDueOdometer(false)
                break
            case "Odometer":
                setShowMetricFieldDueDate(false)
                setShowMetricFieldDueOdometer(true)
                break
            case "Both":
                setShowMetricFieldDueDate(true)
                setShowMetricFieldDueOdometer(true)
                break
        }
    }

    useEffect(() => {
        const actionTypeMap = {
            [OdometerFunctionStore.key]: OdometerFunctionStore,
            [ServiceFunctionStore.key]: ServiceFunctionStore,
            [RepairFunctionStore.key]: RepairFunctionStore,
            [UpgradeFunctionStore.key]: UpgradeFunctionStore,
            [FuelFunctionStore.key]: FuelFunctionStore,
            [TaxFunctionStore.key]: TaxFunctionStore,
            [SupplyFunctionStore.key]: SupplyFunctionStore,
            [ReminderFunctionStore.key]: ReminderFunctionStore
        }
        setCurrentActionType(actionTypeMap[actionType] || OdometerFunctionStore)
    }, [actionType])

    const isFuel = actionType === FuelFunctionStore.key
    const fuelTotalCost = isFuel && isFuelCostPerUnit ? FuelTotalCost(watch("Cost"), watch("ConsumedFuel")) : ""

    const dateText = watch("Date").toLocaleDateString(Intl.DateTimeFormat().resolvedOptions().locale, {
        weekday: 'long',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    })

    return (
        <SafeAreaView edges={["top", "left", "right"]} style={[tw`flex flex-col p-4 pb-0 w-full h-full`, { backgroundColor: theme.colors.background.default }]}>
            <Stack.Screen options={{
                headerShadowVisible: false,
                headerShown: true,
                headerTintColor: theme.colors.text.primary, // this handles the back arrow color on the header
                headerStyle: { backgroundColor: theme.colors.background.default },
                headerTitle: () => <Text style={tw`font-HKGrotesk-Bold text-lg text-[${currentActionType?.buttonColor[colorScheme]}]`}>Add New {CapitalizeFirstLetter(actionType.toString())} Record</Text>,
                statusBarStyle: colorScheme == 'light' ? 'dark' : 'light',
                headerTransparent: true,
            }} />
            <KeyboardAwareScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[tw`px-4 pt-9`, { paddingBottom: insets.bottom + 24 }]}>
                    <View>
                        {currentActionType?.visibleFields.description && currentActionType?.key === ReminderFunctionStore.key &&
                            <>
                                <Text style={[tw`font-HKGrotesk-SemiBold text-base`, { color: theme.colors.text.primary }]}>{t("Description")}
                                    {!mandatoryFields.description && <Text style={[tw`font-HKGrotesk-Italic italic text-sm`, { color: theme.colors.text.secondary }]}>{" - " + t("Optional")}</Text>}</Text>
                                <Controller control={control} rules={{ required: mandatoryFields.description }}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <TextInput
                                            style={[tw`font-HKGrotesk-Regular text-base w-full rounded-lg h-21 border p-2 mb-2`, { color: theme.colors.text.primary, backgroundColor: theme.colors.background.field, borderColor: errors.Description ? theme.colors.status.danger : currentActionType?.buttonColor[colorScheme] + '40' }]}
                                            onBlur={onBlur}
                                            onChangeText={onChange}
                                            returnKeyType='next'
                                            multiline={true}
                                            textAlignVertical="top"
                                            value={value} />)} name="Description" />
                            </>}
                        {errors.Description && currentActionType?.key === ReminderFunctionStore.key && <Text style={[tw`font-HKGrotesk-Regular text-right`, { color: theme.colors.status.danger }]}>Required Field</Text>}

                        {currentActionType?.key === ReminderFunctionStore.key && (
                            <>
                                <Text style={[tw`font-HKGrotesk-SemiBold text-base mb-1`, { color: theme.colors.text.primary }]}>Remind me by:</Text>
                                <Controller
                                    control={control}
                                    name="metric"
                                    rules={{ required: mandatoryFields.metric }}
                                    render={({ field: { onChange, value } }) => (
                                        <View style={tw`flex-row flex-wrap gap-2 mb-4`}>
                                            {(['Date', 'Odometer', 'Both'] as const).map((option) => (
                                                <AnimatedPressable
                                                    key={option}
                                                    onPress={() => {
                                                        console.log("option : " + option)
                                                        onChange(option)
                                                        showMetricField(option)
                                                    }}
                                                    style={[tw`flex-row p-2 rounded-lg border flex-grow justify-center`, { backgroundColor: value === option ? currentActionType?.buttonColor[colorScheme] + '20' : theme.colors.background.field, borderColor: value === option ? currentActionType?.buttonColor[colorScheme] : theme.colors.border.default }]}
                                                >
                                                    <Text style={[tw`font-HKGrotesk-Medium text-center`, { color: value === option ? currentActionType?.buttonColor[colorScheme] : theme.colors.text.primary, borderColor: value === option ? currentActionType?.buttonColor[colorScheme] : theme.colors.border.default }]}>
                                                        {option}
                                                    </Text>
                                                 </AnimatedPressable>
                                            ))}
                                        </View>
                                    )}
                                />
                            </>
                        )}

                        {currentActionType?.visibleFields.dueDate && showMetricFieldDueDate &&
                            <>
                                <Text style={[tw`font-HKGrotesk-SemiBold text-base mb-1`, { color: theme.colors.text.primary }]}>
                                    Due {t("Date")}
                                </Text>
                                <Controller control={control} name="DueDate" rules={{ required: mandatoryFields.dueDate || showMetricFieldDueDate }}
                                    render={({ field: { onChange, value } }) => (
                                        <>
                                            <AnimatedPressable onPress={() => setOpenDatePickerModal(true)}>
                                                <View pointerEvents="none">
                                                    <TextInput
                                                        style={[tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2 mb-2 pr-10`, { backgroundColor: theme.colors.background.field, color: theme.colors.text.primary, borderColor: errors.DueDate ? theme.colors.status.danger : currentActionType?.buttonColor[colorScheme] + '40' }]}
                                                        readOnly={true}
                                                        value={value.toLocaleDateString(Intl.DateTimeFormat().resolvedOptions().locale, {
                                                            weekday: 'long',
                                                            year: 'numeric',
                                                            month: '2-digit',
                                                            day: '2-digit'
                                                        })} />
                                                    <View style={tw`absolute right-4 top-0 bottom-2 justify-center`}>
                                                        <CalendarDays size={22} color={tint(colorTintValue, currentActionType?.buttonColor[colorScheme])} />
                                                    </View>
                                                </View>
                                             </AnimatedPressable>
                                            <DatePickerModal open={openDatePickerModal} date={value}
                                                onConfirm={(date) => {
                                                    setOpenDatePickerModal(false)
                                                    onChange(date)
                                                }}
                                                onCancel={() => {
                                                    setOpenDatePickerModal(false)
                                                }}
                                            />
                                        </>
                                    )}
                                />
                            </>
                        }

                        {currentActionType?.visibleFields.dueOdometer && showMetricFieldDueOdometer &&
                            <>
                                <Text style={[tw`font-HKGrotesk-SemiBold text-base mb-1`, { color: theme.colors.text.primary }]} numberOfLines={1}>Due {t("Odometer")}
                                    <OdometerHint value={watch("DueOdometer")} last={Number(lastOdometerReading)} unit={preferredDistanceMeasurement} isReminder /></Text>
                                <Controller control={control} rules={{
                                    required: { value: mandatoryFields.dueOdometer || showMetricFieldDueOdometer, message: "Required Field and must be a number" }
                                }}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <View style={tw`relative flex-row items-center`}>
                                            <TextInput
                                                style={[tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2 mb-2`, { backgroundColor: theme.colors.background.field, color: theme.colors.text.primary, borderColor: errors.DueOdometer && showMetricFieldDueOdometer ? theme.colors.status.danger : currentActionType?.buttonColor[colorScheme] + '40' }]}
                                                onBlur={onBlur}
                                                onChangeText={(text) => {
                                                    // Only allow numbers
                                                    const numericValue = text.replace(/[^0-9]/g, '')
                                                    onChange(numericValue);
                                                }}
                                                value={value}
                                                returnKeyType='next'
                                                keyboardType="numeric"
                                                placeholder={`Last Odometer : ${NumberHandler(parseInt(lastOdometerReading?.toString() || '0'))} ${preferredDistanceMeasurement}`}
                                                placeholderTextColor={theme.colors.text.secondary}
                                                inputMode="numeric" />
                                            <View style={tw`absolute right-4 top-0 bottom-2 justify-center`}>
                                                <GaugeCircle size={22} color={tint(colorTintValue, currentActionType?.buttonColor[colorScheme])} />
                                            </View>
                                        </View>
                                    )}
                                    name="DueOdometer" />
                                {errors.DueOdometer &&
                                    <Text style={[tw`font-HKGrotesk-Regular text-right -mt-1 mb-1`, { color: theme.colors.status.danger }]}>
                                        Required Field
                                    </Text>
                                }
                            </>
                        }

                        {currentActionType?.visibleFields.date &&
                            <>
                                <Text style={[tw`font-HKGrotesk-SemiBold text-base mb-1`, { color: theme.colors.text.primary }]}>{t("Date")}
                                    {!mandatoryFields.date && <Text style={[tw`font-HKGrotesk-Italic italic text-sm`, { color: theme.colors.text.secondary }]}>{" - " + t("Optional")}</Text>}
                                </Text>

                                <Controller control={control} name="Date" rules={{ required: mandatoryFields.date }}
                                    render={({ field: { onChange, value } }) => (
                                        <>
                                            {/* iOS hides the text field inside a pressable from VoiceOver, so the date is repeated here */}
                                            <AnimatedPressable testID="record-date-input" accessibilityValue={{ text: dateText }} onPress={() => setOpenDatePickerModal(true)}>
                                                <View pointerEvents="none">
                                                    <TextInput
                                                        style={[tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2 mb-2 pr-10`, { backgroundColor: theme.colors.background.field, color: theme.colors.text.primary, borderColor: errors.Date ? theme.colors.status.danger : currentActionType?.buttonColor[colorScheme] + '40' }]}
                                                        readOnly={true}
                                                        value={dateText} />
                                                    <View style={tw`absolute right-4 top-0 bottom-2 justify-center`}>
                                                        <CalendarDays size={22} color={tint(colorTintValue, currentActionType?.buttonColor[colorScheme])} />
                                                    </View>
                                                </View>
                                             </AnimatedPressable>
                                            <DatePickerModal open={openDatePickerModal} date={value}
                                                onConfirm={(date) => {
                                                    setOpenDatePickerModal(false)
                                                    onChange(date)
                                                }}
                                                onCancel={() => {
                                                    setOpenDatePickerModal(false)
                                                }}
                                            />
                                        </>
                                    )}
                                />
                            </>
                        }
                        {errors.Date && <Text style={[tw`font-HKGrotesk-Regular text-right`, { color: theme.colors.status.danger }]}>Required Field</Text>}

                        {currentActionType?.visibleFields.initialOdometer &&
                            <>
                                <View style={tw`flex-row items-center gap-2 mb-1 relative`}>
                                    <Text style={[tw`font-HKGrotesk-SemiBold text-base`, { color: theme.colors.text.primary }]}>{t("Initial_Odometer")}
                                        {!mandatoryFields.initialOdometer && <Text style={[tw`font-HKGrotesk-Italic italic text-sm`, { color: theme.colors.text.secondary }]}>{" - " + t("Optional")}</Text>}
                                    </Text>
                                    <AnimatedPressable onPress={() => setShowTooltip(!showTooltip)}>
                                        <Info size={16} color={tint(0.1, currentActionType?.buttonColor[colorScheme])} />
                                     </AnimatedPressable>
                                    {showTooltip && (
                                        <View style={[tw`absolute right-5 top-6 p-3 rounded-lg shadow-sm z-50 w-64 border`, { backgroundColor: theme.colors.background.field, borderColor: theme.colors.border.default }]}>
                                            <View style={tw`flex-row justify-between items-start mb-1`}>
                                                <Text style={[tw`font-HKGrotesk-Bold text-sm`, { color: theme.colors.text.primary }]}>Initial Odometer</Text>
                                                <AnimatedPressable onPress={() => setShowTooltip(false)} hitSlop={8}>
                                                    <X size={16} color={tint(colorTintValue, currentActionType?.buttonColor[colorScheme])} />
                                                 </AnimatedPressable>
                                            </View>
                                            <Text style={[tw`text-sm font-HKGrotesk-Regular`, { color: theme.colors.text.secondary }]}>
                                                This optional field is the reading from your last record. This helps track the distance traveled between records.
                                            </Text>
                                        </View>
                                    )}
                                </View>
                                <Controller control={control} rules={{ required: mandatoryFields.initialOdometer }}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <View style={tw`relative flex-row items-center`}>
                                            <TextInput
                                                style={[tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2 mb-2`, { color: theme.colors.text.primary, backgroundColor: initialOdometerEditable ? theme.colors.background.field : theme.colors.background.default, borderColor: errors.InitialOdometer ? theme.colors.status.danger : currentActionType?.buttonColor[colorScheme] + '40' }]}
                                                onBlur={onBlur}
                                                onChangeText={onChange}
                                                returnKeyType='next'
                                                value={value}
                                                editable={initialOdometerEditable}
                                            />
                                            <AnimatedPressable style={tw`absolute right-[2px] top-0 bottom-2 justify-center`}
                                                onPress={() => setInitialOdometerEditable(!initialOdometerEditable)}>
                                                <View style={tw`flex flex-row items-center bg-[${currentActionType?.buttonColor[colorScheme]}]/10 p-2 rounded-lg gap-2`}>
                                                    <PenSquare size={22} color={currentActionType?.buttonColor[colorScheme]} />
                                                    <Text style={[tw`font-HKGrotesk-Regular text-sm`, { color: currentActionType?.buttonColor[colorScheme] }]}>{t("Edit")}</Text>
                                                </View>
                                             </AnimatedPressable>
                                        </View>
                                    )}
                                    name="InitialOdometer" />
                            </>
                        }

                        {errors.InitialOdometer && <Text style={[tw`font-HKGrotesk-Regular text-right`, { color: theme.colors.status.danger }]}>Required Field</Text>}

                        {currentActionType?.visibleFields.odometer &&
                            <>
                                <Text style={[tw`font-HKGrotesk-SemiBold text-base`, { color: theme.colors.text.primary }]} numberOfLines={1}>{t("Odometer")}
                                    {!mandatoryFields.odometer && <Text style={[tw`font-HKGrotesk-Italic italic text-sm`, { color: theme.colors.text.secondary }]}>{" - " + t("Optional")}</Text>}
                                    <OdometerHint value={watch("Odometer")} last={Number(lastOdometerReading)} unit={preferredDistanceMeasurement} /></Text>
                                <Controller control={control} rules={{
                                    required: { value: mandatoryFields.odometer, message: "Required Field and must be a number" }
                                }}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <View style={tw`relative flex-row items-center`}>
                                            <TextInput
                                                testID="record-odometer-input"
                                                style={[tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2 mb-2`, { color: theme.colors.text.primary, backgroundColor: theme.colors.background.field, borderColor: errors.Odometer ? theme.colors.status.danger : currentActionType?.buttonColor[colorScheme] + '40' }]}
                                                onBlur={onBlur}
                                                onChangeText={(text) => {
                                                    // Only allow numbers
                                                    const numericValue = text.replace(/[^0-9]/g, '')
                                                    onChange(numericValue);
                                                }}
                                                value={value}
                                                returnKeyType='next'
                                                keyboardType="numeric"
                                                inputMode="numeric"
                                                placeholder={`Last Odometer : ${NumberHandler(parseInt(lastOdometerReading?.toString() || '0'))} ${preferredDistanceMeasurement}`}
                                                placeholderTextColor={theme.colors.text.secondary} />
                                            <View style={tw`absolute right-4 top-0 bottom-2 justify-center`}>
                                                <GaugeCircle size={22} color={tint(colorTintValue, currentActionType?.buttonColor[colorScheme])} />
                                            </View>
                                        </View>
                                    )}
                                    name="Odometer" />
                                {errors.Odometer &&
                                    <Text style={[tw`font-HKGrotesk-Regular text-right -mt-1 mb-1`, { color: theme.colors.status.danger }]}>
                                        {errors.Odometer.type === 'pattern' ? 'Only numbers are allowed' : 'Required Field'}
                                    </Text>
                                }
                            </>
                        }

                        {currentActionType?.key === SupplyFunctionStore.key && <SupplyFields control={control} color={currentActionType?.buttonColor[colorScheme]} />}

                        {currentActionType?.visibleFields.cost &&
                            <>
                                <Text style={[tw`font-HKGrotesk-SemiBold text-base`, { color: theme.colors.text.primary }]}>{t("Cost")}
                                    {!mandatoryFields.cost && <Text style={[tw`font-HKGrotesk-Italic italic text-sm`, { color: theme.colors.text.secondary }]}>{" - " + t("Optional")}</Text>}</Text>
                                <Controller control={control} rules={{ required: { value: mandatoryFields.cost, message: "Required Field and must be a number" } }}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <View style={tw`relative flex-row items-center`}>
                                            <TextInput
                                                testID="record-cost-input"
                                                style={[tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2 mb-2 ${isFuel ? 'pr-36' : ''}`, { color: theme.colors.text.primary, backgroundColor: theme.colors.background.field, borderColor: errors.Cost ? theme.colors.status.danger : currentActionType?.buttonColor[colorScheme] + '40' }]}
                                                onBlur={onBlur}
                                                onChangeText={(text) => onChange(SanitizeDecimalInput(text))}
                                                returnKeyType='next'
                                                value={value} keyboardType="decimal-pad" inputMode="decimal" />
                                            {isFuel ?
                                                <View style={tw`absolute right-1 top-0 bottom-2 justify-center`}>
                                                    <View style={[tw`flex-row rounded-lg p-0.5`, { backgroundColor: theme.colors.background.default }]}>
                                                        {[false, true].map((perUnit) => (
                                                            <AnimatedPressable
                                                                key={String(perUnit)}
                                                                testID={perUnit ? "fuel-cost-per-unit" : "fuel-cost-total"}
                                                                accessibilityRole="button"
                                                                accessibilityState={{ selected: isFuelCostPerUnit === perUnit }}
                                                                hitSlop={{ top: 8, bottom: 8 }}
                                                                onPress={() => setFuelCostPerUnit(perUnit)}
                                                                style={[tw`rounded-md px-3 py-1`, isFuelCostPerUnit === perUnit && { backgroundColor: currentActionType?.buttonColor[colorScheme] + '40' }]}>
                                                                <Text style={[tw`text-sm font-HKGrotesk-Medium`, { color: theme.colors.text.primary }]}>{perUnit ? `Per ${preferredLiquidMeasurement}` : "Total"}</Text>
                                                            </AnimatedPressable>
                                                        ))}
                                                    </View>
                                                </View> :
                                                <View style={tw`absolute right-4 top-0 bottom-2 justify-center`}>
                                                    <CircleDollarSign size={22} color={tint(colorTintValue, currentActionType?.buttonColor[colorScheme])} />
                                                </View>}
                                        </View>
                                    )}
                                    name="Cost" />
                                {fuelTotalCost !== "" &&
                                    <Text style={[tw`font-HKGrotesk-Medium text-sm text-right -mt-1 mb-1`, { color: theme.colors.text.secondary }]}>Total: {FormatCurrency(fuelTotalCost, preferredCurrencySymbol)}</Text>}
                            </>
                        }
                        {errors.Cost && currentActionType?.visibleFields.cost && <Text style={[tw`font-HKGrotesk-Regular text-right`, { color: theme.colors.status.danger }]}>Required Field</Text>}

                        {currentActionType?.visibleFields.description && currentActionType?.key != ReminderFunctionStore.key &&
                            <>
                                <Text style={[tw`font-HKGrotesk-SemiBold text-base`, { color: theme.colors.text.primary }]}>{t("Description")}
                                    {!mandatoryFields.description && <Text style={[tw`font-HKGrotesk-Italic italic text-sm`, { color: theme.colors.text.secondary }]}>{" - " + t("Optional")}</Text>}</Text>
                                <Controller control={control} rules={{ required: mandatoryFields.description }}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <TextInput
                                            style={[tw`font-HKGrotesk-Regular text-base w-full rounded-lg h-30 border p-2 mb-2`, { color: theme.colors.text.primary, backgroundColor: theme.colors.background.field, borderColor: errors.Description ? theme.colors.status.danger : currentActionType?.buttonColor[colorScheme] + '40' }]}
                                            onBlur={onBlur}
                                            onChangeText={onChange}
                                            returnKeyType='next'
                                            multiline={true}
                                            textAlignVertical="top"
                                            value={value} />)} name="Description" />
                            </>}
                        {errors.Description && currentActionType?.key != ReminderFunctionStore.key && <Text style={[tw`font-HKGrotesk-Regular text-right`, { color: theme.colors.status.danger }]}>Required Field</Text>}

                        {currentActionType?.visibleFields.fuelConsumed &&
                            <>
                                <Text style={[tw`font-HKGrotesk-SemiBold text-base`, { color: theme.colors.text.primary }]}>Amount of Fuel
                                    {!mandatoryFields.fuelConsumed && <Text style={[tw`font-HKGrotesk-Italic italic text-sm`, { color: theme.colors.text.secondary }]}>{" - " + t("Optional")}</Text>}</Text>
                                <Controller control={control} rules={{ required: mandatoryFields.fuelConsumed }}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <View style={tw`relative flex-row items-center`}>
                                            <TextInput
                                                testID="record-fuel-input"
                                                style={[tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2 mb-2`, { color: theme.colors.text.primary, backgroundColor: theme.colors.background.field, borderColor: errors.ConsumedFuel ? theme.colors.status.danger : currentActionType?.buttonColor[colorScheme] + '40' }]}
                                                onBlur={onBlur}
                                                onChangeText={(text) => onChange(SanitizeDecimalInput(text))}
                                                returnKeyType='next'
                                                keyboardType="decimal-pad"
                                                inputMode="decimal"
                                                value={value} />
                                            <View style={tw`absolute right-4 top-0 bottom-2 justify-center`}>
                                                <FuelIcon size={22} color={tint(colorTintValue, currentActionType?.buttonColor[colorScheme])} />
                                            </View>
                                        </View>
                                    )} name="ConsumedFuel" />
                            </>}
                        {errors.ConsumedFuel && <Text style={[tw`font-HKGrotesk-Regular text-right`, { color: theme.colors.status.danger }]}>Required Field</Text>}

                        {currentActionType?.visibleFields.isFulltoFill &&
                            <View style={tw`flex flex-row items-center justify-between pt-2`}>
                                <Text style={[tw`font-HKGrotesk-SemiBold text-base`, { color: theme.colors.text.primary }]}>Full Tank ?
                                    {!mandatoryFields.isFulltoFill && <Text style={[tw`font-HKGrotesk-Italic italic text-sm`, { color: theme.colors.text.secondary }]}>{" - " + t("Optional")}</Text>}</Text>
                                <Controller control={control}
                                    render={({ field: { onChange, value } }) => (
                                        <ModernSwitch
                                            onValueChange={() => onChange(!value)}
                                            value={value}
                                            activeColor={currentActionType?.buttonColor[colorScheme]}
                                        />
                                    )} name="isFillToFull" />
                            </View>}

                        {currentActionType?.visibleFields.missedFuelUp &&
                            <View style={tw`flex flex-row items-center justify-between py-2`}>
                                <Text style={[tw`font-HKGrotesk-SemiBold text-base`, { color: theme.colors.text.primary }]}>Missed Previous Record ?
                                    {!mandatoryFields.missedFuelUp && <Text style={[tw`font-HKGrotesk-Italic italic text-sm`, { color: theme.colors.text.secondary }]}>{" - " + t("Optional")}</Text>}</Text>
                                <Controller control={control}
                                    render={({ field: { onChange, value } }) => (
                                        <ModernSwitch
                                            onValueChange={() => onChange(!value)}
                                            value={value}
                                            activeColor={currentActionType?.buttonColor[colorScheme]}
                                        />
                                    )} name="MissedFuelUp" />
                            </View>}

                        {currentActionType?.visibleFields.notes &&
                            <>
                                <Text style={[tw`font-HKGrotesk-SemiBold text-base`, { color: theme.colors.text.primary }]}>{t("Notes")}
                                    {!mandatoryFields.notes && <Text style={[tw`font-HKGrotesk-Italic italic text-sm`, { color: theme.colors.text.secondary }]}>{" - " + t("Optional")}</Text>}</Text>
                                <Controller control={control} rules={{ required: mandatoryFields.notes }}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <TextInput
                                            style={[tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2 mb-2`, { color: theme.colors.text.primary, backgroundColor: theme.colors.background.field, borderColor: errors.Notes ? theme.colors.status.danger : currentActionType?.buttonColor[colorScheme] + '40' }]}
                                            onBlur={onBlur}
                                            onChangeText={onChange}
                                            returnKeyType='next'
                                            value={value} />)} name="Notes" />
                            </>
                        }
                        {errors.Notes && <Text style={[tw`font-HKGrotesk-Regular text-right`, { color: theme.colors.status.danger }]}>Required Field</Text>}

                        {currentActionType?.visibleFields.tags &&
                            <>
                                <Text style={[tw`font-HKGrotesk-SemiBold text-base pt-1`, { color: theme.colors.text.primary }]}>Tags
                                    {!mandatoryFields.tags && <Text style={[tw`font-HKGrotesk-Italic italic text-sm`, { color: theme.colors.text.secondary }]}>{" - " + t("Optional")}</Text>}</Text>
                                <Controller control={control} rules={{ required: mandatoryFields.tags }}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <TagInput
                                            value={value}
                                            onChangeText={onChange}
                                            onBlur={onBlur}
                                            color={currentActionType?.buttonColor[colorScheme]}
                                            hasError={!!errors.Tags}
                                        />
                                    )} name="Tags" />
                            </>
                        }
                        {errors.Tags && <Text style={[tw`font-HKGrotesk-Regular text-right`, { color: theme.colors.status.danger }]}>Required Field</Text>}

                        <Controller control={control} name="ExtraFields"
                            rules={{ validate: (values: ExtraField[]) => GetVisibleExtraFields(extraFieldDefinitions, []).every((field) => !GetExtraFieldError(field, GetExtraFieldValue(values, field.name))) }}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <ExtraFieldsInput
                                    fields={GetVisibleExtraFields(extraFieldDefinitions, [])}
                                    values={value}
                                    onChange={onChange}
                                    onBlur={onBlur}
                                    color={currentActionType?.buttonColor[colorScheme]}
                                    showErrors={isSubmitted}
                                />
                            )} />

                        {actionType !== ReminderFunctionStore.key &&
                            <Controller control={control} name="Attachments"
                                render={({ field: { onChange, value } }) => (
                                    <RecordAttachments value={value} onChange={onChange} disabled={isSubmitting} isSaving={isSaving} color={currentActionType?.buttonColor[colorScheme]} />
                                )} />
                        }

                        {submitError &&
                            <View style={[tw`border p-3 rounded-lg mt-4`, { backgroundColor: theme.colors.status.danger + "40", borderColor: theme.colors.status.danger }]}>
                                <Text style={[tw`font-HKGrotesk-SemiBold`, { color: theme.colors.text.primary }]}>Record not saved : {submitError}</Text>
                            </View>}

                        <AnimatedPressable testID="record-save-button" onPress={handleSubmit(handleForm)} disabled={isSubmitting} style={[tw`mb-4`, { opacity: isSubmitting ? 0.5 : 1 }]}>
                            <Text style={[tw`mt-4 py-4 px-5 font-HKGrotesk-Medium rounded-full text-base text-center`, { backgroundColor: currentActionType?.buttonColor[colorScheme] + '90', color: theme.colors.text.primary }]}>
                                {isSubmitting ? "Saving..." : "Add New Record"}
                            </Text>
                         </AnimatedPressable>
                    </View>
              </KeyboardAwareScrollView>
        </SafeAreaView>
    )
}

export default NewRecord
