import dayjs, { Dayjs } from 'dayjs';
import { AppDispatch } from '@/store';
import { Dispatch, SetStateAction } from 'react';
import { SnackbarVariant } from '@/constants/enums';
import { FormikErrors, FormikHelpers } from 'formik';
import { openSnackbar } from '@/store/slices/uiSlice';
import { SignupRequest } from '@/hooks/auth/interface';
import { PLACEHOLDERS } from '@/constants/placeholders';
import { GenderOption, HandleEmailChangeProps, HandleNextStep1Props, HandleNextStep2Props, HandleOtpInputChangeProps, HandleOtpKeyDownProps, HandleOtpPasteProps, HandleOtpResendProps, HandleOtpVerifyProps, HandleSelectDobProps, HandleTwoFactorChoiceProps, SignupFormValues, SignupStep, ThemedDropdownOption, VerifyCurrentEmailProps } from './interface';

export const GENDER_OPTIONS: GenderOption[] = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Prefer not to say', value: 'prefer_not_to_say' }
];

export const MONTH_OPTIONS: ThemedDropdownOption[] = [
  { label: 'Jan', value: 0 },
  { label: 'Feb', value: 1 },
  { label: 'Mar', value: 2 },
  { label: 'Apr', value: 3 },
  { label: 'May', value: 4 },
  { label: 'Jun', value: 5 },
  { label: 'Jul', value: 6 },
  { label: 'Aug', value: 7 },
  { label: 'Sep', value: 8 },
  { label: 'Oct', value: 9 },
  { label: 'Nov', value: 10 },
  { label: 'Dec', value: 11 }
];

export const generateYearOptions = (startYear = 1930): ThemedDropdownOption[] => {
  const currentYear = dayjs().year();
  const list: ThemedDropdownOption[] = [];
  for (let y = currentYear; y >= startYear; y--) {
    list.push({ label: String(y), value: y });
  }
  return list;
};

export const formatDisplayDate = (value?: string): string => {
  if (!value) return '';
  const d = dayjs(value);
  return d.isValid() ? d.format('MMM D, YYYY') : '';
};

export const isFutureDate = (date: Date): boolean => {
  return dayjs(date).isAfter(dayjs(), 'day');
};

export const handleSelectDob = ({ date, onChange, setIsOpen }: HandleSelectDobProps) => {
  if (isFutureDate(date)) return;
  onChange(dayjs(date).format('YYYY-MM-DD'));
  setIsOpen(false);
};

export const handleMonthChange = (monthIndex: number, setCurrentMonth: Dispatch<SetStateAction<Dayjs>>) => {
  setCurrentMonth((prev) => prev.month(monthIndex));
};

export const handleYearChange = (year: number, setCurrentMonth: Dispatch<SetStateAction<Dayjs>>) => {
  setCurrentMonth((prev) => prev.year(year));
};

export const generateRecoveryKey = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const segments = 13;
  const segmentLength = 4;
  const totalLength = segments * segmentLength;

  const randomBytes = new Uint8Array(totalLength);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(randomBytes);
  } else {
    for (let i = 0; i < totalLength; i++) {
      randomBytes[i] = Math.floor(Math.random() * 256);
    }
  }

  const parts: string[] = [];
  for (let s = 0; s < segments; s++) {
    let segment = '';
    for (let i = 0; i < segmentLength; i++) {
      segment += chars[randomBytes[s * segmentLength + i] % chars.length];
    }
    parts.push(segment);
  }

  return parts.join('-');
};

export const isStep1Valid = (values: SignupFormValues, errors: FormikErrors<SignupFormValues>, isEmailTaken?: boolean, isEmailAvailable?: boolean): boolean => {
  if (!values.full_name?.trim() || !values.email?.trim()) return false;
  if (errors.full_name || errors.email || isEmailTaken) return false;
  if (!isEmailAvailable) return false;
  return true;
};

