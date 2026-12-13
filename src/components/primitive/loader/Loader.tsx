'use client';

import clsx from 'clsx';
import styles from './loader.module.css';
import { LoaderProps } from './interface';
import { FaSpinner } from 'react-icons/fa6';

export default function Loader({ size = 14, className, color }: LoaderProps) {
  return (
    <span
      role="status"
      style={{ color }}
      aria-label="Loading"
      className={clsx(styles.loader, className)}
    >
      <FaSpinner size={size} />
    </span>
  );
}
