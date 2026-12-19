// react-native-date-picker logs a startup error on iOS, so iOS uses @react-native-community/datetimepicker instead.
// Android keeps the old one until the next app version: 1.0.0 installs don't contain the new native module.
module.exports = {
    dependencies: {
        'react-native-date-picker': { platforms: { ios: null } },
        '@react-native-community/datetimepicker': { platforms: { android: null } },
    },
}
