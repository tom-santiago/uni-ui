# uni-ui-react

Material 3 components for **React** (React.js, Next.js, Vite, etc.). Part of the [uni-ui](https://github.com/tom-santiago/uni-ui) monorepo.

- Zero required third-party dependencies beyond React
- Theming via `ThemeProvider` + Material 3 color tokens exposed as CSS variables (`--md-sys-color-*`)
- CSS Modules — no global styles to configure

## Installation

```bash
npm install uni-ui-react
```

Peer dependencies: `react` and `react-dom` (^19).

## Usage

```tsx
import { ThemeProvider, Button, Card, TextField } from "uni-ui-react";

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

Button · ButtonGroup · Card · Accordion · CheckBox · Radio · Switch · TextField · Form · DatePicker · TimePicker · Dialogs · Header · SideMenu · Loading · Divider · Space · Text · View · ScrollHintIndicator · icons.

## License

MIT © Tom Santiago