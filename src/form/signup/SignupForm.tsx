'use client';

import clsx from 'clsx';
import { FormikErrors } from 'formik';
import styles from './signup.module.css';
import useSignupForm from './useSignupForm';
import { useState, useEffect } from 'react';
import AccountCreated from './AccountCreated';
import { useAppDispatch } from '@/store/hooks';
import OtpVerification from './OtpVerification';
import TwoFactorScreen from './TwoFactorScreen';
import SendingOtpScreen from './SendingOtpScreen';
import DobCalendarPicker from './DobCalendarPicker';
import Input from '@/components/primitive/input/Input';
import Loader from '@/components/primitive/loader/Loader';
import Tooltip from '@/components/primitive/tooltip/Tooltip';
import { useSignup, useVerifyEmail } from '@/hooks/auth/hook';
import Dropdown from '@/components/primitive/dropdown/Dropdown';
import { SignupFormProps, SignupFormValues, SignupStep } from './interface';
import { FaEnvelope, FaLock, FaUser, FaEye, FaEyeSlash, FaVenusMars } from 'react-icons/fa6';
import { GENDER_OPTIONS, handleEmailChangeHelper, handleFormSubmit, handleNextFromStep1, handleNextFromStep2, handleStepBack, isStep1Valid, isStep2Valid, isStep3Valid, getStepTooltip, verifyCurrentEmailHelper } from './utils';

