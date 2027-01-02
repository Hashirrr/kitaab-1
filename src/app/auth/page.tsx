'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useSyncExternalStore } from 'react';
import styles from './auth.module.css';
import logoNormal from '@/assets/logo.png';
import LoginForm from '@/form/login/LoginForm';
import SignupForm from '@/form/signup/SignupForm';
import logoNormalDark from '@/assets/logo-dark.png';
import { PLACEHOLDERS } from '@/constants/placeholders';
import FlipCard from '@/components/composite/flipcard/FlipCard';
import FlipButton from '@/components/primitive/flipbutton/FlipButton';
import ResetPasswordForm from '@/form/forgotpassword/ResetPasswordForm';
import ForgotPasswordForm from '@/form/forgotpassword/ForgotPasswordForm';

const URL_CHANGE_EVENT = 'kitaab:url-change';

const subscribeToUrlChange = (callback: () => void) => {
  window.addEventListener('popstate', callback);
  window.addEventListener(URL_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener(URL_CHANGE_EVENT, callback);
  };
};

// The router ignores a move to the page it is already on, which left the used reset link in the address and its form on screen.
const removeResetToken = () => {
  window.history.replaceState(null, '', window.location.pathname);
  window.dispatchEvent(new Event(URL_CHANGE_EVENT));
};

const getResetTokenFromUrl = (): string | null => {
  return new URLSearchParams(window.location.search).get('token');
};

const Logo = () => (
  <Link
    href="/"
    className={styles.logo__section}
    aria-label={PLACEHOLDERS.KITAAB_LOGO_ALT}
  >
    <div className={styles.logo__light}>
      <Image
        priority
        alt={PLACEHOLDERS.KITAAB_LOGO_ALT}
        width={70}
        src={logoNormal}
      />
    </div>

    <div className={styles.logo__dark}>
      <Image
        priority
        alt={PLACEHOLDERS.KITAAB_LOGO_ALT}
        width={70}
        src={logoNormalDark}
      />
    </div>
  </Link>
);

export default function AuthPage() {
  const resetToken = useSyncExternalStore(
    subscribeToUrlChange,
    getResetTokenFromUrl,
    () => null
  );

  const [isFlipped, setIsFlipped] = useState(false);
  const [isInOtpFlow, setIsInOtpFlow] = useState(false);
  const [isLoginOtpFlow, setIsLoginOtpFlow] = useState(false);
  const [isAccountCreated, setIsAccountCreated] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const isResetPasswordMode = !!resetToken;

  const toggle = () => {
    setIsFlipped((prev) => !prev);
    if (isAccountCreated) setIsAccountCreated(false);
    if (isInOtpFlow) setIsInOtpFlow(false);
    if (isLoginOtpFlow) setIsLoginOtpFlow(false);
    if (isForgotPassword) setIsForgotPassword(false);
  };

  const handleResetSuccess = () => {
    removeResetToken();
    setIsForgotPassword(false);
  };

  const hideSignupBottomSection = isAccountCreated || isInOtpFlow;
  const hideLoginBottomSection = isLoginOtpFlow || isForgotPassword || isResetPasswordMode;

  return (
    <FlipCard isFlipped={isFlipped}>
      <FlipCard.Front>
        <Logo />

        {isResetPasswordMode ? (
          <ResetPasswordForm
            token={resetToken!}
            onSuccess={handleResetSuccess}
            onBackToLogin={removeResetToken}
          />
        ) : isForgotPassword ? (
          <ForgotPasswordForm onBackToLogin={() => setIsForgotPassword(false)} />
        ) : (
          <LoginForm
            onOtpFlowStateChange={setIsLoginOtpFlow}
            onForgotPassword={() => setIsForgotPassword(true)}
          />
        )}

        {!hideLoginBottomSection && (
          <div className={styles.bottom__section}>
            <div className={styles.separator}>
              <span className={styles.separator__line} />
              <span className={styles.separator__text}>OR</span>
              <span className={styles.separator__line} />
            </div>
            <div className={styles.prompt}>
              <span>Dont have an account ?</span>
              <FlipButton onClick={toggle}>Signup</FlipButton>
            </div>
          </div>
        )}
      </FlipCard.Front>

      <FlipCard.Back>
        <Logo />

        <SignupForm
          onSuccess={() => {
            setIsAccountCreated(false);
            setIsInOtpFlow(false);
            setIsFlipped(false);
          }}
          onAccountCreated={() => setIsAccountCreated(true)}
          onOtpFlowStateChange={setIsInOtpFlow}
          onSwitchToLogin={toggle}
        />

        {!hideSignupBottomSection && (
          <div className={styles.bottom__section}>
            <div className={styles.separator}>
              <span className={styles.separator__line} />
              <span className={styles.separator__text}>OR</span>
              <span className={styles.separator__line} />
            </div>
            <div className={styles.prompt}>
              <span>Already have an account ?</span>
              <FlipButton onClick={toggle}>Login</FlipButton>
            </div>
          </div>
        )}
      </FlipCard.Back>
    </FlipCard>
  );
}
