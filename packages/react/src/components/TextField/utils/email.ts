export interface ChangeEmail {
  event: React.ChangeEvent<HTMLInputElement>;
  setValue: (next: string) => void;
}

export const handleChangeEmail = ({ event, setValue }: ChangeEmail): string => {
  const value = event.target.value;

  setValue(value);
  return value;
};
