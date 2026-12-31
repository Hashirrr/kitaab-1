'use client';

import clsx from 'clsx';
import Image from 'next/image';
import { sidebarItems } from './utils';
import SidebarItem from './SidebarItem';
import { FaGear } from 'react-icons/fa6';
import styles from './sidebar.module.css';
import { HeaderProps } from './interface';
import logoNormal from '@/assets/logo.png';
import logoNormalDark from '@/assets/logo-dark.png';
import { PLACEHOLDERS } from '@/constants/placeholders';
import { setSidebarExpanded } from '@/store/slices/uiSlice';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { selectSidebarExpanded } from '@/store/slices/selectors';
import Hamburger from '@/components/primitive/hamburger/Hamburger';
import { useGetUnreadCount } from '@/hooks/notifications/hook';

const Header = ({ alt }: HeaderProps) => {
  return (
    <header>
      <div className={styles.logo__light}>
        <Image
          priority
          alt={alt}
          width={60}
          src={logoNormal}
        />
      </div>

      <div className={styles.logo__dark}>
        <Image
          priority
          alt={alt}
          width={60}
          src={logoNormalDark}
        />
      </div>
    </header>
  );
};

export default function Sidebar() {
  const dispatch = useAppDispatch();
  const { data: unreadCount } = useGetUnreadCount();
  const sidebarExpanded = useAppSelector(selectSidebarExpanded);
  const {
    KITAAB_LOGO_ALT,
    SIDEBAR_BTN_SETTINGS,
    SIDEBAR_NAV_ARIA_LABEL,
    SIDEBAR_BTN_HREF_SETTINGS,
    SIDEBAR_LI_HREF_NOTIFICATIONS
  } = PLACEHOLDERS;

  const closeSidebar = () => dispatch(setSidebarExpanded(false));

  return (
    <>
      {sidebarExpanded && 
        <div className={styles.backdrop} onClick={closeSidebar} />
      }
      <Hamburger
        isOpen={sidebarExpanded}
        onToggle={(isOpen) => dispatch(setSidebarExpanded(isOpen))}
      />
      <div className={styles.topbar}>
        <Header alt={KITAAB_LOGO_ALT}/>
      </div>
      
      <aside className={clsx(
        styles.aside, 
        sidebarExpanded ? styles.is__sidebar__expanded: styles.is__sidebar__collapsed
      )}>
        <div className={styles.sidebar__header}>
          <Header alt={KITAAB_LOGO_ALT}/>
        </div>
        <nav aria-label={SIDEBAR_NAV_ARIA_LABEL} className={styles.nav} >
          <ul className={styles.list}>
            {sidebarItems.map((item, index) => (
              <li key={index}>
                <SidebarItem
                  text={item.text}
                  logo={item.logo}
                  href={item.href}
                  onClick={closeSidebar}
                  badge={item.href === SIDEBAR_LI_HREF_NOTIFICATIONS ? unreadCount : 0}
                />
              </li>
            ))}
          </ul>
        </nav>

        <footer className={styles.footer}>
          <SidebarItem
            logo={<FaGear size={24} />}
            text={SIDEBAR_BTN_SETTINGS}
            onClick={closeSidebar}
            href={SIDEBAR_BTN_HREF_SETTINGS}
          />
        </footer>
      </aside>
    </>
  );
}