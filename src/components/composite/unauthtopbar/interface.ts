import { ReactNode } from 'react';
import { FormikHelpers } from 'formik';
import { SubscribeFormValues } from '@/form/subscribe/interface';

export interface UnauthTopbarProps {
  logoHref?: string;
  className?: string;
  logoWidth?: number;
  children?: ReactNode;
  onLogoClick?: () => void;
  showThemeToggle?: boolean;
  onSubscribe?: (
    values: SubscribeFormValues,
    helpers: FormikHelpers<SubscribeFormValues>
  ) => void | Promise<void>;
}