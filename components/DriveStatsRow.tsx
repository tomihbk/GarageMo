import React, { createContext, memo, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Text, TextInput, TextStyle, View } from 'react-native'
import Animated, { Easing, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated'
import Svg, { Circle, Path } from 'react-native-svg'
import { shade } from 'polished'
import tw from '~/tw.config'
import { useFuelRecords, useOdometerRecords, useRepairRecords, useServiceRecords, useUpgradeRecords } from '~/hooks/api'
import { useTheme } from '~/hooks/useTheme'
import useThemeStore from '~/stores/themeStore'
import GlobalStateStore from '~/stores/globalStateStore'
import { FuelFunctionStore, OdometerFunctionStore, RepairFunctionStore, ServiceFunctionStore, UpgradeFunctionStore } from '~/stores/RecordButtons'
import { BuildReadings, ComputeDriveStats, ComputeFuelStats, ComputeLastWork, DriveStats, FuelStats, WorkType } from '~/utils/DriveStats'
import CapitalizeFirstLetter from '~/utils/StringCapitalizer'
import NumberHandler, { FormatCurrency } from '~/utils/NumberHandler'

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput)
const AnimatedPath = Animated.createAnimatedComponent(Path)
const AnimatedCircle = Animated.createAnimatedComponent(Circle)

const EASE = Easing.out(Easing.cubic)
// The UI thread has no Intl: the phone's separators are read once here
const SEPARATOR = NumberHandler(1000).replace(/\d/g, '')
const DECIMAL = NumberHandler(1.5).replace(/\d/g, '')
const formatNumber = (value: number, decimals: number, decimal = DECIMAL) => {
    'worklet'
    // No trailing zeros, like everywhere else: "1.2", not "1.20"
    const fixed = value.toFixed(decimals)
    const [whole, fraction] = (decimals ? fixed.replace(/\.?0+$/, '') : fixed).split('.')
    return whole.replace(/\B(?=(\d{3})+(?!\d))/g, SEPARATOR) + (fraction ? decimal + fraction : '')
}

// Where the phone's language puts the currency symbol, how many decimals the currency has and its decimal mark: "$1.25", "1,25 €", "¥1".
// Some languages write money with another mark than plain numbers (Swiss: "1.25 CHF" but "1,5")
const currencyFormat = (currency: string) => {
    const sample = FormatCurrency(1.25, currency)
    const number = sample.match(/\d[\d.,]*/)?.[0] ?? '1.25'
    const start = sample.indexOf(number)
    return { prefix: sample.slice(0, start), suffix: sample.slice(start + number.length), decimals: number.split(/[.,]/)[1]?.length ?? 0, decimal: number.match(/[.,]/)?.[0] }
}

// Played once per app launch: coming back to Home or a refetch shows the numbers straight away
let hasPlayed = false

const daysAgoText = (days: number) =>
    days <= 0 ? 'today' : days === 1 ? 'yesterday' : days < 60 ? `${days} days ago` : days < 730 ? `${Math.round(days / 30)} mo ago` : `${Math.floor(days / 365)} yr ago`

// Counts up on the UI thread: a TextInput's text can change without a React render
type Format = { prefix?: string, suffix?: string, decimals?: number, decimal?: string }
const CountUp = ({ value, animate, format: { prefix = '', suffix = '', decimals = 0, decimal = DECIMAL } = {}, style }: { value: number, animate: boolean, format?: Format, style: TextStyle[] }) => {
    const shown = useSharedValue(animate ? 0 : value)
    const isFirst = useRef(true)

    useEffect(() => {
        shown.value = animate && isFirst.current ? withTiming(value, { duration: 900, easing: EASE }) : value
        isFirst.current = false
    }, [value])

    const animatedProps = useAnimatedProps(() => ({ text: prefix + formatNumber(shown.value, decimals, decimal) + suffix }) as Record<string, string>)
    return <AnimatedTextInput editable={false} pointerEvents="none" underlineColorAndroid="transparent" defaultValue={prefix + formatNumber(animate ? 0 : value, decimals, decimal) + suffix}
        animatedProps={animatedProps} style={[...style, { padding: 0, fontVariant: ['tabular-nums'] }]} />
}