export const isStep2Valid = (values: SignupFormValues, errors: FormikErrors<SignupFormValues>): boolean => {
  if (!values.password || !values.confirm_password) return false;
  if (values.password.length < 8) return false;
  if (values.password !== values.confirm_password) return false;
  if (errors.password || errors.confirm_password) return false;
  return true;
};

export const isStep3Valid = (values: SignupFormValues, errors: FormikErrors<SignupFormValues>): boolean => {
  if (!values.gender || !values.dob) return false;
  if (errors.gender || errors.dob) return false;
  return true;
};

export const getStepTooltip = (step: number, errors: FormikErrors<SignupFormValues>, isEmailTaken?: boolean, isEmailAvailable?: boolean): string => {
  if (step === 1) {
    if (errors.full_name) return errors.full_name;
    if (isEmailTaken) return 'Email already exists';
    if (errors.email) return errors.email;
    if (!isEmailAvailable) return 'Email verification required';
  }
  if (step === 2) {
    if (errors.password) return errors.password;
    if (errors.confirm_password) return errors.confirm_password;
  }
  if (step === 3) {
    if (errors.gender) return errors.gender;
    if (errors.dob) return errors.dob;
  }
  return '';
};

export const handleNextFromStep1 = ({ isValid, setStep, setFieldTouched, isUnverifiedExistingUser, onProceedToOtp }: HandleNextStep1Props) => {
  setFieldTouched('full_name', true, true);
  setFieldTouched('email', true, true);
  if (isValid) if (isUnverifiedExistingUser && onProceedToOtp) onProceedToOtp(); else setStep(2);
};

export const handleNextFromStep2 = ({ isValid, setStep, setFieldTouched }: HandleNextStep2Props) => {
  setFieldTouched('password', true, true);
  setFieldTouched('confirm_password', true, true);
  if (isValid) setStep(3);
};

export const handleStepBack = (setStep: (step: SignupStep) => void, prevStep: SignupStep) => setStep(prevStep);

export const handleEmailChangeHelper = ({ e, handleChange, existingEmail, availableEmail, setExistingEmail, setAvailableEmail }: HandleEmailChangeProps) => {
  handleChange(e);
  const val = e.target.value.trim().toLowerCase();
  if (existingEmail && val !== existingEmail.toLowerCase()) setExistingEmail(null);
  if (availableEmail && val !== availableEmail.toLowerCase()) setAvailableEmail(null);
};

export const verifyCurrentEmailHelper = async ({ emailToVerify, currentEmail, verifyEmailMutation, setIsVerifyingEmail, setExistingEmail, setAvailableEmail, setFieldError, setFieldTouched, errorsEmail, onUnverifiedEmail, onVerifiedSuccess }: VerifyCurrentEmailProps) => {
  const email = (emailToVerify ?? currentEmail).trim();
  if (!email) {
    setAvailableEmail(null);
    return;
  }

  const isEmailFormatValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!isEmailFormatValid) {
    setAvailableEmail(null);
    return;
  }

  setIsVerifyingEmail(true);
  try {
    const res = await verifyEmailMutation(email.toLowerCase());
    if (res?.verified === true) {
      setExistingEmail(email.toLowerCase());
      setAvailableEmail(null);
      setFieldError('email', 'Email already exists');
      setFieldTouched('email', true, false);
    } else if (res?.verified === null) {
      setExistingEmail(null);
      setAvailableEmail(email.toLowerCase());
      if (errorsEmail === 'Email already exists') setFieldError('email', undefined);
      onVerifiedSuccess?.(null);
    } else if (res?.verified === false) {
      setExistingEmail(null);
      setAvailableEmail(email.toLowerCase());
      if (errorsEmail === 'Email already exists') setFieldError('email', undefined);
      onUnverifiedEmail?.();
      onVerifiedSuccess?.(false);
    } else {
      setExistingEmail(null);
      setAvailableEmail(null);
    }
  } catch {
  } finally {
    setIsVerifyingEmail(false);
  }
};

