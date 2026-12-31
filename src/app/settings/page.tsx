'use client';

import styles from './settings.module.css';
import { useRouter } from 'next/navigation';
import TwoFactorSetting from './TwoFactorSetting';
import { clearUserSession } from '@/utils/session';
import { useQueryClient } from '@tanstack/react-query';
import { PLACEHOLDERS } from '@/constants/placeholders';
import { FaArrowRightFromBracket } from 'react-icons/fa6';

export default function Settings() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleLogout = () => {
    clearUserSession();
    queryClient.clear();
    router.replace('/auth');
  };

  return (
    <div className={styles.container}>
      <div className={styles.section}>
        <div className={styles.section__header}>
          <div className={styles.section__info}>
            <h3 className={styles.section__title}>Account</h3>
            <p className={styles.section__description}>
              Manage your account session and settings.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className={styles.logout__btn}
          >
            <FaArrowRightFromBracket size={14} />
            <span>{PLACEHOLDERS.SIDEBAR_BTN_LOG_OUT}</span>
          </button>
        </div>
      </div>

      <TwoFactorSetting />
    </div>
  );
}