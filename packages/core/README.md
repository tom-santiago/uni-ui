# uni-ui-core

The shared core of [uni-ui](https://github.com/tom-santiago/uni-ui): the Material 3 theme, design tokens and shared TypeScript types used by both `uni-ui-react` (web) and `uni-ui-react-native`.

You normally do not install this package directly — it is an internal dependency of the platform packages.

## What it provides

- **Theme**: Material 3 color schemes (`light`, `dark` and custom schemes) and helpers to turn a scheme into CSS variables (`schemeToCssVars`)
- **Design tokens**: typography, shape, spacing and sizing tokens shared across platforms
- **Types**: shared prop types (`DimensionProps`, `PaddingSizeNamesTypes`, etc.)

## Usage (platform packages)

```ts
import {
  themes,
  defaultMaterialTheme,
  schemeToCssVars,
} from "uni-ui-core";
```

## License

MIT © Tom Santiago