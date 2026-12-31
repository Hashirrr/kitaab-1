import styles from './settings.module.css';
import Skeleton from '@/components/primitive/skeleton/Skeleton';

export default function TwoFactorSkeleton() {
  return (
    <div className={styles.section} aria-hidden='true'>
      <div className={styles.section__header}>
        <div className={styles.skeleton__info}>
          <Skeleton height={18} width='min(220px, 100%)' borderRadius={5} />
          <Skeleton height={14} width='min(340px, 100%)' borderRadius={5} />
        </div>
        <div className={styles.options}>
          <Skeleton height={34} width={64} borderRadius={6} />
          <Skeleton height={34} width={64} borderRadius={6} />
        </div>
      </div>
    </div>
  );
}
