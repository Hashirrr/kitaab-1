'use client';

import clsx from 'clsx';
import { useRouter } from 'next/navigation';
import { useAppDispatch } from '@/store/hooks';
import styles from './OtpVerification.module.css';
import { OtpVerificationProps } from './interface';
import Loader from '@/components/primitive/loader/Loader';
import { useOtpVerify, useResendOtp } from '@/hooks/auth/hook';
import { useEffect, useRef, useState, useTransition } from 'react';
import { FaArrowRotateRight, FaEnvelopeOpenText } from 'react-icons/fa6';
import { OTP_LENGTH, RESEND_COOLDOWN_SECONDS, handleOtpInputChange, handleOtpKeyDown, handleOtpPaste, handleOtpResend, handleOtpVerify } from './utils';

export default function OtpVerification({ email, onSuccess }: OtpVerificationProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [, startTransition] = useTransition();
  const [hasError, setHasError] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [timer, setTimer] = useState<number>(RESEND_COOLDOWN_SECONDS);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const { mutateAsync: verifyOtpMutation, isPending: isVerifying } = useOtpVerify();
  const { mutateAsync: resendOtpMutation, isPending: isResending } = useResendOtp();

  const triggerShake = () => {
    setHasError(true);
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 500);
  };

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const otpValue = digits.join('');
  const isComplete = otpValue.length === OTP_LENGTH && digits.every((d) => d !== '');

  const handleVerify = (codeToVerify?: string) => handleOtpVerify({ codeToVerify, otpValue, email, isVerifying, verifyOtpMutation, dispatch, startTransition, router, onSuccess, setErrorMessage, onError: triggerShake, inputRefs });

  const handleInputChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    setHasError(false);
    handleOtpInputChange({ index, e, digits, setDigits, setErrorMessage, inputRefs, isVerifying, onVerify: handleVerify });
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    setHasError(false);
    handleOtpKeyDown({ index, e, digits, setDigits, inputRefs, isComplete, isVerifying, onVerify: handleVerify });
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    setHasError(false);
    handleOtpPaste({ e, setDigits, setErrorMessage, inputRefs, onVerify: handleVerify });
  };

  const handleResend = () => handleOtpResend({ email, timer, isResending, resendOtpMutation, setErrorMessage, setTimer, dispatch });

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.icon__wrapper}>
          <FaEnvelopeOpenText size={12} />
        </div>
        <h3 className={styles.title}>Enter Verification Code</h3>
      </div>

      <div className={styles.content__body}>
        <p className={styles.info__text}>
          We sent a 4-digit verification code to
          <span className={styles.email__highlight}>{email}</span>
        </p>

        <div className={clsx(styles.otp__inputs, { [styles.shake]: isShaking })}>
          {digits.map((digit, index) => (
            <input
              key={index}
              type="text"
              maxLength={1}
              value={digit}
              pattern="[0-9]*"
              inputMode="numeric"
              onPaste={handlePaste}
              aria-label={`Digit ${index + 1}`}
              onFocus={(e) => e.target.select()}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onChange={(e) => handleInputChange(index, e)}
              ref={(el) => { inputRefs.current[index] = el; }}
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              className={clsx(styles.otp__box, { [styles.has__error]: hasError })}
            />
          ))}
        </div>

        <div className={styles.resend__section}>
          {isVerifying ? (
            <div className={styles.verifying__status}>
              <Loader size={12} />
              <span>Verifying code...</span>
            </div>
          ) : (
            <>
              <span>Didn&apos;t receive code?</span>
              <button
                type="button"
                disabled={timer > 0 || isResending}
                onClick={handleResend}
                className={styles.resend__btn}
              >
                {isResending ? (
                  <>
                    <Loader size={10} />
                    <span>&nbsp;Sending...</span>
                  </>
                ) : timer > 0 ? (
                  <span>Resend in {timer}s</span>
                ) : (
                  <>
                    <FaArrowRotateRight size={10} />
                    <span>Resend Code</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
