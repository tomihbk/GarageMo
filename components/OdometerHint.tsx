import { Text } from 'react-native'
import React from 'react'
import tw from '~/tw.config'
import { useTheme } from '~/hooks/useTheme'
import NumberHandler from '~/utils/NumberHandler'

interface OdometerHintProps {
    value: string
    last: number
    unit: string
    isReminder?: boolean
}

// The placeholder with the last odometer vanishes once typing starts, so keep it in view next to the field name
const OdometerHint = ({ value, last, unit, isReminder }: OdometerHintProps) => {
    const theme = useTheme()
    // While empty, the field's placeholder already shows the last odometer
    if (!last || !value) return null

    const diff = Number(value) - last
    // A lower value can be a back-dated record, so it only warns
    const isLower = diff < 0
    const text = isLower
        ? `Lower than last (${NumberHandler(last)} ${unit})`
        : `+${NumberHandler(diff)} ${unit} ${isReminder ? 'from now' : 'since last'}`

    return (
        <Text style={[tw`font-HKGrotesk-Regular text-sm`, { color: isLower ? theme.colors.status.danger : theme.colors.text.secondary }]}>
            {" · " + text}
        </Text>
    )
}

export default OdometerHint
