import styles from './notifications.module.css';
import Skeleton from '@/components/primitive/skeleton/Skeleton';

// One generic card: a title, a description and the buttons at the bottom right.
export default function NotificationSkeleton() {
  return (
    <div className={styles.page} aria-hidden='true'>
      <ul className={styles.list}>
        <li className={styles.card}>
          <div className={`${styles.card__header} ${styles.skeleton__header}`}>
            <div className={styles.card__top}>
              <Skeleton height={20} width={240} borderRadius={5} />
            </div>
            <Skeleton height={14} width='70%' borderRadius={5} />
          </div>
          <div className={`${styles.card__footer} ${styles.skeleton__footer}`}>
            <div className={styles.card__actions}>
              <Skeleton height={34} width={120} borderRadius={6} />
              <Skeleton height={34} width={120} borderRadius={6} />
            </div>
          </div>
        </li>
      </ul>
    </div>
  );
};
