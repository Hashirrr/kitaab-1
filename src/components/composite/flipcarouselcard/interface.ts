import { ReactNode } from 'react';

export interface FlipCarouselSlide {
  content: ReactNode;
  id: string | number;
}

export interface FlipCarouselCardProps {
  className?: string;
  autoPlayInterval?: number;
  slides?: FlipCarouselSlide[];
  onSlideChange?: (index: number) => void;
}

export interface FaceState {
  renderKey: number;
  index: number | null;
}
