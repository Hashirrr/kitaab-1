import { AppDispatch } from '@/store';
import { FormikErrors, FormikHelpers } from 'formik';
import { ChangeEvent, ClipboardEvent, KeyboardEvent, RefObject } from 'react';

export interface SignupFormValues {
  dob: string;
  email: string;
  gender: string;
  password: string;
  full_name: string;
  confirm_password: string;
}

export type SignupStep = 1 | 2 | 3;

export interface GenderOption {
  label: string;
  value: string;
}

export interface SignupFormProps {
  onSuccess?: () => void;
  onSwitchToLogin?: () => void;
  onAccountCreated?: (recoveryKey: string) => void;
  onOtpFlowStateChange?: (isInOtpFlow: boolean) => void;
  onSubmit?: (values: SignupFormValues, helpers: FormikHelpers<SignupFormValues>) => void;
}

export interface UseSignupFormProps extends SignupFormProps {
  validate?: (values: SignupFormValues) => FormikErrors<SignupFormValues>;
}

export interface HandleNextStep1Props {
  isValid: boolean;
  onProceedToOtp?: () => void;
  isUnverifiedExistingUser?: boolean;
  setStep: (step: SignupStep) => void;
  setFieldTouched: (field: string, isTouched?: boolean, shouldValidate?: boolean) => void;
}

export interface HandleNextStep2Props {
  isValid: boolean;
  setStep: (step: SignupStep) => void;
  setFieldTouched: (field: string, isTouched?: boolean, shouldValidate?: boolean) => void;
}

export interface DobCalendarPickerProps {
  name?: string;
  value?: string;
  helper?: string;
  required?: boolean;
  onBlur?: () => void;
  onChange: (value: string) => void;
}

export interface ThemedDropdownOption {
  label: string;
  value: number;
}

export interface ThemedDropdownProps {
  value: number;
  options: ThemedDropdownOption[];
  onChange: (value: number) => void;
}

export interface HandleSelectDobProps {
  date: Date;
  onBlur?: () => void;
  onChange: (value: string) => void;
  setIsOpen: (open: boolean) => void;
}

export interface OtpVerificationProps {
  email: string;
  onSuccess?: () => void;
  onBack?: () => void;
  onSwitchToLogin?: () => void;
}

export interface HandleOtpInputChangeProps {
  index: number;
  digits: string[];
  otpLength?: number;
  isVerifying?: boolean;
  e: ChangeEvent<HTMLInputElement>;
  onVerify?: (code: string) => void;
  setDigits: (digits: string[]) => void;
  setErrorMessage: (message: string | null) => void;
  inputRefs: RefObject<(HTMLInputElement | null)[]>;
}

export interface HandleOtpKeyDownProps {
  index: number;
  digits: string[];
  otpLength?: number;
  isComplete: boolean;
  isVerifying: boolean;
  onVerify: (code: string) => void;
  e: KeyboardEvent<HTMLInputElement>;
  setDigits: (digits: string[]) => void;
  inputRefs: RefObject<(HTMLInputElement | null)[]>;
}

export interface HandleOtpPasteProps {
  otpLength?: number;
  onVerify: (code: string) => void;
  e: ClipboardEvent<HTMLInputElement>;
  setDigits: (digits: string[]) => void;
  setErrorMessage: (message: string | null) => void;
  inputRefs: RefObject<(HTMLInputElement | null)[]>;
}

export interface HandleOtpResendProps {
  email: string;
  timer: number;
  isResending: boolean;
  dispatch: AppDispatch;
  cooldownSeconds?: number;
  setTimer: (timer: number) => void;
  setErrorMessage: (message: string | null) => void;
  resendOtpMutation: (data: { email: string }) => Promise<unknown>;
}

export interface HandleOtpVerifyProps {
  email: string;
  otpValue: string;
  otpLength?: number;
  isVerifying: boolean;
  onError?: () => void;
  dispatch: AppDispatch;
  codeToVerify?: string;
  onSuccess?: () => void;
  router: { push: (url: string) => void };
  startTransition: (callback: () => void) => void;
  setErrorMessage?: (message: string | null) => void;
  inputRefs: RefObject<(HTMLInputElement | null)[]>;
  verifyOtpMutation: (data: { email: string; otp: string }) => Promise<unknown>;
}

export interface VerifyCurrentEmailProps {
  currentEmail: string;
  errorsEmail?: string;
  emailToVerify?: string;
  onUnverifiedEmail?: () => void;
  setExistingEmail: (email: string | null) => void;
  setAvailableEmail: (email: string | null) => void;
  setIsVerifyingEmail: (isVerifying: boolean) => void;
  onVerifiedSuccess?: (status: boolean | null) => void;
  setFieldError: (field: string, message?: string) => void;
  verifyEmailMutation: (email: string) => Promise<{ verified: boolean | null }>;
  setFieldTouched: (field: string, isTouched?: boolean, shouldValidate?: boolean) => void;
}

export interface HandleEmailChangeProps {
  existingEmail: string | null;
  availableEmail: string | null;
  e: ChangeEvent<HTMLInputElement>;
  setExistingEmail: (email: string | null) => void;
  setAvailableEmail: (email: string | null) => void;
  handleChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

export interface SendingOtpScreenProps {
  email: string;
  message?: string;
  onComplete: () => void;
}

export interface TwoFactorScreenProps {
  email?: string;
  onNo?: () => void;
  onYes?: () => void;
  onSuccess?: () => void;
  onDontAskAgain?: () => void;
}

export interface HandleTwoFactorChoiceProps {
  onNo?: () => void;
  onYes?: () => void;
  dispatch: AppDispatch;
  onSuccess?: () => void;
  onDontAskAgain?: () => void;
  dontAskAgainChecked?: boolean;
  router: { push: (url: string) => void };
  choice: 'yes' | 'no' | 'dont_ask_again';
  startTransition: (callback: () => void) => void;
  updateTwoFactorMutation?: (data: { two_factor_enabled: boolean }) => Promise<unknown>;
}