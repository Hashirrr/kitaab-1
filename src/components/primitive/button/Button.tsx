import clsx from 'clsx';
import styles from './button.module.css';
import { ButtonProps } from './interface';
import { ButtonVariant, Cursor } from '@/constants/enums';

export default function Button({ children, className, cursor = Cursor.pointer, variant = ButtonVariant.primary, borderRadius = false, shadow = true, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={clsx(
        styles.button,
        {
          [styles.shadow]: shadow,
          [styles.border__radius]: borderRadius,
          [styles.cursor__grab]: cursor === Cursor.grab,
          [styles.cursor__pointer]: cursor === Cursor.pointer,
          [styles.primary__button]: variant === ButtonVariant.primary,
          [styles.secondary__button]: variant === ButtonVariant.secondary
        },
        className
      )}
    >
      {children}
    </button>
  );
}