// Grows from the bottom (bars) or the left (progress)
const Grow = ({ animate, delay = 0, axis, style }: { animate: boolean, delay?: number, axis: 'x' | 'y', style: object }) => {
    const scale = useSharedValue(animate ? 0 : 1)
    useEffect(() => {
        if (animate) scale.value = withDelay(delay, withTiming(1, { duration: 500, easing: EASE }))
    }, [])
    const growStyle = useAnimatedStyle(() => ({ transform: [axis === 'y' ? { scaleY: scale.value } : { scaleX: scale.value }] }))
    return <Animated.View style={[style, { transformOrigin: axis === 'y' ? 'bottom' : 'left' }, growStyle]} />
}

type CardProps = { color: string, unit: string, animate: boolean }
type LastWork = NonNullable<ReturnType<typeof ComputeLastWork>>

// A column of the shared container
// The full-width card of the second line puts its visual beside the numbers instead of under them
const WideContext = createContext(false)

const Card = ({ label, children }: { label: string, children: React.ReactNode }) => {
    const theme = useTheme()
    const wide = useContext(WideContext)
    const [numbers, visual] = React.Children.toArray(children)
    return (
        <View style={tw`flex-1 ${wide ? 'px-3 pb-3 pt-1' : 'p-3'} gap-1`}>
            <Text numberOfLines={1} style={[tw`text-xs font-HKGrotesk-Regular`, { color: theme.colors.text.secondary }]}>{label}</Text>
            {wide
                ? <View style={tw`flex-1 flex-row items-end gap-4`}><View style={tw`flex-1`}>{numbers}</View><View style={[tw`mb-1`, { width: '65%' }]}>{visual}</View></View>
                : children}
        </View>
    )
}

const Value = ({ value, unit, animate, format, muted }: { value: number, unit: string, animate: boolean, format?: Format, muted?: boolean }) => {
    const theme = useTheme()
    const color = muted ? theme.colors.text.secondary : theme.colors.text.primary
    return (
        <View style={tw`flex-row items-baseline`}>
            <CountUp value={value} animate={animate} format={format} style={[tw`text-lg font-HKGrotesk-Bold`, { color }]} />
            <Text numberOfLines={1} style={[tw`shrink-0 text-xs font-HKGrotesk-Bold`, { color }]}>{unit.startsWith('/') ? unit : ` ${unit}`}</Text>
        </View>
    )
}

// "+4% vs avg": green when the number going up is good news
const Change = ({ change, label, upIsGood, goodColor }: { change: number, label: string, upIsGood: boolean, goodColor?: string }) => {
    const theme = useTheme()
    const isGood = (change > 0) === upIsGood
    const color = change === 0 ? theme.colors.text.secondary : isGood ? goodColor ?? theme.colors.status.successful : theme.colors.status.danger + 'B3'
    return (
        <Text numberOfLines={1} style={[tw`text-xs font-HKGrotesk-Medium`, { color: theme.colors.text.secondary }]}>
            <Text style={[tw`font-HKGrotesk-Bold`, { color }]}>
                {change > 0 ? '+' : change < 0 ? '\u2212' : '\u00b1'}{Math.abs(change)}%
            </Text> {label}
        </Text>
    )
}

const Bars = ({ values, color, animate }: { values: number[], color: string, animate: boolean }) => {
    const tallest = Math.max(...values, 1)
    return (
        <View style={tw`flex-row items-end gap-1 h-6 mt-auto`}>
            {values.map((value, i) => (
                <Grow key={i} animate={animate} delay={i * 60} axis="y"
                    style={[tw`flex-1 rounded-sm`, { height: `${Math.max(value / tallest * 100, 8)}%`, backgroundColor: i === values.length - 1 ? color : color + '50' }]} />
            ))}
        </View>
    )
}

const LastDaysCard = memo(function LastDaysCard({ stats, color, unit, animate }: CardProps & { stats: NonNullable<DriveStats['lastDays']> }) {
    return (
        <Card label="Driven in 30 days">
            <View>
                <Value value={stats.distance} unit={unit} animate={animate} />
                {stats.change !== null && <Change change={stats.change} label="vs prior 30 days" upIsGood />}
            </View>
            <Bars values={stats.bars} color={color} animate={animate} />
        </Card>
    )
})