export default function SignupForm({ onSubmit, onSuccess, onAccountCreated, onOtpFlowStateChange }: SignupFormProps) {
  const dispatch = useAppDispatch();
  const { mutateAsync: signupMutation, isPending: isSignupPending } = useSignup();
  const { mutateAsync: verifyEmailMutation } = useVerifyEmail();

  const [step, setStep] = useState<SignupStep>(1);
  const [showPassword, setShowPassword] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [showTwoFactorScreen, setShowTwoFactorScreen] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [existingEmail, setExistingEmail] = useState<string | null>(null);
  const [availableEmail, setAvailableEmail] = useState<string | null>(null);
  const [isUnverifiedExistingUser, setIsUnverifiedExistingUser] = useState(false);
  const [createdRecoveryKey, setCreatedRecoveryKey] = useState<string | null>(null);

  const isInOtpFlow = Boolean(isSendingOtp || showOtpScreen || showTwoFactorScreen || createdRecoveryKey);

  useEffect(() => {
    onOtpFlowStateChange?.(isInOtpFlow);
  }, [isInOtpFlow, onOtpFlowStateChange]);

  const handleCreated = (recoveryKey: string) => {
    setCreatedRecoveryKey(recoveryKey);
    onAccountCreated?.(recoveryKey);
  };

  const formik = useSignupForm({
    onSubmit: (values, helpers) =>
      handleFormSubmit(values, helpers, signupMutation, dispatch, onSubmit, handleCreated),
    validate: (values) => {
      const errors: FormikErrors<SignupFormValues> = {};
      if (existingEmail && values.email.trim().toLowerCase() === existingEmail.toLowerCase()) errors.email = 'Email already exists';
      return errors;
    }
  });

  const isEmailTaken = !!(existingEmail && formik.values.email.trim().toLowerCase() === existingEmail.toLowerCase());
  const isEmailAvailable = !!(availableEmail && formik.values.email.trim().toLowerCase() === availableEmail.toLowerCase());
  const emailError = isEmailTaken ? 'Email already exists' : formik.errors.email;

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsUnverifiedExistingUser(false);
    handleEmailChangeHelper({ e, handleChange: formik.handleChange, existingEmail, availableEmail, setExistingEmail, setAvailableEmail });
  };

  const verifyCurrentEmail = async (emailToVerify?: string) =>
    verifyCurrentEmailHelper({
      emailToVerify,
      setExistingEmail,
      setAvailableEmail,
      verifyEmailMutation,
      setIsVerifyingEmail,
      errorsEmail: formik.errors.email,
      currentEmail: formik.values.email,
      setFieldError: formik.setFieldError,
      setFieldTouched: formik.setFieldTouched,
      onUnverifiedEmail: () => setIsUnverifiedExistingUser(true),
      onVerifiedSuccess: (status) => {
        const isFullNameValid = Boolean(formik.values.full_name?.trim()) && !formik.errors.full_name;
        if (isFullNameValid) if (status === false) setIsSendingOtp(true); else setStep(2);
      }
    });

  const handleEmailBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
    formik.handleBlur(e);
    await verifyCurrentEmail(e.target.value);
  };

  const step1Valid = isStep1Valid(formik.values, formik.errors, isEmailTaken, isEmailAvailable) && !isVerifyingEmail;
  const step2Valid = isStep2Valid(formik.values, formik.errors);
  const step3Valid = isStep3Valid(formik.values, formik.errors);

  if (showTwoFactorScreen)
    return (
      <TwoFactorScreen
        email={formik.values.email}
        onSuccess={() => {
          setCreatedRecoveryKey(null);
          setShowOtpScreen(false);
          setShowTwoFactorScreen(false);
          onSuccess?.();
        }}
      />
    );

  if (isSendingOtp)
    return (
      <SendingOtpScreen
        email={formik.values.email}
        message={isUnverifiedExistingUser ? 'Account already exists. Sending verification.....' : undefined}
        onComplete={() => {
          setIsSendingOtp(false);
          setShowOtpScreen(true);
        }}
      />
    );

  if (showOtpScreen)
    return (
      <OtpVerification
        email={formik.values.email}
        onSuccess={() => {
          const dontAsk = typeof window !== 'undefined' && localStorage.getItem('dont_ask_2fa') === 'true';
          if (dontAsk) {
            setCreatedRecoveryKey(null);
            setShowOtpScreen(false);
            onSuccess?.();
          } else {
            setShowOtpScreen(false);
            setShowTwoFactorScreen(true);
          }
        }}
      />
    );

  if (createdRecoveryKey) {
    return (
      <AccountCreated
        recoveryKey={createdRecoveryKey}
        fullName={formik.values.full_name}
        onProceed={() => setIsSendingOtp(true)}
      />
    );
  }

  return (
    <form className={styles.form} onSubmit={formik.handleSubmit} noValidate>
      {step === 1 && (
        <>
          <Input
            required
            name="full_name"
            label="Full Name"
            placeholder="Enter your full name"
            value={formik.values.full_name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            helper={formik.touched.full_name ? formik.errors.full_name : undefined}
            autoComplete="name"
            left={<FaUser size={14} />}
          />

          <Input
            required
            type="email"
            name="email"
            label="Email"
            autoComplete="email"
            onBlur={handleEmailBlur}
            value={formik.values.email}
            onChange={handleEmailChange}
            placeholder="Enter your email"
            left={<FaEnvelope size={14} />}
            right={isVerifyingEmail ? <Loader size={14} /> : undefined}
            helper={formik.touched.email ? (emailError || undefined) : undefined}
          />

          <div className={styles.spacer} />

          <div className={styles.button__group}>
            <button
              type="button"
              disabled
              className={clsx(styles.btn, styles.secondary__btn)}
            >
              Back
            </button>
            <Tooltip content={!step1Valid ? (isVerifyingEmail ? 'Checking email...' : getStepTooltip(1, formik.errors, isEmailTaken, isEmailAvailable)) : ''}>
              <span
                className={styles.btn__wrapper}
                onClick={() => {
                  if (!isEmailAvailable && !isVerifyingEmail && formik.values.email) {
                    verifyCurrentEmail();
                  }
                }}
              >
                <button
                  type="button"
                  disabled={!step1Valid}
                  className={clsx(styles.btn, styles.primary__btn)}
                  onClick={() => handleNextFromStep1({ isValid: step1Valid, setStep, setFieldTouched: formik.setFieldTouched, isUnverifiedExistingUser, onProceedToOtp: () => setIsSendingOtp(true) })}
                >
                  Next
                </button>
              </span>
            </Tooltip>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <Input
            required
            name="password"
            label="Password"
            onBlur={formik.handleBlur}
            left={<FaLock size={14} />}
            autoComplete="new-password"
            value={formik.values.password}
            onChange={formik.handleChange}
            type={showPassword ? 'text' : 'password'}
            placeholder="Create password (min 8 chars)"
            helper={formik.touched.password ? formik.errors.password : undefined}
            right={
              <button
                type="button"
                className={styles.visibility__btn}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
              </button>
            }
          />

          <Input
            required
            name="confirm_password"
            label="Confirm Password"
            onBlur={formik.handleBlur}
            autoComplete="new-password"
            left={<FaLock size={14} />}
            onChange={formik.handleChange}
            placeholder="Re-enter your password"
            value={formik.values.confirm_password}
            type={showConfirmPassword ? 'text' : 'password'}
            helper={
              formik.touched.confirm_password ? formik.errors.confirm_password : undefined
            }
            right={
              <button
                type="button"
                className={styles.visibility__btn}
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
              </button>
            }
          />

          <div className={styles.spacer} />

          <div className={styles.button__group}>
            <button
              type="button"
              className={clsx(styles.btn, styles.secondary__btn)}
              onClick={() => handleStepBack(setStep, 1)}
            >
              Back
            </button>
            <Tooltip content={!step2Valid ? getStepTooltip(2, formik.errors) : ''}>
              <span className={styles.btn__wrapper}>
                <button
                  type="button"
                  disabled={!step2Valid}
                  onClick={() => handleNextFromStep2({ isValid: step2Valid, setStep, setFieldTouched: formik.setFieldTouched })}
                  className={clsx(styles.btn, styles.primary__btn)}
                >
                  Next
                </button>
              </span>
            </Tooltip>
          </div>
        </>
      )}

      {step === 3 && (
        <>
          <Dropdown
            required
            name="gender"
            label="Gender"
            options={GENDER_OPTIONS}
            className={styles.dropdown}
            placeholder="Select gender"
            value={formik.values.gender}
            left={<FaVenusMars size={14} />}
            helper={formik.touched.gender ? formik.errors.gender : undefined}
            onChange={(val) => {
              formik.setFieldValue('gender', val, true);
              formik.setFieldTouched('gender', true, false);
            }}
          />

          <DobCalendarPicker
            required
            name="dob"
            value={formik.values.dob}
            onBlur={() => formik.setFieldTouched('dob', true, true)}
            helper={formik.touched.dob ? formik.errors.dob : undefined}
            onChange={(val) => {
              formik.setFieldValue('dob', val, true);
              formik.setFieldTouched('dob', true, false);
            }}
          />

          <div className={styles.spacer} />

          <div className={styles.button__group}>
            <button
              type="button"
              onClick={() => handleStepBack(setStep, 2)}
              className={clsx(styles.btn, styles.secondary__btn)}
            >
              Back
            </button>
            <Tooltip content={!step3Valid ? getStepTooltip(3, formik.errors) : ''}>
              <span className={styles.btn__wrapper}>
                <button
                  type="submit"
                  disabled={!step3Valid || isSignupPending}
                  className={clsx(styles.btn, styles.primary__btn)}
                >
                  {isSignupPending ? 'Signing up...' : 'Sign Up'}
                </button>
              </span>
            </Tooltip>
          </div>
        </>
      )}
    </form>
  );
}