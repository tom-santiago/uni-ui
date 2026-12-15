export interface ChangePasswaord {
  event: React.ChangeEvent<HTMLInputElement>;
  setValue: (next: string) => void;
}

export const handleChangePassword = ({
  event,
  setValue,
}: ChangePasswaord): string => {
  const value = event.target.value;

  setValue(value);
  return value;
};