// Draws itself from the left, ending on a dot for the newest value
const Sparkline = ({ values, color, animate, height = 24 }: { values: number[], color: string, animate: boolean, height?: number }) => {
    const [width, setWidth] = useState(0)
    const progress = useSharedValue(animate ? 0 : 1)

    const line = useMemo(() => {
        const pad = 4
        const lowest = Math.min(...values), range = Math.max(...values) - lowest
        const xy = values.map((value, i) => [
            pad + i / (values.length - 1) * (width - pad * 2),
            range ? height - pad - (value - lowest) / range * (height - pad * 2) : height / 2,
        ])
        const length = xy.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - xy[i][0], y - xy[i][1]), 0)
        const [dotX, dotY] = xy[xy.length - 1]
        return { path: `M${xy.map(([x, y]) => `${x} ${y}`).join('L')}`, length, dotX, dotY }
    }, [width, values, height])

    useEffect(() => {
        if (animate && width) progress.value = withTiming(1, { duration: 900, easing: EASE })
    }, [width > 0])

    const lineProps = useAnimatedProps(() => ({ strokeDashoffset: line.length * (1 - progress.value) }))
    const dotProps = useAnimatedProps(() => ({ opacity: Math.max(progress.value - 0.9, 0) * 10 }))

    return (
        <View style={[tw`mt-auto`, { height }]} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
            {width > 0 &&
                <Svg width={width} height={height}>
                    <AnimatedPath d={line.path} stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={line.length} animatedProps={lineProps} />
                    <AnimatedCircle cx={line.dotX} cy={line.dotY} r={3} fill={color} animatedProps={dotProps} />
                </Svg>}
        </View>
    )
}

const FuelPriceCard = memo(function FuelPriceCard({ stats, color, unit, animate, currency }: CardProps & { stats: NonNullable<FuelStats['price']>, currency: string }) {
    const theme = useTheme()
    const wide = useContext(WideContext)
    const format = useMemo(() => currencyFormat(currency), [currency])
    // On the full-width line there's room for when the last fill was, and the lowest and highest price since the first fill of the line
    const thisYear = (date: Date) => date.getFullYear() === new Date().getFullYear()
    const date = stats.date.toLocaleDateString(undefined, thisYear(stats.date) ? { month: 'short', day: 'numeric' } : { month: 'short', year: 'numeric' })
    const since = stats.since.toLocaleDateString(undefined, thisYear(stats.since) ? { month: 'short' } : { month: 'short', year: 'numeric' })
    return (
        <Card label={`Fuel price \u00b7 ${date}`}>
            <View>
                {/* The word joiner stops Android from breaking the line after the slash */}
                <Value value={stats.value} unit={`/\u2060${unit}`} animate={animate} format={format} muted={stats.stale} />
                {/* Paying more than usual is the bad news. Good news takes the green of the line beside it */}
                <Change change={stats.change} label={'vs avg'} upIsGood={false} goodColor={color} />
            </View>
            <View style={tw`mt-auto`}>
                <Sparkline values={stats.prices} color={color} animate={animate} height={wide ? 32 : 24} />
                {/* A range, not labels at the ends: the lowest price isn't always at the left */}
                {wide &&
                    <Text numberOfLines={1} style={[tw`text-xs font-HKGrotesk-Medium text-right mt-1`, { color: theme.colors.text.secondary }]}>
                        {FormatCurrency(Math.min(...stats.prices), currency)}{'–'}{FormatCurrency(Math.max(...stats.prices), currency)} since {since}
                    </Text>}
            </View>
        </Card>
    )
})

// "8 days ago" as a big counting number, "Today" on the day itself
const Ago = ({ days, animate, muted }: { days: number, animate: boolean, muted?: boolean }) => {
    const theme = useTheme()
    if (days <= 0) return <Text style={[tw`text-lg font-HKGrotesk-Bold`, { color: muted ? theme.colors.text.secondary : theme.colors.text.primary }]}>Today</Text>
    const ago = days < 60 ? { value: days, unit: days === 1 ? 'day ago' : 'days ago' }
        : days < 730 ? { value: Math.round(days / 30), unit: 'mo ago' } : { value: Math.floor(days / 365), unit: 'yr ago' }
    return <Value value={ago.value} unit={ago.unit} animate={animate} muted={muted} />
}

