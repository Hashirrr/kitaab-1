'use client';

import styles from './page.module.css';
import { useRouter } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';
import Button from '@/components/primitive/button/Button';
import { ButtonVariant, Cursor, LocalStorage } from '@/constants/enums';
import FlipCarouselCard from '@/components/composite/flipcarouselcard/FlipCarouselCard';

export default function Home() {
  const router = useRouter();
  const isMounted = useSyncExternalStore(() => () => {}, () => true, () => false);

  useEffect(() => {
    const accessToken = localStorage.getItem(LocalStorage.access_token);
    if (accessToken) router.replace('/dashboard');
  }, [router]);

  if (!isMounted) return null;

  return (
    <div className={styles.container}>
      <div className={styles.section__left}>
        <h1 className={styles.heading}>
          Be your own
          <br />
          <span className={styles.heading__right}>Accountant</span>
        </h1>
        <p className={styles.subtext}>Track your good and bad deeds, reflect, grow, and improve every day with Kitaab.</p>
        <div className={styles.button__group}>
          <Button
            type='button'
            cursor={Cursor.pointer}
            variant={ButtonVariant.primary}
            onClick={() => router.push('/auth')}
          >
            Get Started
          </Button>
          <Button
            type='button'
            cursor={Cursor.pointer}
            variant={ButtonVariant.secondary}
            onClick={() => {
              const featuresSection = document.getElementById('features');
              if (featuresSection) featuresSection.scrollIntoView({ behavior: 'smooth' });
              else router.push('/support');
            }}
          >
            Learn More
          </Button>
        </div>
      </div>
      <div className={styles.section__middle} />
      <div className={styles.section__right}>
        <FlipCarouselCard />
      </div>
    </div>
  );
}