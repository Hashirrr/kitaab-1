'use client';

import clsx from 'clsx';
import styles from './login.module.css';
import useLoginForm from './useLoginForm';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLogin } from '@/hooks/auth/hook';
import { LoginFormProps } from './interface';
import { LoginRequest } from '@/hooks/auth/interface';
import { useAppDispatch } from '@/store/hooks';
import { takeReturnPath } from '@/utils/session';
import { SnackbarVariant } from '@/constants/enums';
import { closeSnackbar, openSnackbar } from '@/store/slices/uiSlice';
import Input from '@/components/primitive/input/Input';
import OtpVerification from '@/form/signup/OtpVerification';
import Tooltip from '@/components/primitive/tooltip/Tooltip';
import SendingOtpScreen from '@/form/signup/SendingOtpScreen';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa6';
import { getLoginTooltip, handleFormSubmit, isFormDisabled, onLoginSubmit } from './utils';

export default function LoginForm({ onSubmit, onGuestLogin, onForgotPassword, onOtpFlowStateChange }: LoginFormProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [pendingEmail, setPendingEmail] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const { mutateAsync: requestLogin, isPending: isLoginPending } = useLogin();

  // Messages from before signing in should not stay on screen afterwards
  const loginMutation = async (data: LoginRequest) => {
    const res = await requestLogin(data);
    dispatch(closeSnackbar());
    return res;
  };

  const isInOtpFlow = Boolean(isSendingOtp || showOtpScreen);

  useEffect(() => {
    onOtpFlowStateChange?.(isInOtpFlow);
  }, [isInOtpFlow, onOtpFlowStateChange]);

  const formik = useLoginForm({
    onSubmit: (values, helpers) => handleFormSubmit(values, helpers, loginMutation, router, dispatch, onSubmit, () => { setPendingEmail(values.email.trim()); setIsSendingOtp(true); })
  });
  const [showPassword, setShowPassword] = useState(false);
  const togglePasswordVisibility = () => setShowPassword((prev) => !prev);
  const isLoginDisabled = isFormDisabled(formik.values, formik.errors, formik.isValid);

  const handleGuestClick = async () => {
    formik.setFieldValue('email', process.env.NEXT_PUBLIC_GUEST_EMAIL);
    formik.setFieldValue('password', process.env.NEXT_PUBLIC_GUEST_PASSWORD);
    if (onGuestLogin) {
      onGuestLogin();
      return;
    }
    await onLoginSubmit(
      { email: process.env.NEXT_PUBLIC_GUEST_EMAIL || '', password: process.env.NEXT_PUBLIC_GUEST_PASSWORD || '' },
      loginMutation,
      router,
      undefined,
      (errorMessage) => dispatch(openSnackbar({ message: errorMessage, variant: SnackbarVariant.error })),
      () => {
        setPendingEmail(process.env.NEXT_PUBLIC_GUEST_EMAIL || '');
        setIsSendingOtp(true);
      }
    );
  };

  if (isSendingOtp) {
    return (
      <SendingOtpScreen
        email={pendingEmail}
        onComplete={() => {
          setIsSendingOtp(false);
          setShowOtpScreen(true);
        }}
      />
    );
  }

  if (showOtpScreen) {
    return (
      <OtpVerification
        email={pendingEmail}
        onSuccess={() => {
          setShowOtpScreen(false);
          dispatch(closeSnackbar());
          router.push(takeReturnPath() ?? '/dashboard');
        }}
      />
    );
  }

  return (
      <form className={styles.form} onSubmit={formik.handleSubmit} noValidate>
        <Input
          required
          type='email'
          label='Email'
          name='email'
          placeholder='Enter your email'
          value={formik.values.email}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          helper={formik.touched.email ? formik.errors.email : undefined}
          autoComplete='email'
          left={<FaEnvelope size={14} />}
        />

        <Input
          required
          name='password'
          label='Password'
          onBlur={formik.handleBlur}
          left={<FaLock size={14} />}
          value={formik.values.password}
          onChange={formik.handleChange}
          autoComplete='current-password'
          placeholder='Enter your password'
          type={showPassword ? 'text' : 'password'}
          helper={formik.touched.password ? formik.errors.password : undefined}
          right={
            <button
              type='button'
              className={styles.visibility__btn}
              onClick={togglePasswordVisibility}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
            </button>
          }
        />

        <div className={styles.forgot__password__wrapper}>
          <button
            type='button'
            className={styles.forgot__password}
            onClick={onForgotPassword}
          >
            Forgot password?
          </button>
        </div>

        <div className={styles.button__group}>
          <button
            type='button'
            disabled={isLoginPending}
            onClick={handleGuestClick}
            className={clsx(styles.btn, styles.secondary__btn)}
          >
            Login as Guest
          </button>
          <Tooltip content={isLoginDisabled ? getLoginTooltip(formik.errors) : ''}>
            <span className={styles.btn__wrapper}>
              <button
                type='submit'
                disabled={isLoginDisabled || isLoginPending}
                className={clsx(styles.btn, styles.primary__btn)}
              >
                {isLoginPending ? 'Logging in...' : 'Login'}
              </button>
            </span>
          </Tooltip>
        </div>
      </form>
  );
}