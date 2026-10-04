'use client';

import clsx from 'clsx';
import styles from './subscribe.module.css';
import { FaEnvelope } from 'react-icons/fa6';
import { useAppDispatch } from '@/store/hooks';
import { SubscribeFormProps } from './interface';
import useSubscribeForm from './useSubscribeForm';
import Input from '@/components/primitive/input/Input';
import Tooltip from '@/components/primitive/tooltip/Tooltip';
import { getSubscribeTooltip, handleSubscribeSubmit, isSubscribeFormDisabled } from './utils';

export default function SubscribeForm({ className, onSubmit }: SubscribeFormProps) {
  const dispatch = useAppDispatch();

  const formik = useSubscribeForm({
    onSubmit: (values, helpers) => handleSubscribeSubmit(values, helpers, dispatch, onSubmit)
  });

  const isSubscribeDisabled = isSubscribeFormDisabled(formik.values, formik.errors, formik.isValid);

  return (
    <div className={clsx(styles.subscribe__container, className)}>
      <form className={styles.subscribe__item} onSubmit={formik.handleSubmit} noValidate>
        <Input
          required
          hideLabel
          type='email'
          name='email'
          label='Email'
          autoComplete='email'
          onBlur={formik.handleBlur}
          value={formik.values.email}
          onChange={formik.handleChange}
          placeholder='Enter your email'
          left={<FaEnvelope size={14} />}
        />
        <Tooltip content={isSubscribeDisabled ? getSubscribeTooltip(formik.values, formik.errors) : ''}>
          <span className={clsx(styles.btn__wrapper, { [styles.btn__wrapper__disabled]: isSubscribeDisabled })}>
            <button
              type='submit'
              className={styles.subscribe}
              disabled={isSubscribeDisabled || formik.isSubmitting}
            >
              {formik.isSubmitting ? 'Subscribing...' : 'Subscribe'}
            </button>
          </span>
        </Tooltip>
      </form>
      <p className={styles.helper__text}>Join 50+ others and get latest updates</p>
    </div>
  );
}
