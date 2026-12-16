# uni-ui-react-native

Material 3 components for **React Native**. Part of the [uni-ui](https://github.com/tom-santiago/uni-ui) monorepo.

- Designed for **bare React Native CLI** projects (no Expo required — Expo projects work too)
- Ships TypeScript source directly (no build step)
- Zero required third-party dependencies; `react-native-svg` is an **optional** peer dependency used only by the icon set

## Installation

```bash
npm install uni-ui-react-native
```

Peers: `react`, `react-native`. Optional: `react-native-svg` (only if you use icons):

```bash
npm install react-native-svg
```

## Metro configuration

If your project does not resolve monorepo/node_modules sources by default, make sure Metro watches the project root (standard for bare RN CLI projects created with `npx @react-native-community/cli init`).

## Usage

```tsx
import { ThemeProvider, Button, Card, TextField } from "uni-ui-react-native";

function App() {
  return (
    <ThemeProvider theme="light">
      <Card title="Sign in" variant="tonal">
        <TextField label="Email" variant="outlined" />
        <Button label="Continue" onClick={() => {}} />
      </Card>
    </ThemeProvider>
  );
}
```

## Components

Button · ButtonGroup · Card · Accordion · CheckBox · Radio · Switch · TextField · Form · DatePicker · TimePicker · Dialogs · Header · SideMenu · Loading · Divider · Space · Text · View · ScrollHintIndicator · icons (require `react-native-svg`).

## License

MIT © Tom Santiago