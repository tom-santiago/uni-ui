// -- Theme ------------------------------------------------------
export { ThemeProvider, useTheme, useThemeOptional } from "./theme/ThemeProvider";
export type { ThemeProviderProps, ThemeValue } from "./theme/ThemeProvider";
export { resolveThemeColor, resolveThemeColorPair } from "./theme/themeColors";
export type { ThemeColorPair } from "./theme/themeColors";

// -- Core re-export (theme + tokens + types) ------------------
export * from "uni-ui-core";

// -- Components -----------------------------------------------
export { View } from "./components/View";
export type { ViewProps, ViewDirection } from "./components/View";

export { Text } from "./components/Text";
export type {
  TextProps,
  TextVariant,
  TextColor,
  TextAlign,
  TextAppearance,
} from "./components/Text";

export { Space } from "./components/Space";
export type { SpaceProps, SpaceSize, SpaceValue, SpaceColor } from "./components/Space";

export { Divider } from "./components/Divider";
export type {
  DividerProps,
  DividerOrientation,
  DividerWidth,
} from "./components/Divider";

export { Button } from "./components/Button";
export type { ButtonProps, ButtonVariantNamesTypes } from "./components/Button";

export { ButtonIcon } from "./components/ButtonIcon";
export type { ButtonIconProps } from "./components/ButtonIcon";

export { Card } from "./components/Card";
export type { CardProps, CardVariantNamesTypes } from "./components/Card";

export { Loading } from "./components/Loading";
export type {
  LoadingProps,
  LoadingType,
  LoadingSize,
  LoadingColor,
  LoadingOverlayConfig,
  LoadingSolidConfig,
} from "./components/Loading";

// -- Contexts -------------------------------------------------
// `FormContext` is defined in `contexts/FormContext.ts` and consumed by
// the `Form` component (which provides it). The web's submit gating
// (type="submit") becomes consuming `isValid` via `useFormContext()` in RN.
export { FormContext, useFormContext } from "./contexts/FormContext";
export type {
  FormContextProps,
  FormFieldValue,
  FormFieldErrors,
  FormCrossValidator,
  FormValues,
} from "./contexts/FormContext";

// -- Icons (SVG via react-native-svg, optional peer dep) ------
export * from "./icons";
// -- Selection components (CheckBox / Radio / Switch) --------
export { CheckBox } from "./components/CheckBox";
export type { CheckBoxProps } from "./components/CheckBox";

export { Radio } from "./components/Radio";
export type { RadioProps, RadioAppearanceProps } from "./components/Radio";

export { Switch } from "./components/Switch";
export type { SwitchProps, SwitchAppearanceProps } from "./components/Switch";

// -- Form (TextField + Form) ----------------------------------
export { TextField } from "./components/TextField";
export type {
  TextFieldProps,
  TextFieldVariant,
  TextFieldType,
  TextFieldFeedback,
} from "./components/TextField";

export { Form } from "./components/Form";
export type { FormProps, FormRef } from "./components/Form";

// -- Navigation/selection (Accordion / ButtonGroup) -----------
export { Accordion } from "./components/Accordion";
export type { AccordionProps, AccordionItem, AccordionVariant } from "./components/Accordion";

export { ButtonGroup } from "./components/ButtonGroup";
export type {
  ButtonGroupProps,
  ButtonGroupOption,
  ButtonGroupVariantNamesTypes,
} from "./components/ButtonGroup";

// -- Dialogs ---------------------------------------------------
export { Dialogs } from "./components/Dialogs";
export type {
  DialogsProps,
  DialogsVariant,
  DialogsSize,
  DialogsButtonConfig,
  DialogsButtons,
} from "./components/Dialogs";

// -- Pickers (DatePicker / TimePicker) -------------------------
// Note: the modal shell (surface card in a `Modal` with 32% scrim) is
// duplicated between the two files — each picker embeds it inline on
// purpose to avoid a cross dependency between components.
export { DatePicker } from "./components/DatePicker";
export type {
  DatePickerProps,
  DatePickerVariant,
  DatePickerAppearance,
} from "./components/DatePicker";

export { TimePicker } from "./components/TimePicker";
export type {
  TimePickerProps,
  TimePickerVariant,
  TimePickerAppearance,
} from "./components/TimePicker";

// -- Navigation (Header / SideMenu) and scroll hint -----------
export { Header } from "./components/Header";
export type { HeaderProps, HeaderLink } from "./components/Header";

export { SideMenu } from "./components/SideMenu";
export type {
  SideMenuProps,
  SideMenuItem,
  SideMenuAppearance,
} from "./components/SideMenu";

export { ScrollHintIndicator } from "./components/ScrollHintIndicator";
export type {
  ScrollHintProps,
  ScrollHintPosition,
  ScrollHintAppearance,
} from "./components/ScrollHintIndicator";