const SinceLastLogCard = memo(function SinceLastLogCard({ stats, color, unit, animate }: CardProps & { stats: NonNullable<DriveStats['sinceLastLog']> }) {
    const theme = useTheme()
    // When the last record with an odometer reading was, and how far the car went since the record before it
    return (
        <Card label="Last log">
            <View>
                <Ago days={stats.daysAgo} animate={animate} muted={stats.stale} />
                <Text numberOfLines={1} style={[tw`text-xs font-HKGrotesk-Medium`, { color: theme.colors.text.secondary }]}>+{NumberHandler(stats.distance)} {unit} driven</Text>
            </View>
            {/* The last five logs, spaced by date */}
            <View style={tw`h-2 mx-1 mt-auto justify-center`}>
                <View style={[tw`h-px`, { backgroundColor: color + '50' }]} />
                {stats.dots.map((x, i) => (
                    <View key={i} style={[tw`absolute w-2 h-2 -ml-1 rounded-full`, { left: `${x * 100}%`, backgroundColor: i === stats.dots.length - 1 ? color : shade(0.2, color) }]} />
                ))}
            </View>
        </Card>
    )
})

const RhythmCard = memo(function RhythmCard({ stats, color, animate, isElectric }: Omit<CardProps, 'unit'> & { stats: NonNullable<FuelStats['rhythm']>, isElectric: boolean }) {
    const theme = useTheme()
    return (
        <Card label={isElectric ? 'Charge rhythm' : 'Fill-up rhythm'}>
            <View>
                <Value value={stats.days} unit={stats.days === 1 ? 'day' : 'days'} animate={animate} />
                <Text numberOfLines={1} style={[tw`text-xs font-HKGrotesk-Medium`, { color: theme.colors.text.secondary }]}>
                    {stats.next ? `next ~${stats.next.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}` : `last ${daysAgoText(stats.daysAgo)}`}
                </Text>
            </View>
            {/* Days between each fill-up, the latest gap highlighted */}
            <Bars values={stats.gaps} color={color} animate={animate} />
        </Card>
    )
})

// The title says the kind of job, the sub-line what was done; dots are the last five jobs in their tile colours
const LastWorkCard = memo(function LastWorkCard({ stats, colors, animate }: { stats: LastWork, colors: Record<WorkType, string>, animate: boolean }) {
    const theme = useTheme()
    const color = colors[stats.type]
    return (
        <Card label={`Last ${stats.type}`}>
            <View>
                <Ago days={stats.daysAgo} animate={animate} />
                <Text numberOfLines={1} style={[tw`text-xs font-HKGrotesk-Medium`, { color: theme.colors.text.secondary }]}>{stats.description || CapitalizeFirstLetter(stats.type)}</Text>
            </View>
            <View style={tw`h-2 mx-1 mt-auto justify-center`}>
                <View style={[tw`h-px`, { backgroundColor: color + '50' }]} />
                {stats.dots.map((dot, i) => (
                    <View key={i} style={[tw`absolute w-2 h-2 -ml-1 rounded-full`, { left: `${dot.x * 100}%`, backgroundColor: colors[dot.type] }]} />
                ))}
            </View>
        </Card>
    )
})

const ROW_HEIGHT = 120
const WIDE_HEIGHT = 82

