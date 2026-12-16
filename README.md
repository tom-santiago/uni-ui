# uni-ui

A free, open-source Material 3 (M3) component library — for **React (web)** and **React Native**.

- 🎨 Material Design 3 tokens, theming and components, built from scratch
- 📦 Zero required third-party dependencies (React Native peer `react-native-svg` is optional, used only by some icons)
- 🌐 Web: React.js / Next.js (CSS Modules + M3 CSS variables)
- 📱 React Native: bare CLI projects (no Expo required — Expo still works)
- 📝 Everything is type-safe (strict TypeScript)

## Packages

| Package | Platform | Install |
| --- | --- | --- |
| [`uni-ui-react`](./packages/react) | Web (React.js, Next.js) | `npm install uni-ui-react` |
| [`uni-ui-react-native`](./packages/native) | React Native (bare CLI) | `npm install uni-ui-react-native` |
| [`uni-ui-core`](./packages/core) | Shared core (themes, tokens, types) | internal dependency of both packages |

## Components

Button · ButtonGroup · Card · Accordion · CheckBox · Radio · Switch · TextField · Form · DatePicker · TimePicker · Dialogs · Header · SideMenu · Loading · Divider · Space · Text · View · ScrollHintIndicator — plus a set of Material icons.

## Quick start (web)

```tsx
import { ThemeProvider, Button } from "uni-ui-react";

function App() {
  return (
    <ThemeProvider theme="light">
      <Button label="Hello uni-ui" onClick={() => console.log("clicked")} />
    </ThemeProvider>
  );
}
```

## Quick start (React Native)

```tsx
import { ThemeProvider, Button } from "uni-ui-react-native";

export default function App() {
  return (
    <ThemeProvider theme="light">
      <Button label="Hello uni-ui" onClick={() => console.log("clicked")} />
    </ThemeProvider>
  );
}
```

## Repository layout

```
packages/
  core/     # uni-ui-core — M3 theme, design tokens, shared types
  react/    # uni-ui-react — web components (CSS Modules)
  native/   # uni-ui-react-native — React Native components
playground/ # web sandbox (Vite) used during development
rn-test-app # bare RN app used to validate the Metro bundle
```

## Development

```bash
npm install
npm run build       # builds core + react
npm run dev         # web playground (Vite)
npm run typecheck   # type-checks the native package
npm run rn:bundle   # validates the RN bundle via Metro
```

## Roadmap

- Vue and Angular ports
- Flutter port
- Documentation site

## License

[MIT](./LICENSE) © Tom Santiago