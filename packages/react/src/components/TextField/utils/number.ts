export interface ChangeNumber {
  event: React.ChangeEvent<HTMLInputElement>;
  setValue: (next: string) => void;
}

export const handleChangeNumber = ({
  event,
  setValue,
}: ChangeNumber): string => {
  const number = event.target.value.replace(/\D/g, "");

  setValue(number);

  return number;
};
