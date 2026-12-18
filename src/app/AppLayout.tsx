'use client';

import styles from './layout.module.css';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { rememberReturnPath } from '@/utils/session';
import { toggleTheme } from '@/store/slices/utils';
import { selectMode } from '@/store/slices/selectors';
import { MdDarkMode, MdLightMode } from 'react-icons/md';
import { ChildrenProps } from '@/store/slices/interface';
import Header from '@/components/composite/header/Header';
import Sidebar from '@/components/composite/sidebar/Sidebar';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import IconButton from '@/components/primitive/iconbutton/IconButton';
import { Cursor, IconButtonBackground, LocalStorage, Mode } from '@/constants/enums';
import UnauthTopbar from '@/components/composite/unauthtopbar/UnauthTopbar';

export default function AppLayout({ children }: Readonly<ChildrenProps>) {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const mode = useAppSelector(selectMode);
  const isAuthPage = pathname?.startsWith('/auth');
  const isPublicPage = pathname === '/' || isAuthPage;
  const router = useRouter();

  // Pages that need an account send a visitor without a token to sign in, and bring them back here afterwards.
  useEffect(() => {
    if (isPublicPage || localStorage.getItem(LocalStorage.access_token)) return;
    rememberReturnPath();
    router.replace('/auth');
  }, [isPublicPage, pathname, router]);

  if (isPublicPage) {
    return (
      <main className={styles.auth__wrapper}>
        {isAuthPage ? <div className={styles.auth__header}>
          <IconButton
            shadow
            cursor={Cursor.pointer}
            onClick={() => toggleTheme(dispatch, mode)}
            variant={IconButtonBackground.secondary}
            icon={mode === Mode.light ? <MdDarkMode size={20} /> : <MdLightMode size={20} />}
          />
        </div> : <UnauthTopbar />}
        <div className={styles.auth__content}>
          {children}
        </div>
      </main>
    );
  }

  return (
    <div className={styles.wrapper}>
      <Sidebar />
      <div className={styles.container}>
        <Header />
        {children}
      </div>
    </div>
  );
}