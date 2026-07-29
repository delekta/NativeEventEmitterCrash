# Minimal repro: `@react-navigation/stack` InteractionManager namespace import

Since `@react-navigation/stack@7.10.10`, `InteractionManager.tsx` does
`import * as ReactNative from 'react-native'`.

Under Metro with `experimentalImportSupport`, that becomes `metroImportAll`, which
reads every enumerable export on RN’s index (lazy getters):

- Deprecated-export warnings (`ProgressBarAndroid`, `SafeAreaView`, `Clipboard`, `PushNotificationIOS`, …)
- Possible fatal: `PushNotificationIOS` → `new NativeEventEmitter(null)` on iOS when native module is missing — throw is **outside** the shim’s `try/catch`

`@react-navigation/native-stack` is unaffected. Same shim exists in `react-native-drawer-layout`.

## Versions

| Piece | Version |
| --- | --- |
| React Native | 0.81.4 (bare, not Expo) |
| `@react-navigation/stack` | 7.10.10 (control: 7.10.9 OK) |
| iOS Simulator | iPhone 17 Pro Max / iOS 26.2 |

## Minimal conditions

1. `@react-navigation/stack` ≥ 7.10.10
2. Metro `experimentalImportSupport: true` + Babel `disableImportExportTransform: true`  
   (stock RN 0.81 does **not** reproduce — uses `_interopRequireWildcard`)
3. A stack screen mounts (Card loads the shim)

This repo: `REPRO_METRO_IMPORT_ALL=1` (or `npm run start:repro`).

iOS project is included so you can `run-ios`. Android is omitted (not required for this bug).

## Setup

```sh
npm install
cd ios && pod install && cd ..
```

## Reproduce

```sh
npm run start:repro
# other terminal:
npx react-native run-ios --simulator "iPhone 17 Pro Max"
```

Expect deprecated warns in DevTools (`j` in Metro). Often also a red box from `NativeEventEmitter` via the shim on first Card animation.

### Control

```sh
npm install @react-navigation/stack@7.10.9
npm run start:repro
# relaunch app
```

Shim-driven warns/crash should go away.

## Suggested fix (7.x)

In `packages/stack/src/views/InteractionManager.tsx` and
`packages/react-native-drawer-layout/src/views/InteractionManager.tsx`:

```ts
try {
  InteractionManager = require('react-native').InteractionManager;
} catch (e) {
  // ...
}
```

Avoid `import * as ReactNative from 'react-native'`.
