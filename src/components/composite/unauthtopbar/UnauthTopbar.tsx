'use client';

import clsx from 'clsx';
import Link from 'next/link';
import Image from 'next/image';
import logoNormal from '@/assets/logo.png';
import styles from './unauthtopbar.module.css';
import { UnauthTopbarProps } from './interface';
import { toggleTheme } from '@/store/slices/utils';
import logoNormalDark from '@/assets/logo-dark.png';
import { selectMode } from '@/store/slices/selectors';
import { PLACEHOLDERS } from '@/constants/placeholders';
import { MdDarkMode, MdLightMode } from 'react-icons/md';
import SubscribeForm from '@/form/subscribe/SubscribeForm';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import IconButton from '@/components/primitive/iconbutton/IconButton';
import { Cursor, IconButtonBackground, Mode } from '@/constants/enums';

export default function UnauthTopbar({ className, logoHref = '/', showThemeToggle = true, onLogoClick, onSubscribe, children }: UnauthTopbarProps) {
  const dispatch = useAppDispatch();
  const mode = useAppSelector(selectMode);

  const logoContent = (
    <>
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
    </>
  );

  return (
    <header className={clsx(styles.topbar, className)}>
      {logoHref ? (
        <Link
          href={logoHref}
          className={styles.logo__link}
          onClick={onLogoClick}
          aria-label={PLACEHOLDERS.KITAAB_LOGO_ALT}
        >
          {logoContent}
        </Link>
      ) : (
        <div
          className={clsx(styles.logo__link, { [styles.cursor__pointer]: !!onLogoClick })}
          onClick={onLogoClick}
          role={onLogoClick ? 'button' : undefined}
          tabIndex={onLogoClick ? 0 : undefined}
          aria-label={PLACEHOLDERS.KITAAB_LOGO_ALT}
        >
          {logoContent}
        </div>
      )}

      {children}

      <div className={styles.right__section}>
        <SubscribeForm onSubmit={onSubscribe} />
        {showThemeToggle && (
          <div className={styles.margin}>
            <IconButton
              shadow
              borderRadius
              cursor={Cursor.pointer}
              variant={IconButtonBackground.secondary}
              onClick={() => toggleTheme(dispatch, mode)}
              icon={mode === Mode.light ? <MdDarkMode size={20} /> : <MdLightMode size={20} />}
              aria-label={mode === Mode.light ? 'Switch to dark mode' : 'Switch to light mode'}
            />
          </div>
        )}
      </div>
    </header>
  );
}
