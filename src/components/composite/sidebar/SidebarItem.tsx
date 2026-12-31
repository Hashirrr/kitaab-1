'use client';

import Link from 'next/link';
import { isActiveLocation } from './utils';
import styles from './sidebaritem.module.css';
import { usePathname } from 'next/navigation';
import { sidebarItemProps } from './interface';

export default function SidebarItem({ text, logo, href, onClick, badge = 0 }: sidebarItemProps) {

  const location = usePathname();
  return (
    <Link href={href} onClick={onClick} className={`${styles.container} ${isActiveLocation(location, href)}`}>
      <span className={styles.logo}>
        {logo}
        {badge > 0 && <span className={styles.badge} aria-label={`${badge} unread`}>{badge > 9 ? '9+' : badge}</span>}
      </span>
      <p className={styles.text}>{text}</p>
    </Link>
  );
};