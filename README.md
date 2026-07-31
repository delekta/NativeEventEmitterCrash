# Minimal repro: `@react-navigation/stack` InteractionManager namespace import

One shared `App.tsx` for:

- **iOS** — Metro + bare RN (`metroImportAll` warns / crash)
- **Web** — Vite + `react-native-web` (verify proposed IM fixes)

## Bug

Since `@react-navigation/stack@7.10.10`, `InteractionManager.tsx` does:

```ts
import * as ReactNative from 'react-native';
```

Under Metro with `experimentalImportSupport`, that becomes `metroImportAll`, which
reads every enumerable export on RN’s index (lazy getters):

- Deprecated-export warnings (`ProgressBarAndroid`, `SafeAreaView`, `Clipboard`, `PushNotificationIOS`, …)
- Possible fatal: `PushNotificationIOS` → `new NativeEventEmitter(null)` on iOS when the native module is missing — throw is **outside** the shim’s `try/catch`

Same shim exists in `react-native-drawer-layout`.

## Versions

| Piece | Version |
| --- | --- |
| React Native | 0.81.4 (bare, not Expo) |
| `@react-navigation/stack` | 7.10.10 (control: 7.10.9 OK) |
| iOS Simulator | iPhone 17 Pro Max / iOS 26.2 |

## Setup

```sh
npm install
cd ios && pod install && cd ..
```

---

## 1) iOS repro (Metro)

**Needs:** stack ≥ 7.10.10, `experimentalImportSupport` + Babel `disableImportExportTransform`  
(stock RN 0.81 Metro does **not** reproduce — uses `_interopRequireWildcard`)

```sh
npm run start:repro
# other terminal:
npx react-native run-ios --simulator "iPhone 17 Pro Max"
```

Expect deprecated warns (DevTools / `j` in Metro). Often a red box from
`NativeEventEmitter` on first Card animation.

**Control:** `@react-navigation/stack@7.10.9` → shim-driven warns/crash go away.

---

## 2) Web check (Vite) — why not a single-file `require`

Same `App.tsx`. Stack is **excluded** from Vite prebundling so IM edits are live
and mixed CJS/`require` is not rewritten
([#12673](https://github.com/react-navigation/react-navigation/issues/12673)).

```sh
pkill -f vite 2>/dev/null || true
npm run web:clean
```

Open the URL Vite prints. Push / go back must work.

### Where to edit

```
node_modules/@react-navigation/stack/lib/module/views/InteractionManager.js
```

(Not `src/` — bundlers load `lib/module`.) After each paste: `npm run web:clean`, hard-refresh.

### Confirmed results

| `InteractionManager.js` | Web (Vite) | Mobile (Metro) |
| --- | --- | --- |
| Stock `import * as ReactNative` | OK — IM object | Breaks with `metroImportAll` (this bug) |
| Single-file `require(...)` | **FAIL** — `require is not defined`, IM `undefined` | OK — IM object |
| Platform-split web file (no `require`) | OK | n/a (native file separate) |

**Observed with `require` on web:**

```
[IM module] loaded
[IM module] access failed require is not defined
[IM module] value undefined
```

**Observed with `require` on mobile:**

```
[IM module] loaded
[IM module] value ▶ Object
```

Navigation can still work on web when IM is `undefined` (`InteractionManager?.…`),
but a single-file `require` is not safe for Vite/ESM without CJS prebundling.

### Paste-ready variants

**A) Stock**

```js
"use strict";
/* eslint-disable no-restricted-imports */
console.log("[IM module] loaded");
import * as ReactNative from "react-native";
let InteractionManager;
try {
  InteractionManager = ReactNative.InteractionManager;
} catch (e) {
  console.log("[IM module] access failed", e && e.message ? e.message : e);
}
console.log("[IM module] value", InteractionManager);
export { InteractionManager };
```

**B) Single-file `require` (bad for web)**

```js
"use strict";
/* eslint-disable no-restricted-imports */
console.log("[IM module] loaded");
let InteractionManager;
try {
  InteractionManager = require("react-native").InteractionManager;
} catch (e) {
  console.log("[IM module] access failed", e && e.message ? e.message : e);
}
console.log("[IM module] value", InteractionManager);
export { InteractionManager };
```

**C) Web half of a platform split**

```js
"use strict";
console.log("[IM module] loaded (web)");
import { InteractionManager } from "react-native";
export { InteractionManager };
```

---

## Suggested upstream fix (7.x)

**Do not** ship only `require()` in one shared file. Use platform files:

**`InteractionManager.native.tsx`** — fixes Metro, `try/catch` for RN throw:

```ts
let InteractionManager;
try {
  InteractionManager = require('react-native').InteractionManager;
} catch (e) {
  // Newer RN may throw when accessing InteractionManager
}
export { InteractionManager };
```

**`InteractionManager.tsx`** — Vite-safe named import:

```ts
import { InteractionManager } from 'react-native';
export { InteractionManager };
```

Same for `react-native-drawer-layout` if the shim matches.

---

## Repo

https://github.com/delekta/NativeEventEmitterCrash
