'use client';

import clsx from 'clsx';
import styles from './settings.module.css';
import { useAppDispatch } from '@/store/hooks';
import { isGuestSession } from '@/utils/session';
import TwoFactorSkeleton from './TwoFactorSkeleton';
import { SnackbarVariant } from '@/constants/enums';
import { openSnackbar } from '@/store/slices/uiSlice';
import { useGetMe, useUpdateTwoFactor } from '@/hooks/auth/hook';

const OPTIONS = [
  { label: 'On', value: true },
  { label: 'Off', value: false }
];

export default function TwoFactorSetting() {
  const dispatch = useAppDispatch();
  const { data, isSuccess, isError } = useGetMe();
  const { mutate: updateTwoFactor, isPending, variables } = useUpdateTwoFactor();

  if (!isSuccess && !isError) return <TwoFactorSkeleton />;
  if (isGuestSession()) return null;

  // The tapped option shows as selected right away, and goes back if saving fails
  const current = isPending ? variables.two_factor_enabled : data?.two_factor_enabled;

  const handleSelect = (value: boolean) => {
    if (value === current) return;
    updateTwoFactor({ two_factor_enabled: value }, {
      onSuccess: () => dispatch(openSnackbar({
        variant: SnackbarVariant.success,
        message: `Two-Factor Authentication turned ${value ? 'on' : 'off'}`
      })),
      onError: () => dispatch(openSnackbar({
        variant: SnackbarVariant.error,
        message: 'Could not update Two-Factor Authentication. Please try again.'
      }))
    });
  };

  return (
    <div className={styles.section}>
      <div className={styles.section__header}>
        <div className={styles.section__info}>
          <h3 className={styles.section__title}>Two-Factor Authentication</h3>
          <p className={styles.section__description}>
            {isError
              ? 'Could not load this setting. Please refresh the page.'
              : 'Get a code by email each time you log in.'}
          </p>
        </div>

        <div role='group' className={styles.options} aria-label='Two-Factor Authentication'>
          {OPTIONS.map(({ label, value }) => (
            <button
              key={label}
              type='button'
              disabled={isPending || isError}
              aria-pressed={current === value}
              onClick={() => handleSelect(value)}
              className={clsx(styles.option, current === value && styles.selected)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
