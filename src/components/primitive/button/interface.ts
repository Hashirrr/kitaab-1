import { ButtonHTMLAttributes, ReactNode } from 'react';
import { ButtonVariant, Cursor } from '@/constants/enums';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  cursor?: Cursor;
  shadow?: boolean;
  children?: ReactNode;
  borderRadius?: boolean;
  variant?: ButtonVariant;
}