'use client';

import { useEffect, useRef } from 'react';
import { useResendOtp } from '@/hooks/auth/hook';
import styles from './SendingOtpScreen.module.css';
import { SendingOtpScreenProps } from './interface';
import Loader from '@/components/primitive/loader/Loader';

export default function SendingOtpScreen({ email, message, onComplete }: SendingOtpScreenProps) {
  const hasTriggeredRef = useRef(false);
  const { mutateAsync: resendOtpMutation } = useResendOtp();

  useEffect(() => {
    if (hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;

    if (!email) {
      onComplete();
      return;
    }

    resendOtpMutation({ email })
      .catch(() => {})
      .finally(() => {
        onComplete();
      });
  }, [email, resendOtpMutation, onComplete]);

  return (
    <div className={styles.container}>
      <Loader size={16} />
      <span className={styles.text}>{message || 'Sending verification.....'}</span>
    </div>
  );
}

