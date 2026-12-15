// ── Tema ──────────────────────────────────────────────────────
export { ThemeProvider, useTheme, useThemeOptional } from "./theme/ThemeProvider";
export type { ThemeProviderProps, ThemeValue } from "./theme/ThemeProvider";
export { resolveThemeColor, resolveThemeColorPair } from "./theme/themeColors";
export type { ThemeColorPair } from "./theme/themeColors";

// ── Reexport do core (tema + tokens + tipos) ──────────────────
export * from "uni-ui-core";

// ── Componentes ───────────────────────────────────────────────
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

// ── Contextos ─────────────────────────────────────────────────
// O `FormContext` já é definido em `contexts/FormContext.ts` e consumido
// pelo componente `Form` (que faz o provider). O gating de submit do web
// (type="submit") vira, em RN, consumo de `isValid` via `useFormContext()`.
export { FormContext, useFormContext } from "./contexts/FormContext";
export type {
  FormContextProps,
  FormFieldValue,
  FormFieldErrors,
  FormCrossValidator,
  FormValues,
} from "./contexts/FormContext";

// ── Ícones (SVG via react-native-svg, peer dep opcional) ──────
export * from "./icons";
// ── Componentes de seleção (CheckBox / Radio / Switch) ───────
export { CheckBox } from "./components/CheckBox";
export type { CheckBoxProps } from "./components/CheckBox";

export { Radio } from "./components/Radio";
export type { RadioProps, RadioAppearanceProps } from "./components/Radio";

export { Switch } from "./components/Switch";
export type { SwitchProps, SwitchAppearanceProps } from "./components/Switch";

// ── Formulário (TextField + Form) ─────────────────────────────
export { TextField } from "./components/TextField";
export type {
  TextFieldProps,
  TextFieldVariant,
  TextFieldType,
  TextFieldFeedback,
} from "./components/TextField";

export { Form } from "./components/Form";
export type { FormProps, FormRef } from "./components/Form";

// ── Navegação/seleção (Accordion / ButtonGroup) ──────────────
export { Accordion } from "./components/Accordion";
export type { AccordionProps, AccordionItem, AccordionVariant } from "./components/Accordion";

export { ButtonGroup } from "./components/ButtonGroup";
export type {
  ButtonGroupProps,
  ButtonGroupOption,
  ButtonGroupVariantNamesTypes,
} from "./components/ButtonGroup";

// ── Diálogos ───────────────────────────────────────────────────
export { Dialogs } from "./components/Dialogs";
export type {
  DialogsProps,
  DialogsVariant,
  DialogsSize,
  DialogsButtonConfig,
  DialogsButtons,
} from "./components/Dialogs";

// ── Pickers (DatePicker / TimePicker) ─────────────────────────
// Obs.: a casca de modal (surface card em `Modal` com scrim 32%) é
// duplicada entre os dois arquivos — cada picker a embute inline de
// propósito para não criar dependência cruzada entre componentes.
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

// ── Navegação (Header / SideMenu) e dica de rolagem ──────────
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
