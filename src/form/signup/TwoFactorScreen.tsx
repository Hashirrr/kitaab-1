'use client';

import clsx from 'clsx';
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch } from '@/store/hooks';
import { handleTwoFactorChoice } from './utils';
import { FaShieldHalved } from 'react-icons/fa6';
import styles from './TwoFactorScreen.module.css';
import { TwoFactorScreenProps } from './interface';
import { useUpdateTwoFactor } from '@/hooks/auth/hook';
import Loader from '@/components/primitive/loader/Loader';

export default function TwoFactorScreen({ email, onYes, onNo, onDontAskAgain, onSuccess }: TwoFactorScreenProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [, startTransition] = useTransition();
  const { mutateAsync: updateTwoFactorMutation, isPending } = useUpdateTwoFactor();

  const handleAction = (choice: 'yes' | 'dont_ask_again') => handleTwoFactorChoice({ choice, dispatch, router, startTransition, updateTwoFactorMutation, onYes, onDontAskAgain, onSuccess });

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.icon__wrapper}>
          <FaShieldHalved size={14} />
        </div>
        <h3 className={styles.title}>Two-Factor Authentication</h3>
      </div>

      <div className={styles.content__body}>
        <p className={styles.info__text}>
          Would you like to enable Two-Factor Authentication (2FA)? Verification codes will be sent to
          {email && <span className={styles.email__highlight}>{email}</span>}
        </p>
      </div>

      <div className={styles.actions}>
        <div className={styles.button__group}>
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleAction('dont_ask_again')}
            className={clsx(styles.btn, styles.secondary__btn)}
          >
            No, don&apos;t ask again
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleAction('yes')}
            className={clsx(styles.btn, styles.primary__btn)}
          >
            {isPending ? (
              <>
                <Loader size={12} />
                <span>Enabling...</span>
              </>
            ) : (
              'Yes'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
