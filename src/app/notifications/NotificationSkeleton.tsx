'use client';

import { useSyncExternalStore } from 'react';
import styles from './notifications.module.css';
import Skeleton from '@/components/primitive/skeleton/Skeleton';
import { isPushSupported, useGetPushSubscribed } from '@/hooks/notifications/push';

const subscribeToNothing = () => () => {};

// Same shape as a recommendation card, so the page does not jump when the real cards load.
export default function NotificationSkeleton() {
  const { data: isSubscribed } = useGetPushSubscribed();
  // False on the server and on the browser's first paint, so both render the same placeholder.
  const isMounted = useSyncExternalStore(subscribeToNothing, () => true, () => false);
  // The real bar shows whenever push is supported and this device is not turned on, so the placeholder keeps its space.
  const showPushBar = isMounted && isPushSupported() && !isSubscribed;

  return (
    <div className={styles.page} aria-hidden='true'>
      {showPushBar && (
        <div className={styles.push__prompt}>
          <Skeleton height={16} width={320} borderRadius={5} />
          <Skeleton height={34} width={120} borderRadius={6} />
        </div>
      )}
      <ul className={styles.list}>
        {[0].map((key) => (
          <li key={key} className={styles.card}>
            <div className={styles.card__header}>
              <div className={styles.card__top}>
                <Skeleton height={20} width={240} borderRadius={5} />
                <Skeleton height={22} width={130} borderRadius={12} />
              </div>
              <Skeleton height={14} width='70%' borderRadius={5} />
              <hr className={styles.fading__line} />
            </div>
            <div className={styles.key__values}>
              <Skeleton height={14} width={80} borderRadius={5} />
              <Skeleton height={26} width={96} borderRadius={12} />
              <Skeleton height={14} width={80} borderRadius={5} />
              <Skeleton height={26} width={320} borderRadius={12} />
              <Skeleton height={14} width={80} borderRadius={5} />
              <Skeleton height={26} width={290} borderRadius={12} />
            </div>
            <div className={styles.card__footer}>
              <div className={styles.card__actions}>
                <Skeleton height={34} width={120} borderRadius={6} />
                <Skeleton height={34} width={120} borderRadius={6} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
