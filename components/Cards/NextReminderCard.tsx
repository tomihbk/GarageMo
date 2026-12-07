import React, { useMemo } from "react"
import { View, Text, ActivityIndicator } from "react-native"
import tw from "~/tw.config"
import { Bell } from "lucide-react-native"
import { useReminderRecords } from "~/hooks/api"
import DateHandler from "~/utils/DateHandler"
import NumberHandler from "~/utils/NumberHandler"
import { useLastOdometerRecord } from '~/hooks/api/use-get-odometerrecords'

import GlobalStateStore from "~/stores/globalStateStore"
import { useTheme } from "~/hooks/useTheme"
import useThemeStore from "~/stores/themeStore"

type ReminderCardProps = {
    carId: number
}

const NextReminderCard = ({ carId }: ReminderCardProps) => {
    const { preferredDistanceMeasurement } = GlobalStateStore((state) => state)
    const { data: lastOdometerRecord } = useLastOdometerRecord(carId)
    const theme = useTheme()
    const { colorScheme } = useThemeStore()

    const {
        data: ReminderRecords,
        isPending: isReminderRecordsFetching,
        isError: isReminderError,
    } = useReminderRecords(carId)

    const nextReminder = useMemo(() => {
        if (!ReminderRecords) return null

        const now = new Date()
        // No odometer record yet: date reminders must still show
        const currentOdometer = Number(lastOdometerRecord) || 0

        const upcoming = ReminderRecords
            .map(reminder => {
                const dueDate = DateHandler(reminder.dueDate, true) as Date

                const daysUntilDue =
                    (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)

                const distanceUntilDue =
                    parseInt(reminder.dueOdometer) - currentOdometer

                // Overdue values (negative) are kept: they sort first because they matter the most
                const validDays = isNaN(daysUntilDue) ? Infinity : daysUntilDue
                const validDistance = isNaN(distanceUntilDue) ? Infinity : distanceUntilDue

                // userMetric is the user's "Remind me by" choice; metric is the side the server found most urgent
                const remindBy = reminder.userMetric ?? reminder.metric

                let nextDueMetric: "Date" | "Odometer"
                let compareValue: number

                if (remindBy === "Both") {
                    if (validDays <= validDistance) {
                        nextDueMetric = "Date"
                        compareValue = validDays
                    } else {
                        nextDueMetric = "Odometer"
                        compareValue = validDistance
                    }
                } else if (remindBy === "Date") {
                    nextDueMetric = "Date"
                    compareValue = validDays
                } else {
                    nextDueMetric = "Odometer"
                    compareValue = validDistance
                }

                return {
                    ...reminder,
                    remindBy,
                    dueDateObj: dueDate,
                    daysUntilDue,
                    distanceUntilDue,
                    nextDueMetric,
                    compareValue
                }
            })
            // Only drop reminders without a usable due value
            .filter(r => r.compareValue !== Infinity)
            .sort((a, b) => a.compareValue - b.compareValue)

        return upcoming[0] ?? null
    }, [ReminderRecords, lastOdometerRecord])


    if (isReminderRecordsFetching) {
        return (
            <View style={tw`bg-neutral-900 p-4 rounded-2xl items-center`}>
                <ActivityIndicator color={theme.colors.brand.primary} />
            </View>
        )
    }

    if (isReminderError) {
        return (
            <View style={[tw`rounded-2xl p-4 mt-4 border`, { backgroundColor: theme.colors.status.danger + "40", borderColor: theme.colors.status.danger }]}>
                <Text style={[tw`font-HKGrotesk-Medium`, { color: theme.colors.text.primary }]}>Reminders could not be loaded</Text>
            </View>)
    }

    if (!nextReminder) {
        return (
            <View style={[tw`rounded-2xl p-4 mt-4 shadow-2xl dark:shadow-none shadow-blue-900/20`, { backgroundColor: theme.colors.background.subtle, shadowColor: theme.colors.surface.card }]}>
                <Text style={[tw`font-HKGrotesk-Medium`, { color: theme.colors.text.primary, elevation: colorScheme === 'light' ? 18 : 0 }]}>All good, no upcoming reminders 🎉</Text>
            </View>)
    }

    return (
        <View style={[tw`mt-6 rounded-xl p-4 shadow-lg shadow-red-900/20`, { backgroundColor: theme.colors.surface.neutral, shadowColor: theme.colors.surface.card }]}>
            <View style={tw`flex-row items-start gap-4`}>
                <View style={[tw`flex items-center justify-center h-10 w-10 rounded-xl bg-red-100`, { backgroundColor: theme.colors.status.danger + "20" }]}>
                    <Bell size={24} color="rgba(220,38,38,1)" />
                </View>
                <View style={tw`flex-1`}>
                    <View style={tw`flex-row items-center gap-3 mb-2`}>
                        <Text style={[tw`text-lg font-HKGrotesk-Bold`, { color: theme.colors.text.primary }]}>{nextReminder.compareValue < 0 ? "Overdue Reminder" : "Next Reminder"}</Text>
                        {/* <View style={tw`bg-red-200 px-3 py-1 rounded`}>
                            <Text style={tw`text-xs font-HKGrotesk-Bold`}>
                                {nextReminder?.urgency && nextReminder?.urgency.replace(/([A-Z])/g, ' $1').trim()}
                            </Text>
                        </View> */}
                    </View>

                    <Text style={[tw`text-sm mb-3 font-HKGrotesk-Medium`, { color: theme.colors.text.secondary }]}>
                        {/* Primary (closest) */}
                        {nextReminder.nextDueMetric === "Date" && nextReminder.dueDate
                            ? DateHandler(nextReminder.dueDate).toString()
                            : nextReminder.nextDueMetric === "Odometer" && nextReminder.dueOdometer
                                ? `${NumberHandler(parseInt(nextReminder.dueOdometer))} ${preferredDistanceMeasurement}`
                                : null}

                        {/* Separator and secondary only when the user picked Both: a Date reminder still has a stored odometer, and the other way around */}
                        {nextReminder.remindBy === "Both" &&
                            nextReminder.dueDate &&
                            parseInt(nextReminder.dueOdometer) > 0 && " or "}

                        {/* Secondary (the other metric) */}
                        {nextReminder.remindBy !== "Both"
                            ? null
                            : nextReminder.nextDueMetric === "Date" && parseInt(nextReminder.dueOdometer) > 0
                                ? `${NumberHandler(parseInt(nextReminder.dueOdometer))} ${preferredDistanceMeasurement}`
                                : nextReminder.nextDueMetric === "Odometer" && nextReminder.dueDate
                                    ? DateHandler(nextReminder.dueDate).toString()
                                    : null}
                    </Text>
                    <Text style={[tw`font-HKGrotesk-Medium`, { color: theme.colors.text.primary }]}>
                        {nextReminder.description}
                    </Text>
                </View>
            </View>
        </View>
    )
}

export default NextReminderCard