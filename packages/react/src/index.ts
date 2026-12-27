export { Button } from "./components/Button";
export type {
  ButtonProps,
  ButtonTypesNames,
  ButtonVariantNamesTypes,
} from "./components/Button";

export { ButtonIcon } from "./components/ButtonIcon";
export type { ButtonIconProps } from "./components/ButtonIcon";

export { View } from "./components/View";
export type { ViewProps, ViewDirection } from "./components/View";

export type { ViewPosition } from "uni-ui-core";
export type { AccentColorNamesTypes } from "uni-ui-core";

export { Header } from "./components/Header";
export type { HeaderProps, HeaderLink } from "./components/Header";

export { TextField } from "./components/TextField";
export type {
  TextFieldProps,
  TextFieldVariant,
  TextFieldSize,
  TextFieldType,
  TextFieldOption,
  TextFieldFeedback,
  DateFormat,
} from "./components/TextField";

export { ButtonGroup } from "./components/ButtonGroup";
export type {
  ButtonGroupProps,
  ButtonGroupOption,
  ButtonGroupVariantNamesTypes,
} from "./components/ButtonGroup";

export { Form } from "./components/Form";
export type { FormProps, FormRef } from "./components/Form";
export { useFormContext } from "./contexts/FormContext";
export type {
  FormValues,
  FormFieldValue,
  FormFieldErrors,
  FormCrossValidator,
  FormContextProps,
} from "./contexts/FormContext";

export { ScrollHintIndicator } from "./components/ScrollHintIndicator";
export type {
  ScrollHintProps,
  ScrollHintAppearance,
  ScrollHintPosition,
} from "./components/ScrollHintIndicator";

export { Card } from "./components/Card";
export type { CardProps, CardVariantNamesTypes } from "./components/Card";

export { Space } from "./components/Space";
export type {
  SpaceProps,
  SpaceValue,
  SpaceColor,
  SpaceSize,
} from "./components/Space";

export { Divider } from "./components/Divider";
export type {
  DividerProps,
  DividerOrientation,
  DividerWidth,
} from "./components/Divider";

export { Dialogs } from "./components/Dialogs";
export type {
  DialogsProps,
  DialogsVariant,
  DialogsSize,
  DialogsButtonConfig,
  DialogsButtons,
} from "./components/Dialogs";

export { DatePicker } from "./components/DatePicker";
export type {
  DatePickerProps,
  DatePickerAppearance,
  DatePickerVariant,
} from "./components/DatePicker";

export { TimePicker } from "./components/TimePicker";
export type {
  TimePickerProps,
  TimePickerAppearance,
  TimePickerVariant,
} from "./components/TimePicker";

// Icons — folder barrel; always in sync.
export * from "./components/icons";

export { CheckBox } from "./components/CheckBox";
export type { CheckBoxProps } from "./components/CheckBox";

export { Radio } from "./components/Radio";
export type { RadioProps, RadioAppearanceProps } from "./components/Radio";

export { Switch } from "./components/Switch";
export type { SwitchProps, SwitchAppearanceProps } from "./components/Switch";

export { SideMenu } from "./components/SideMenu";
export type {
  SideMenuProps,
  SideMenuItem,
  SideMenuAppearance,
  SideMenuSubmenuMode,
} from "./components/SideMenu";

export { Accordion } from "./components/Accordion";
export type {
  AccordionProps,
  AccordionItem,
  AccordionVariant,
} from "./components/Accordion";

export { Loading } from "./components/Loading";
export type {
  LoadingProps,
  LoadingType,
  LoadingSize,
  LoadingColor,
  LoadingOverlayConfig,
  LoadingSolidConfig,
} from "./components/Loading";

export { Text } from "./components/Text";
export type {
  TextProps,
  TextVariant,
  TextColor,
  TextAlign,
  TextAppearance,
} from "./components/Text";

// ── Theme system ─────────────────────────────────────────────
export { ThemeProvider, useTheme } from "./styles/ThemeProvider";
export type { ThemeProviderProps, ThemeValue } from "./styles/ThemeProvider";
export { themes, defaultMaterialTheme, schemeToCssVars } from "uni-ui-core";
export type {
  ThemeName,
  MaterialColorScheme,
  MaterialThemeJson,
} from "uni-ui-core";

// ── Design tokens (pure TS, web + RN) ─────────────────────────
// Mirror the CSS tokens from `src/styles/css/` in a multi-platform format.
export {
  PADDING_TOKENS,
  getPadding,
  SHAPE_RADII,
  SHAPE_FULL_RADIUS,
  ELEVATION_LEVELS,
  getElevationShadow,
  getNativeShadowStyle,
  MOTION_DURATIONS,
  MOTION_EASINGS,
  cubicBezierCss,
  TYPE_SCALE,
  getTypeStyle,
} from "uni-ui-core";
export type {
  PaddingToken,
  ShapeNamesTypes,
  ElevationLevel,
  NativeShadowStyle,
  MotionDurationName,
  CubicBezier,
  MotionEasingName,
  TypeStyle,
  TypeRole,
} from "uni-ui-core";

// Library stacking layers (single source of truth for z-index).
export {
  Z_HEADER_BAR,
  Z_DRAWER_OVERLAY,
  Z_DRAWER,
  Z_MODAL,
  Z_LOADING_OVERLAY,
  Z_SCROLL_HINT,
} from "./styles/zIndex";