// Stats of the favourite vehicle: distance from every record with an odometer reading, prices and dates from fuel records
const DriveStatsRow = ({ carId, isElectric }: { carId: number, isElectric: boolean }) => {
    const odometer = useOdometerRecords(carId)
    const fuel = useFuelRecords(carId)
    const service = useServiceRecords(carId)
    const repair = useRepairRecords(carId)
    const upgrade = useUpgradeRecords(carId)
    const queries = [odometer, fuel, service, repair, upgrade]
    const isLoading = queries.some((query) => query.isPending)

    const { preferredDistanceMeasurement: unit, preferredLiquidMeasurement: liquidUnit, preferredCurrencySymbol: currency } = GlobalStateStore((state) => state)
    const { colorScheme } = useThemeStore()
    const reduceMotion = useReducedMotion()
    const theme = useTheme()

    const stats = useMemo(() => isLoading ? null : {
        ...ComputeDriveStats(BuildReadings(queries.map((query) => query.data as { date?: string, odometer?: string }[] | undefined))),
        ...ComputeFuelStats(fuel.data as { date?: string, cost?: string, fuelConsumed?: string }[] | undefined),
        lastWork: ComputeLastWork({ service: service.data, repair: repair.data, upgrade: upgrade.data }),
    }, [isLoading, odometer.data, fuel.data, service.data, repair.data, upgrade.data])

    // Decided when the cards first show, so a remount of Home doesn't replay it
    const animate = useRef<boolean | null>(null)
    if (stats && animate.current === null) {
        animate.current = !hasPlayed && !reduceMotion
        hasPlayed = true
    }

    const shouldAnimate = !!animate.current
    const props = { unit, animate: shouldAnimate }
    const color = (store: { buttonColor: Record<string, string> }) => store.buttonColor[colorScheme]
    const workColors = { service: color(ServiceFunctionStore), repair: color(RepairFunctionStore), upgrade: color(UpgradeFunctionStore) }

    // Each card names the data it's built from: a card without enough data is replaced by a stand-in built from other data
    type Slot = { source: 'distance' | 'fuel' | 'work', card: React.ReactNode }
    const main: Slot[] = !stats ? [] : [
        { source: 'distance', card: stats.lastDays && <LastDaysCard key="lastDays" stats={stats.lastDays} color={color(OdometerFunctionStore)} {...props} /> },
        { source: 'distance', card: stats.sinceLastLog && <SinceLastLogCard key="sinceLastLog" stats={stats.sinceLastLog} color={color(RepairFunctionStore)} {...props} /> },
        { source: 'fuel', card: stats.price && <FuelPriceCard key="price" stats={stats.price} color={color(FuelFunctionStore)} {...props} unit={liquidUnit} currency={currency} /> },
    ]
    const standIns = !stats ? [] : ([
        { source: 'fuel', card: stats.rhythm && <RhythmCard key="rhythm" stats={stats.rhythm} color={color(ServiceFunctionStore)} animate={shouldAnimate} isElectric={isElectric} /> },
        { source: 'work', card: stats.lastWork && <LastWorkCard key="lastWork" stats={stats.lastWork} colors={workColors} animate={shouldAnimate} /> },
    ] as Slot[]).filter((slot) => slot.card)
    const cards = main.map((slot) => {
        if (slot.card) return slot.card
        const i = standIns.findIndex((standIn) => standIn.source !== slot.source)
        return i < 0 ? null : standIns.splice(i, 1)[0].card
    }).filter(Boolean)

    if (!isLoading && !cards.length) return null

    // One container for all the stats: two columns with a short line between them, then the third card across the full width.
    // Its full height is kept while the records load, so the tiles below don't jump
    const [top, wide] = [cards.slice(0, 2), cards[2]]
    const divider = theme.colors.border.default
    return (
        <View style={[tw`mt-5 rounded-2xl overflow-hidden shadow-lg`, {
            height: isLoading || wide ? ROW_HEIGHT + WIDE_HEIGHT : ROW_HEIGHT,
            backgroundColor: colorScheme === 'dark' ? theme.colors.surface.neutral : 'white',
            elevation: colorScheme === 'light' ? 18 : 0,
            shadowColor: theme.colors.surface.card
        }]}>
            <View style={[tw`flex-row items-stretch`, { height: ROW_HEIGHT }]}>
                {top.map((card, i) => (
                    <React.Fragment key={i}>
                        {i > 0 && <View style={[tw`w-px h-10 self-center`, { backgroundColor: divider }]} />}
                        {card}
                    </React.Fragment>
                ))}
            </View>
            {wide &&
                <WideContext.Provider value>
                    <View style={[tw`flex-row`, { height: WIDE_HEIGHT }]}>{wide}</View>
                </WideContext.Provider>}
        </View>
    )
}

export default memo(DriveStatsRow)
