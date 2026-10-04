import { AppDispatch } from '@/store';
import { SubscribeFormValues } from './interface';
import { SnackbarVariant } from '@/constants/enums';
import { FormikErrors, FormikHelpers } from 'formik';
import { openSnackbar } from '@/store/slices/uiSlice';

export const getSubscribeTooltip = (values: SubscribeFormValues, errors: FormikErrors<SubscribeFormValues>): string => {
  if (errors.email) return errors.email;
  const trimmed = values.email?.trim() || '';
  if (!trimmed) {
    return 'Email is required';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return 'Invalid email';
  }
  const errorValues = Object.values(errors).filter(Boolean);
  if (errorValues.length > 0) return errorValues[0] as string;

  return '';
};

export const isFormDisabled = <T extends object>(values: T, errors: FormikErrors<T>, isValid: boolean): boolean => {
  const hasErrors = Object.values(errors).some(Boolean);
  const hasEmptyField = Object.values(values).some((val) => typeof val === 'string' ? !val.trim() : !val);
  return hasEmptyField || hasErrors || !isValid;
};

export const isSubscribeFormDisabled = (values: SubscribeFormValues, errors: FormikErrors<SubscribeFormValues>, isValid: boolean): boolean => {
  const trimmed = values.email?.trim() || '';
  if (!trimmed) return true;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) return true;
  const hasErrors = Object.values(errors).some(Boolean);
  return hasEmptyField(values) || hasErrors || !isValid;
};

const hasEmptyField = <T extends object>(values: T): boolean => Object.values(values).some((val) => typeof val === 'string' ? !val.trim() : !val);

export const handleSubscribeSubmit = async (
  values: SubscribeFormValues,
  helpers: FormikHelpers<SubscribeFormValues>,
  dispatch: AppDispatch,
  onSubmit?: (
    values: SubscribeFormValues,
    helpers: FormikHelpers<SubscribeFormValues>
  ) => void | Promise<void>
) => {
  if (onSubmit) {
    await onSubmit(values, helpers);
    return;
  }

  helpers.resetForm();
  dispatch(
    openSnackbar({ message: 'Subscribed successfully!', variant: SnackbarVariant.success })
  );
};
