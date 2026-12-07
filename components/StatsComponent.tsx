import { View, Text } from 'react-native'
import React from 'react'
import tw from '~/tw.config'
import { Banknote, CalendarDays, Coins, Hash, Ruler } from 'lucide-react-native'
import NumberHandler, { FormatCurrency } from '~/utils/NumberHandler'
import GlobalStateStore from '~/stores/globalStateStore'
type StatsComponentPropType = {
    themeColor: string
    backgroundColor?: string
    borderWidth?: string
    cost: number
    symbol: "money" | "calendar" | "average" | "total" | "distance"
    description: string
}

const StatsComponent = (props: StatsComponentPropType) => {
    const currency = GlobalStateStore((state) => state.preferredCurrencySymbol)
    // Money is written like the record cards, without the symbol so it fits the tile: some languages use another decimal mark for money (Swiss: "475.4 CHF" but "1,5")
    const isMoney = props.symbol === 'money' || props.symbol === 'average'

    const formatAmount = (amount: number): string => {
        if (isNaN(amount)) return "0"
        const [divisor, suffix] = amount >= 1e9 ? [1e9, 'G'] : amount >= 1e6 ? [1e6, 'M'] : amount >= 1e3 ? [1e3, 'k'] : [1, '']
        if (divisor > 1) {
            const mark = (isMoney ? FormatCurrency(1.5, currency) : NumberHandler(1.5)).match(/[.,]/)?.[0] ?? '.'
            return (amount / divisor).toFixed(1).replace(/\.0$/, '').replace('.', mark) + suffix
        }
        return isMoney ? FormatCurrency(amount, currency).replace(/[^\d.,'’\s-]/g, '').trim() : NumberHandler(amount)
    }

    const IconSet = () => {
        switch (props.symbol) {
            case 'money':
                return <Banknote style={tw`absolute top-5 right-2`} color={props.themeColor} size={25} />
            case 'calendar':
                return <CalendarDays style={tw`absolute top-5 right-2`} color={props.themeColor} size={25} />
            case 'average':
                return <Coins style={tw`absolute top-5 right-2`} color={props.themeColor} size={25} />
            case 'total':
                return <Hash style={tw`absolute top-5 right-2`} color={props.themeColor} size={25} />
            case 'distance':
                return <Ruler style={tw`absolute top-5 right-2`} color={props.themeColor} size={25} />
        }
    }

    return (
        <View style={tw`flex flex-row flex-wrap p-3 w-[48%] ${props.backgroundColor ? `bg-[${props.backgroundColor}]` : `bg-[${props.themeColor}]/5`} rounded-3xl border-[${props.themeColor}]/20 ${props.borderWidth ? `border-[${props.borderWidth}]` : 'border'}`}>
            <Text style={tw`font-HKGrotesk-Bold text-[1.75rem] w-2/3 z-50 text-[${props.themeColor}]`}>{formatAmount(props.cost)}</Text>
            {IconSet()}
            <Text style={tw`font-HKGrotesk-Medium text-xs text-[${props.themeColor}]`}>{props.description}</Text>
        </View>
    )
}

export default StatsComponent