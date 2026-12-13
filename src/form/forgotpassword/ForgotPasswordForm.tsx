'use client';

import clsx from 'clsx';
import { useState } from 'react';
import { useAppDispatch } from '@/store/hooks';
import styles from './forgotpassword.module.css';
import { SnackbarVariant } from '@/constants/enums';
import { openSnackbar } from '@/store/slices/uiSlice';
import { useForgotPassword } from '@/hooks/auth/hook';
import { ForgotPasswordFormProps } from './interface';
import Input from '@/components/primitive/input/Input';
import Loader from '@/components/primitive/loader/Loader';
import useForgotPasswordForm from './useForgotPasswordForm';
import { FaEnvelope, FaUser, FaKey, FaPaperPlane } from 'react-icons/fa6';

export default function ForgotPasswordForm({ onBackToLogin, onSuccess }: ForgotPasswordFormProps) {
  const dispatch = useAppDispatch();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const { mutateAsync: forgotPasswordMutation, isPending } = useForgotPassword();

  const formik = useForgotPasswordForm({
    onSubmit: async (values) => {
      try {
        await forgotPasswordMutation({
          full_name: values.full_name.trim(),
          email: values.email.trim().toLowerCase()
        });
        setSubmittedEmail(values.email.trim());
        setIsSubmitted(true);
        onSuccess?.(values.email.trim());
        dispatch(
          openSnackbar({
            message: 'Password reset link sent to your email',
            variant: SnackbarVariant.success
          })
        );
      } catch (err: unknown) {
        const errorResponse = err as { response?: { data?: { message?: string | string[] } } };
        const apiError = errorResponse?.response?.data?.message;
        const message = Array.isArray(apiError) ? apiError[0] : (apiError || 'Failed to send reset link');
        dispatch(openSnackbar({ message, variant: SnackbarVariant.error }));
      }
    }
  });

  const isFormValid = formik.isValid && Boolean(formik.values.full_name.trim()) && Boolean(formik.values.email.trim());

  if (isSubmitted) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.icon__wrapper}>
            <FaPaperPlane size={13} />
          </div>
          <h3 className={styles.title}>Check Your Inbox</h3>
        </div>

        <div className={styles.success__box}>
          <p className={styles.success__text}>
            We&apos;ve sent a password reset link to
            <span className={styles.email__highlight}>{submittedEmail}</span>
            Please check your inbox and click the link to reset your password.
          </p>
        </div>

        <div className={styles.button__group_right}>
          <button
            type="button"
            onClick={onBackToLogin}
            className={clsx(styles.btn, styles.primary__btn, styles.half__btn)}
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.icon__wrapper}>
          <FaKey size={13} />
        </div>
        <h3 className={styles.title}>Forgot Password</h3>
      </div>

      <div className={styles.info__box}>
        <p className={styles.info__text}>
          Enter your registered name and email to receive a password reset link.
        </p>
      </div>

      <form className={styles.form} onSubmit={formik.handleSubmit} noValidate>
        <div className={styles.inputs__wrapper}>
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
            placeholder="Enter your email"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            helper={formik.touched.email ? formik.errors.email : undefined}
            autoComplete="email"
            left={<FaEnvelope size={14} />}
          />
        </div>

        <div className={styles.button__group}>
          <button
            type="button"
            onClick={onBackToLogin}
            disabled={isPending}
            className={clsx(styles.btn, styles.secondary__btn)}
          >
            Back
          </button>

          <span className={styles.btn__wrapper}>
            <button
              type="submit"
              disabled={!isFormValid || isPending}
              className={clsx(styles.btn, styles.primary__btn)}
            >
              {isPending ? (
                <>
                  <Loader size={12} />
                  <span>&nbsp;Sending...</span>
                </>
              ) : (
                'Send Reset Link'
              )}
            </button>
          </span>
        </div>
      </form>
    </div>
  );
}