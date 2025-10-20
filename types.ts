
export enum EnglishLevel {
  MODERATE = 'Moderate',
  LOW = 'Low',
}

export interface FormData {
  name: string;
  email: string;
  location: string;
  contactNumber: string;
  whatsappNumber: string;
  occupation: string;
  englishLevel: EnglishLevel | '';
}

export type FormErrors = {
  [K in keyof FormData]?: string;
};
