'use client';

import clsx from 'clsx';
import { useEffect, useState } from 'react';
import styles from './flipcarouselcard.module.css';

export interface DailySurahItem {
  id: string;
  name: string;
  targetScale: 'Yes' | 'No';
}

export const DAILY_SURAHS: DailySurahItem[] = [
  { id: 'mulk', name: 'Surah Mulk', targetScale: 'Yes' },
  { id: 'yaseen', name: 'Surah Yaseen', targetScale: 'Yes' },
  { id: 'waqiah', name: 'Surah Waqiah', targetScale: 'Yes' },
  { id: 'rahman', name: 'Surah Rahman', targetScale: 'No' },
  { id: 'kahf', name: 'Surah Kahf', targetScale: 'No' }
];

export const RECORD_OPTIONS = ['Yes', 'No', 'Not Selected'] as const;
export type RecordOption = typeof RECORD_OPTIONS[number];

export default function DailySurahsTable() {
  const [selections, setSelections] = useState<Record<string, RecordOption>>(() => {
    const initial: Record<string, RecordOption> = {};
    DAILY_SURAHS.forEach((surah) => {
      initial[surah.id] = 'Not Selected';
    });
    return initial;
  });

  useEffect(() => {
    const timeouts: NodeJS.Timeout[] = [];

    DAILY_SURAHS.forEach((surah, index) => {
      const delay = 600 + index * 600;
      const timeout = setTimeout(() => {
        setSelections((prev) => ({
          ...prev,
          [surah.id]: surah.targetScale
        }));
      }, delay);
      timeouts.push(timeout);
    });

    return () => {
      timeouts.forEach(clearTimeout);
    };
  }, []);

  const handleSelect = (surahId: string, option: RecordOption) => {
    setSelections((prev) => ({
      ...prev,
      [surahId]: option
    }));
  };

  return (
    <div className={styles.surahs__table}>
      {DAILY_SURAHS.map((surah) => {
        const currentSelection = selections[surah.id] || 'Not Selected';

        return (
          <div key={surah.id} className={styles.surah__row}>
            <span className={styles.surah__name}>{surah.name}</span>

            <div className={styles.mcq__group}>
              {RECORD_OPTIONS.map((option) => {
                const isSelected = currentSelection === option;

                return (
                  <button
                    key={option}
                    type="button"
                    className={clsx(styles.mcq__btn, {
                      [styles.mcq__btn__selected]: isSelected
                    })}
                    onClick={() => handleSelect(surah.id, option)}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