export const onSignupSubmit = async (values: SignupFormValues, signupMutation: (data: SignupRequest) => Promise<void>, dispatch: AppDispatch, onSuccess?: (recoveryKey: string) => void) => {
  try {
    const anonymousId = typeof window !== 'undefined' ? localStorage.getItem('anonymous_id') || '62854e4b7a0475e2' : '62854e4b7a0475e2';
    const recoveryKey = generateRecoveryKey();

    await signupMutation({
      gender: values.gender,
      password: values.password,
      recovery_key: recoveryKey,
      anonymous_id: anonymousId,
      email: values.email.trim(),
      full_name: values.full_name.trim(),
      dob: dayjs(values.dob).toISOString(),
    });

    onSuccess?.(recoveryKey);
  } catch (err: unknown) {
    const errorResponse = err as { response?: { data?: { message?: string | string[] } } };
    const apiError = errorResponse?.response?.data?.message;
    const message = Array.isArray(apiError) ? apiError[0] : (apiError || 'Registration failed. Please check your details.');
    dispatch(openSnackbar({
      message,
      variant: SnackbarVariant.error
    }));
  }
};

export const formatRecoveryFileName = (name?: string): string => {
  const sanitized = (name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  return sanitized ? `${sanitized}_recovery_key.txt` : 'recovery_key.txt';
};

export const handleFormSubmit = async (values: SignupFormValues, helpers: FormikHelpers<SignupFormValues>, signupMutation: (data: SignupRequest) => Promise<void>, dispatch: AppDispatch, onSubmit?: (values: SignupFormValues, helpers: FormikHelpers<SignupFormValues>) => void, onSuccess?: (recoveryKey: string) => void) => {
  if (onSubmit) {
    onSubmit(values, helpers);
    return;
  }
  await onSignupSubmit(values, signupMutation, dispatch, onSuccess);
};

export const OTP_LENGTH = 4;
export const RESEND_COOLDOWN_SECONDS = 60;

export const handleOtpInputChange = ({ index, e, digits, setDigits, setErrorMessage, inputRefs, onVerify, isVerifying, otpLength = OTP_LENGTH }: HandleOtpInputChangeProps) => {
  const rawVal = e.target.value;
  const numericChar = rawVal.replace(/\D/g, '').slice(-1);

  setErrorMessage(null);

  const newDigits = [...digits];
  newDigits[index] = numericChar;
  setDigits(newDigits);

  if (numericChar && index < otpLength - 1) {
    inputRefs.current[index + 1]?.focus();
  }

  const isFull = newDigits.every((d) => d !== '') && newDigits.join('').length === otpLength;
  if (isFull && !isVerifying && onVerify) {
    onVerify(newDigits.join(''));
  }
};

export const handleOtpKeyDown = ({ index, e, digits, setDigits, inputRefs, isComplete, isVerifying, onVerify, otpLength = OTP_LENGTH }: HandleOtpKeyDownProps) => {
  if (e.key === 'Backspace') {
    e.preventDefault();
    const newDigits = [...digits];
    if (digits[index]) {
      newDigits[index] = '';
      setDigits(newDigits);
    } else if (index > 0) {
      newDigits[index - 1] = '';
      setDigits(newDigits);
      inputRefs.current[index - 1]?.focus();
    }
  } else if (e.key === 'ArrowLeft' && index > 0) {
    e.preventDefault();
    inputRefs.current[index - 1]?.focus();
  } else if (e.key === 'ArrowRight' && index < otpLength - 1) {
    e.preventDefault();
    inputRefs.current[index + 1]?.focus();
  } else if (e.key === 'Enter' && isComplete && !isVerifying) {
    e.preventDefault();
    onVerify(digits.join(''));
  }
};

export const handleOtpPaste = ({ e, setDigits, setErrorMessage, inputRefs, onVerify, otpLength = OTP_LENGTH }: HandleOtpPasteProps) => {
  e.preventDefault();
  const pastedText = e.clipboardData.getData('text');
  const numericChars = pastedText.replace(/\D/g, '').slice(0, otpLength);
  if (!numericChars) return;

  setErrorMessage(null);
  const newDigits = Array(otpLength).fill('');
  for (let i = 0; i < numericChars.length; i++) {
    newDigits[i] = numericChars[i];
  }
  setDigits(newDigits);

  const nextIndex = Math.min(numericChars.length, otpLength - 1);
  inputRefs.current[nextIndex]?.focus();

  if (numericChars.length === otpLength) onVerify(numericChars);
};

export const handleOtpResend = async ({ email, timer, isResending, resendOtpMutation, setErrorMessage, setTimer, dispatch, cooldownSeconds = RESEND_COOLDOWN_SECONDS }: HandleOtpResendProps) => {
  if (timer > 0 || isResending) return;

  try {
    await resendOtpMutation({ email });
    setErrorMessage(null);
    setTimer(cooldownSeconds);
    dispatch(openSnackbar({ message: 'Verification code resent successfully', variant: SnackbarVariant.success }));
  } catch (err: unknown) {
    const errorResponse = err as { response?: { data?: { message?: string | string[] } } };
    const apiError = errorResponse?.response?.data?.message;
    const message = Array.isArray(apiError) ? apiError[0] : (apiError || 'Failed to resend code');
    dispatch(openSnackbar({ message, variant: SnackbarVariant.error }));
  }
};

export const handleOtpVerify = async ({ codeToVerify, otpValue, email, isVerifying, verifyOtpMutation, dispatch, startTransition, router, onSuccess, setErrorMessage, onError, inputRefs, otpLength = OTP_LENGTH }: HandleOtpVerifyProps) => {
  const code = codeToVerify ?? otpValue;
  if (code.length !== otpLength || isVerifying) return;

  try {
    await verifyOtpMutation({ email, otp: code });

    dispatch(openSnackbar({ message: 'Account verified successfully!', variant: SnackbarVariant.success }));

    startTransition(() => { if (onSuccess) onSuccess(); else router.push(PLACEHOLDERS.SIDEBAR_LI_HREF_DASHBOARD); });
  } catch (err: unknown) {
    onError?.();
    setErrorMessage?.(null);
    inputRefs.current[0]?.focus();
  }
};

export const handleTwoFactorChoice = async ({ choice, dispatch, router, startTransition, updateTwoFactorMutation, onYes, onDontAskAgain, onSuccess }: HandleTwoFactorChoiceProps) => {
  if (choice === 'yes') {
    try {
      if (updateTwoFactorMutation) await updateTwoFactorMutation({ two_factor_enabled: true });
      dispatch(openSnackbar({ message: 'Two-Factor Authentication enabled successfully', variant: SnackbarVariant.success }));
      startTransition(() => {
        onYes?.();
        onSuccess?.();
        router.push(PLACEHOLDERS.SIDEBAR_LI_HREF_DASHBOARD);
      });
    } catch (err: unknown) {
      const errorResponse = err as { response?: { data?: { message?: string | string[] } } };
      const apiError = errorResponse?.response?.data?.message;
      const message = Array.isArray(apiError) ? apiError[0] : (apiError || 'Failed to enable Two-Factor Authentication');
      dispatch(openSnackbar({ message, variant: SnackbarVariant.error }));
    }
    return;
  }

  dispatch(openSnackbar({ message: "Preference saved. We won't ask again.", variant: SnackbarVariant.info }));
  startTransition(() => {
    onDontAskAgain?.();
    onSuccess?.();
    router.push(PLACEHOLDERS.SIDEBAR_LI_HREF_DASHBOARD);
  });
  return;
};

export {
  handleOtpPaste as handlePaste,
  handleOtpResend as handleResend,
  handleOtpVerify as handleVerify,
  handleOtpKeyDown as handleKeyDown,
  handleOtpInputChange as handleInputChange
};
