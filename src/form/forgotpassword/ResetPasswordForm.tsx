'use client';

import clsx from 'clsx';
import { useState } from 'react';
import { useAppDispatch } from '@/store/hooks';
import styles from './forgotpassword.module.css';
import { SnackbarVariant } from '@/constants/enums';
import { useResetPassword } from '@/hooks/auth/hook';
import { ResetPasswordFormProps } from './interface';
import { openSnackbar } from '@/store/slices/uiSlice';
import Input from '@/components/primitive/input/Input';
import Loader from '@/components/primitive/loader/Loader';
import useResetPasswordForm from './useResetPasswordForm';
import { FaKey, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa6';

export default function ResetPasswordForm({ token, onSuccess, onBackToLogin }: ResetPasswordFormProps) {
  const dispatch = useAppDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const { mutateAsync: resetPasswordMutation, isPending } = useResetPassword();

  const formik = useResetPasswordForm({
    onSubmit: async (values) => {
      try {
        await resetPasswordMutation({
          token,
          recovery_key: values.recovery_key.trim(),
          new_password: values.new_password
        });
        dispatch(
          openSnackbar({
            message: 'Password reset successfully! Please log in.',
            variant: SnackbarVariant.success
          })
        );
        onSuccess();
      } catch (err: unknown) {
        const errorResponse = err as { response?: { data?: { message?: string | string[] } } };
        const apiError = errorResponse?.response?.data?.message;
        const message = Array.isArray(apiError) ? apiError[0] : (apiError || 'Failed to reset password');
        dispatch(openSnackbar({ message, variant: SnackbarVariant.error }));
      }
    }
  });

  const isFormValid = formik.isValid && !!formik.values.recovery_key.trim() && !!formik.values.new_password;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.icon__wrapper}>
          <FaKey size={13} />
        </div>
        <h3 className={styles.title}>Reset Password</h3>
      </div>

      <div className={styles.info__box}>
        <p className={styles.info__text}>
          Enter your recovery key and choose a new password.
        </p>
      </div>

      <form className={styles.form} onSubmit={formik.handleSubmit} noValidate>
        <div className={styles.inputs__wrapper}>
          <Input
            required
            name="recovery_key"
            label="Recovery Key"
            placeholder="e.g. 44SZ-2LCF-..."
            value={formik.values.recovery_key}
            onChange={(e) => {
              // Auto uppercase recovery key for user convenience
              formik.setFieldValue('recovery_key', e.target.value.toUpperCase());
            }}
            onBlur={formik.handleBlur}
            helper={formik.touched.recovery_key ? formik.errors.recovery_key : undefined}
            autoComplete="off"
            left={<FaKey size={14} />}
          />

          <Input
            required
            name="new_password"
            label="New Password"
            placeholder="Enter new password (min 8 chars)"
            value={formik.values.new_password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            type={showPassword ? 'text' : 'password'}
            helper={formik.touched.new_password ? formik.errors.new_password : undefined}
            autoComplete="new-password"
            left={<FaLock size={14} />}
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
        </div>

        <div className={styles.button__group}>
          {onBackToLogin && (
            <button
              type="button"
              onClick={onBackToLogin}
              disabled={isPending}
              className={clsx(styles.btn, styles.secondary__btn)}
            >
              Back to Login
            </button>
          )}

          <span className={styles.btn__wrapper}>
            <button
              type="submit"
              disabled={!isFormValid || isPending}
              className={clsx(styles.btn, styles.primary__btn)}
            >
              {isPending ? (
                <>
                  <Loader size={12} />
                  <span>&nbsp;Resetting...</span>
                </>
              ) : (
                'Reset Password'
              )}
            </button>
          </span>
        </div>
      </form>
    </div>
  );
}