# uni-ui

A free, open-source component library UI — for **React.js, Next.js** and **React Native**.
Inspired by Material 3 (M3)

- 🎨 Material Design 3 tokens, theming and components, built from scratch
- 📦 Zero required third-party dependencies (React Native peer `react-native-svg` is optional, used only by some icons)
- 🌐 Web: React.js / Next.js (CSS Modules + M3 CSS variables)
- 📱 React Native: CLI, Expo and bare projects
- 📝 Everything is type-safe (strict TypeScript)

## Packages

| Package                                    | Platform                          | Install                           |
| ------------------------------------------ | --------------------------------- | --------------------------------- |
| [`uni-ui-react`](./packages/react)         | Web (React.js, Next.js)           | `npm install uni-ui-react`        |
| [`uni-ui-react-native`](./packages/native) | React Native (CLI, Expo and bare) | `npm install uni-ui-react-native` |

## UI

https://penpot.app/

## Components

Button · ButtonIcon · ButtonGroup · Card · Accordion · CheckBox · Radio · Switch · TextField · Form · DatePicker · TimePicker · Dialogs · Header · SideMenu · Loading · Divider · Space · Text · View · ScrollHintIndicator — plus a set of Material icons.

## Custom Theme

Visit: https://material-foundation.github.io/material-theme-builder/

Step 1 - Select your theme color:
![Step 1](docs/images/theme/theme-step1.png)

Step 2 - Check if the themes match your color:
![Step 2](docs/images/theme/theme-step2.png)

Step 3 - Click to continue:
![Step 3](docs/images/theme/theme-step3.png)

Step 4 - Click to export:
![Step 4](docs/images/theme/theme-step4.png)

Step 5 - Click on file JSON: (material-theme.json)
![Step 5](docs/images/theme/theme-step5.png)

## Quick start (web)

React.js and Next.js, use the custom material-theme.json theme:

```tsx
import { ThemeProvider, Button } from "uni-ui-react";
import newTheme from "../../material-theme.json:";

function App() {
  return (
    <ThemeProvider theme={newTheme.schemes.light}>
      <App />
    </ThemeProvider>
  );
}
```

React.js and Next.js, use the default theme:

```tsx
import { ThemeProvider, Button } from "uni-ui-react";

function App() {
  return (
    <ThemeProvider theme="light">
      <App />
    </ThemeProvider>
  );
}
```

## Quick start (React Native)

React Native, use the custom material-theme.json theme:

```tsx
import { ThemeProvider, Button } from "uni-ui-react-native";
import newTheme from "../../material-theme.json:";

function App() {
  return (
    <ThemeProvider theme={newTheme.schemes.light}>
      <App />
    </ThemeProvider>
  );
}
```

React Native, use the default theme:

```tsx
import { ThemeProvider, Button } from "uni-ui-react-native";

export default function App() {
  return (
    <ThemeProvider theme="light">
      <App />
    </ThemeProvider>
  );
}
```

## Theme Toggle (web)

React.js and Next.js, use the custom material-theme.json theme:

```tsx
import { ThemeProvider, Button } from "uni-ui-react";
import newTheme from "../../material-theme.json:";

export default function App() {
  const { setTheme, themeName } = useTheme();
  return (
    <View>
      <Button label="light" onClick={() => setTheme({newTheme.schemes.light})} />
      <Button label="dark" onClick={() => setTheme({newTheme.schemes.dark})} />
    </View>
  );
}
```

React.js and Next.js, use the default theme:

```tsx
import { useTheme, View, Button } from "uni-ui-react";

export default function App() {
  const { setTheme, themeName } = useTheme();
  return (
    <View>
      <Button label="light" onClick={() => setTheme("light")} />
      <Button label="dark" onClick={() => setTheme("dark")} />
    </View>
  );
}
```

## Theme Toggle (React Native)

React Native, use the custom material-theme.json theme:

```tsx
import { useTheme } from "uni-ui-react-native";
import { useTheme, View, Button } from "uni-ui-react";

export default function App() {
  const { setTheme, themeName } = useTheme();
  return (
    <View>
      <Button label="light" onClick={() => setTheme({newTheme.schemes.light})} />
      <Button label="dark" onClick={() => setTheme({newTheme.schemes.dark})} />
    </View>
  );
}
```

React Native, use the default theme:

```tsx
import { useTheme, View, Button } from "uni-ui-react-native";

export default function App() {
  const { setTheme, themeName } = useTheme();
  return (
    <View>
      <Button label="light" onClick={() => setTheme("light")} />
      <Button label="dark" onClick={() => setTheme("dark")} />
    </View>
  );
}
```

## Repository layout

```
packages/
  core/     # uni-ui-core — M3 theme, design tokens, shared types
  react/    # uni-ui-react — web components (CSS Modules)
  native/   # uni-ui-react-native — React Native components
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
- Documentation site

## License

[MIT](./LICENSE) © Tom Santiago
