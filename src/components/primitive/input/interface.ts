import { InputHTMLAttributes, ReactNode } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helper?: string;
  left?: ReactNode;
  right?: ReactNode;
  skeleton?: boolean;
  hideLabel?: boolean;
}