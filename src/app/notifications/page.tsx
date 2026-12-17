'use client';

import clsx from 'clsx';
import { useEffect, useRef } from 'react';
import { FaBell } from 'react-icons/fa';
import PushPrompt from './PushPrompt';
import styles from './notifications.module.css';
import { PLACEHOLDERS } from '@/constants/placeholders';
import { useAppDispatch } from '@/store/hooks';
import { openSnackbar } from '@/store/slices/uiSlice';
import Button from '@/components/primitive/button/Button';
import { ButtonVariant, SnackbarVariant } from '@/constants/enums';
import { DeedRecommendationData } from '@/hooks/notifications/interface';
import { useAddRecommendedDeed, useDismissNotification, useGetNotifications, useMarkNotificationsRead } from '@/hooks/notifications/hook';

export default function Notifications() {
  const dispatch = useAppDispatch();
  const { mutate: dismiss } = useDismissNotification();
  const { mutate: addDeed, variables, isPending } = useAddRecommendedDeed();
  const hasMarkedRead = useRef(false);
  const { mutate: markRead } = useMarkNotificationsRead();
  const { data: notifications, isSuccess, isError } = useGetNotifications();
  const hasUnread = !!notifications?.some((notification) => !notification.read_at);

  // Opening the page marks what is listed as read, once per visit.
  useEffect(() => {
    if (!hasUnread || hasMarkedRead.current) return;
    hasMarkedRead.current = true;
    markRead();
  }, [hasUnread, markRead]);
  const {
    NOTIFICATION_ADDING,
    NOTIFICATION_INCLUDES,
    NOTIFICATION_BADGE_RECOMMENDATION,
    NOTIFICATION_CUSTOM_NOTE,
    NOTIFICATION_DAILY_COUNT,
    NOTIFICATION_MEASURED_AS,
    NOTIFICATION_DISMISS_CTA,
    NOTIFICATION_ADD_DEED_CTA,
    NOTIFICATION_DEED_ADDED,
    NO_NOTIFICATIONS_TITLE,
    NOTIFICATION_DEED_ADD_FAILED,
    NO_NOTIFICATIONS_DESCRIPTION
  } = PLACEHOLDERS;

  const handleAdd = (id: string, data: DeedRecommendationData) => {
    addDeed({ id, data }, {
      onSuccess: () => dispatch(openSnackbar({ message: `${data.deed.name} ${NOTIFICATION_DEED_ADDED}`, variant: SnackbarVariant.success })),
      onError: () => dispatch(openSnackbar({ message: NOTIFICATION_DEED_ADD_FAILED, variant: SnackbarVariant.error }))
    });
  };

  // Nothing is shown until the list has loaded, so the server and the browser render the same first paint.
  if (!isSuccess && !isError) return <div className={styles.container} />;

  if (!notifications?.length) {
    return (
      <div className={styles.page}>
        <PushPrompt />
        <div className={styles.container}>
          <div className={styles.empty__state}>
            <div className={styles.icon__wrapper}>
              <FaBell className={styles.icon} />
            </div>
            <div className={styles.content}>
              <h3 className={styles.title}>{NO_NOTIFICATIONS_TITLE}</h3>
              <p className={styles.description}>{NO_NOTIFICATIONS_DESCRIPTION}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <PushPrompt />
      <ul className={styles.list}>
        {notifications.map((notification) => {
          const isAdding = isPending && variables?.id === notification.id;
          const recommendation = notification.type === 'deed_recommendation' ? (notification.data as unknown as DeedRecommendationData | null) : null;
          const subDeeds = recommendation?.deed.children ?? [];
          const scales = recommendation?.scale.items ?? [];

          return (
            <li key={notification.id} className={styles.card}>
              <div className={styles.card__header}>
                <div className={styles.card__top}>
                  <h3 className={styles.card__title}>
                    {!notification.read_at && <span className={styles.unread__dot} aria-label='Unread' />}
                    {notification.title}
                  </h3>
                  {recommendation && (
                    <span className={styles.badge}>{NOTIFICATION_BADGE_RECOMMENDATION}</span>
                  )}
                </div>
                {notification.description && <p className={styles.card__description}>{notification.description}</p>}
                <hr className={styles.fading__line} />
              </div>

              {recommendation && (
                <dl className={styles.key__values}>
                  {!!subDeeds.length && <dt>{recommendation.labels?.children || NOTIFICATION_INCLUDES}</dt>}
                  {!!subDeeds.length && (
                    <dd>{subDeeds.map((item) => <span key={item.name} className={styles.pill}>{item.name}</span>)}</dd>
                  )}
                  <dt>{recommendation.labels?.scale || NOTIFICATION_MEASURED_AS}</dt>
                  <dd>
                    {recommendation.scale.type === 'count'
                      ? <span className={styles.plain}>{NOTIFICATION_DAILY_COUNT}</span>
                      : scales.map((item) => <span key={item.name} className={styles.pill}>{item.name}</span>)}
                  </dd>
                </dl>
              )}

              <div className={styles.card__footer}>
                {recommendation && <p className={styles.card__note}>{NOTIFICATION_CUSTOM_NOTE}</p>}
                <div className={styles.card__actions}>
                <Button
                  shadow={false}
                  type='button'
                  disabled={isAdding}
                  variant={ButtonVariant.secondary}
                  className={clsx(styles.action, styles.action__secondary)}
                  onClick={() => dismiss(notification.id)}
                >
                  {NOTIFICATION_DISMISS_CTA}
                </Button>
                {recommendation && (
                  <Button
                    shadow={false}
                    type='button'
                    disabled={isAdding}
                    variant={ButtonVariant.primary}
                    className={clsx(styles.action, styles.action__primary)}
                    onClick={() => handleAdd(notification.id, recommendation)}
                  >
                    {isAdding ? NOTIFICATION_ADDING : NOTIFICATION_ADD_DEED_CTA}
                  </Button>
                )}
              </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
