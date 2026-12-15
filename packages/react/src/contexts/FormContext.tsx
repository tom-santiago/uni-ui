import { createContext, useContext } from "react";

export type FormValues = Record<string, FormDataEntryValue>;

interface FormContextProps {
  values: FormValues;
  setValues: (values: FormValues) => void;
  isValid: boolean;
  setFieldValidity: (name: string, isValid: boolean) => void;
}

export const FormContext = createContext<FormContextProps | null>(null);

export const useFormContext = () => useContext(FormContext);
