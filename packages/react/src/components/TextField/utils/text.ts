export interface ChangeText {
  event: React.ChangeEvent<HTMLInputElement>;
  setValue: (next: string) => void;
  isAllowSpaces?: boolean;
}

export const handleChangeText = ({
  event,
  setValue,
  isAllowSpaces = true,
}: ChangeText): string => {
  const regex = isAllowSpaces ? /[^a-zA-Z ]/g : /[^a-zA-Z]/g;

  const text = event.target.value.replace(regex, "");

  setValue(text);

  return text;
};
