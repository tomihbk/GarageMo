import React from "react"
import { initialWindowMetrics, SafeAreaProvider, SafeAreaView, SafeAreaViewProps } from "react-native-safe-area-context"

// An iOS Modal opens outside the app's SafeAreaProvider: without its own, SafeAreaView can keep the insets it measured while sliding in
const ModalSafeArea = (props: SafeAreaViewProps) => (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <SafeAreaView {...props} />
    </SafeAreaProvider>
)

export default ModalSafeArea
