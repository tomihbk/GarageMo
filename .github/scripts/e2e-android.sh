#!/usr/bin/env bash
# Runs inside the booted emulator job: installs the test APK and runs every Maestro flow
set -euo pipefail

adb install -r android/app/build/outputs/apk/release/app-release.apk

# App animations stay on: with animator_duration_scale at 0 the app's UI tree comes back empty
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0

# A freshly booted CI emulator can show "Pixel Launcher isn't responding" over the app
adb shell settings put global hide_error_dialogs 1
adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS

# The app reaches the LubeLogger container through the runner's localhost
adb reverse tcp:8080 tcp:8080

mkdir -p e2e-results
"$HOME/.maestro/bin/maestro" test \
  -e APP_ID=com.example.garagemo \
  -e SERVER_URL=http://localhost:8080 \
  --format junit --output e2e-results/report.xml \
  --test-output-dir e2e-results \
  .maestro
