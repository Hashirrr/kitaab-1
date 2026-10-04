'use client';

import clsx from 'clsx';
import { DEFAULT_CAROUSEL_SLIDES } from './utils';
import styles from './flipcarouselcard.module.css';
import { EventListeners } from '@/constants/enums';
import { FaceState, FlipCarouselCardProps } from './interface';
import { useCallback, useEffect, useRef, useState } from 'react';

export default function FlipCarouselCard({ className, autoPlayInterval = 5000, slides = DEFAULT_CAROUSEL_SLIDES, onSlideChange }: FlipCarouselCardProps) {
  const keyCounterRef = useRef(1);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);
  const flipTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const mountTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [faceA, setFaceA] = useState<FaceState>({ index: 0, renderKey: 1 });
  const [faceB, setFaceB] = useState<FaceState>({ index: null, renderKey: 0 });

  const flipToSlide = useCallback(
    (targetIndex: number) => {
      if (targetIndex === currentSlideIndex || isFlipping) return;

      setIsFlipping(true);

      const currentFlipCount = Math.round(rotationDeg / 180);
      const isShowingFaceA = currentFlipCount % 2 === 0;
      const nextKey = ++keyCounterRef.current;

      setRotationDeg((prev) => prev + 180);
      setCurrentSlideIndex(targetIndex);
      onSlideChange?.(targetIndex);

      if (mountTimeoutRef.current) clearTimeout(mountTimeoutRef.current);
      mountTimeoutRef.current = setTimeout(() => {
        if (isShowingFaceA)
          setFaceB({ index: targetIndex, renderKey: nextKey });
        else
          setFaceA({ index: targetIndex, renderKey: nextKey });
      }, 120);

      if (flipTimeoutRef.current) clearTimeout(flipTimeoutRef.current);
      flipTimeoutRef.current = setTimeout(() => {
        setIsFlipping(false);
        window.dispatchEvent(new Event(EventListeners.resize));
      }, 720);
    },
    [currentSlideIndex, isFlipping, rotationDeg, onSlideChange]
  );

  useEffect(() => {
    if (isHovered) return;

    const interval = setInterval(() => {
      const nextIndex = (currentSlideIndex + 1) % slides.length;
      flipToSlide(nextIndex);
    }, autoPlayInterval);

    return () => clearInterval(interval);
  }, [currentSlideIndex, flipToSlide, autoPlayInterval, slides.length, isHovered]);

  useEffect(() => {
    return () => {
      if (flipTimeoutRef.current) clearTimeout(flipTimeoutRef.current);
      if (mountTimeoutRef.current) clearTimeout(mountTimeoutRef.current);
    };
  }, []);

  const slideA = faceA.index !== null ? slides[faceA.index] : null;
  const slideB = faceB.index !== null ? slides[faceB.index] : null;

  return (
    <div
      className={clsx(styles.card__container, className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={styles.dots__container} aria-label="Slide pagination">
        {slides.map((_, index) => (
          <button
            key={index}
            type="button"
            className={clsx(styles.dot, {
              [styles.dot__active]: index === currentSlideIndex
            })}
            onClick={() => flipToSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
            aria-current={index === currentSlideIndex ? 'true' : undefined}
          />
        ))}
      </div>

      <div
        className={styles.card__inner}
        style={{ transform: `rotateY(${rotationDeg}deg)` }}
      >
        <div className={clsx(styles.card__face, styles.face__front)}>
          {slideA && (
            <div key={faceA.renderKey} className={styles.slide__wrapper}>
              {typeof slideA.content === 'number' || typeof slideA.content === 'string' ? (
                <div className={styles.slide__placeholder}>{slideA.content}</div>
              ) : (
                slideA.content
              )}
            </div>
          )}
        </div>

        <div className={clsx(styles.card__face, styles.face__back)}>
          {slideB && (
            <div key={faceB.renderKey} className={styles.slide__wrapper}>
              {typeof slideB.content === 'number' || typeof slideB.content === 'string' ? (
                <div className={styles.slide__placeholder}>{slideB.content}</div>
              ) : (
                slideB.content
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
