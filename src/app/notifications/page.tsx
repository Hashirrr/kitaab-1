'use client';

import clsx from 'clsx';
import dayjs from 'dayjs';
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { FaBell } from 'react-icons/fa';
import PushPrompt from './PushPrompt';
import NotificationSkeleton from './NotificationSkeleton';
import styles from './notifications.module.css';
import { PLACEHOLDERS } from '@/constants/placeholders';
import { useAppDispatch } from '@/store/hooks';
import { openSnackbar } from '@/store/slices/uiSlice';
import Button from '@/components/primitive/button/Button';
import { ButtonVariant, DeedCategory, SnackbarVariant } from '@/constants/enums';
import { DeedRecommendationData } from '@/hooks/notifications/interface';
import { useSameAsYesterday } from '@/hooks/records/hook';
import { useAddRecommendedDeed, useDismissNotification, useGetNotifications, useMarkNotificationsRead, useOwnedDeeds } from '@/hooks/notifications/hook';

export default function Notifications() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { mutate: dismiss } = useDismissNotification();
  const { mutate: copyYesterday, isPending: isCopying } = useSameAsYesterday();
  const { mutate: addDeed, variables, isPending } = useAddRecommendedDeed();
  const hasMarkedRead = useRef(false);
  const { mutate: markRead } = useMarkNotificationsRead();
  const { data: notifications, isSuccess, isError } = useGetNotifications();
  const hasUnread = !!notifications?.some((notification) => !notification.read_at);
  const categories = [...new Set((notifications ?? []).flatMap((notification) => notification.type === 'deed_recommendation' ? [(notification.data as unknown as DeedRecommendationData).category] : []))];
  const { isReady: isOwnedDeedsReady, hasDeed } = useOwnedDeeds(categories);

  // Opening the page marks what is listed as read, once per visit.
  useEffect(() => {
    if (!hasUnread || hasMarkedRead.current) return;
    hasMarkedRead.current = true;
    markRead();
  }, [hasUnread, markRead]);
  const {
    NOTIFICATION_ADDING,
    NOTIFICATION_ALREADY_ADDED_CTA,
    NOTIFICATION_ALREADY_HAVE,
    NOTIFICATION_INCLUDES,
    NOTIFICATION_DEED_TYPE,
    NOTIFICATION_BADGE_RECOMMENDATION,
    NOTIFICATION_BADGE_REMINDER,
    NOTIFICATION_BADGE_SUPPORT,
    NOTIFICATION_SUPPORT_OPEN_CTA,
    NOTIFICATION_SUPPORT_NEW_COUNT,
    NOTIFICATION_SAME_AS_YESTERDAY_CTA,
    NOTIFICATION_SAME_AS_YESTERDAY_COPYING,
    SAME_AS_YESTERDAY_DONE,
    SAME_AS_YESTERDAY_NOTHING,
    SAME_AS_YESTERDAY_FAILED,
    NOTIFICATION_REMINDER_DISMISS_CTA,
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

  const handleSameAsYesterday = (id: string) => {
    copyYesterday(undefined, {
      onSuccess: (copied) => {
        dismiss(id);
        dispatch(openSnackbar({ message: copied ? SAME_AS_YESTERDAY_DONE : SAME_AS_YESTERDAY_NOTHING, variant: SnackbarVariant.success }));
      },
      onError: () => dispatch(openSnackbar({ message: SAME_AS_YESTERDAY_FAILED, variant: SnackbarVariant.error }))
    });
  };

  const handleAdd = (id: string, data: DeedRecommendationData) => {
    addDeed({ id, data }, {
      onSuccess: (wasAdded) => dispatch(openSnackbar({ message: `${data.deed.name} ${wasAdded ? NOTIFICATION_DEED_ADDED : NOTIFICATION_ALREADY_HAVE}`, variant: SnackbarVariant.success })),
      onError: () => dispatch(openSnackbar({ message: NOTIFICATION_DEED_ADD_FAILED, variant: SnackbarVariant.error }))
    });
  };

  // The placeholder is the same on the server and in the browser, so the first paint matches.
  if (!isSuccess && !isError) return <NotificationSkeleton />;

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
          const isReminder = notification.type === 'daily_reminder';
          const isSupport = notification.type === 'unread_support_message';
          const supportCount = Number((notification.data as { unread_count?: number } | null)?.unread_count ?? 1);
          const subDeeds = recommendation?.deed.children ?? [];
          const scales = recommendation?.scale.items ?? [];
          const isAlreadyAdded = !!recommendation && hasDeed(recommendation.category, recommendation.deed.name);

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
                  {isReminder && <span className={styles.badge}>{NOTIFICATION_BADGE_REMINDER}</span>}
                  {isSupport && <span className={styles.badge}>{supportCount > 1 ? `${supportCount} ${NOTIFICATION_SUPPORT_NEW_COUNT}` : NOTIFICATION_BADGE_SUPPORT}</span>}
                </div>
                {notification.description && <p className={styles.card__description}>{notification.description}</p>}
                {!isReminder && !isSupport && <hr className={styles.fading__line} />}
              </div>

              {recommendation && (
                <dl className={styles.key__values}>
                  <dt>{NOTIFICATION_DEED_TYPE}</dt>
                  <dd><span className={styles.pill}>{recommendation.category === 'saiyyiaat' ? DeedCategory.sayyiaat : DeedCategory.hasanaat}</span></dd>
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
                {isReminder && <time className={clsx(styles.badge, styles.card__date)} dateTime={notification.created_at}><span className={styles.date__long}>{dayjs(notification.created_at).format('DD MMM YYYY')}</span><span className={styles.date__short}>{dayjs(notification.created_at).format('DD-MM-YY')}</span></time>}
                <div className={styles.card__actions}>
                {isSupport ? (
                  <>
                    <Button
                      shadow={false}
                      type='button'
                      variant={ButtonVariant.secondary}
                      className={clsx(styles.action, styles.action__secondary)}
                      onClick={() => dismiss(notification.id)}
                    >
                      {NOTIFICATION_REMINDER_DISMISS_CTA}
                    </Button>
                    <Button
                      shadow={false}
                      type='button'
                      variant={ButtonVariant.primary}
                      className={clsx(styles.action, styles.action__primary)}
                      onClick={() => router.push('/support')}
                    >
                      {NOTIFICATION_SUPPORT_OPEN_CTA}
                    </Button>
                  </>
                ) : isReminder ? (
                  <>
                    <Button
                      shadow={false}
                      type='button'
                      variant={ButtonVariant.secondary}
                      className={clsx(styles.action, styles.action__secondary)}
                      onClick={() => dismiss(notification.id)}
                    >
                      {NOTIFICATION_REMINDER_DISMISS_CTA}
                    </Button>
                    <Button
                      shadow={false}
                      type='button'
                      variant={ButtonVariant.primary}
                      className={clsx(styles.action, styles.action__primary)}
                      disabled={isCopying}
                      onClick={() => handleSameAsYesterday(notification.id)}
                    >
                      {isCopying ? NOTIFICATION_SAME_AS_YESTERDAY_COPYING : NOTIFICATION_SAME_AS_YESTERDAY_CTA}
                    </Button>
                  </>
                ) : isAlreadyAdded ? (
                  <Button
                    shadow={false}
                    type='button'
                    variant={ButtonVariant.secondary}
                    onClick={() => dismiss(notification.id)}
                    className={clsx(styles.action, styles.action__secondary)}
                  >
                    {NOTIFICATION_ALREADY_ADDED_CTA}
                  </Button>
                ) : (
                  <>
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
                        disabled={isAdding || !isOwnedDeedsReady(recommendation.category)}
                        variant={ButtonVariant.primary}
                        className={clsx(styles.action, styles.action__primary)}
                        onClick={() => handleAdd(notification.id, recommendation)}
                      >
                        {isAdding ? NOTIFICATION_ADDING : NOTIFICATION_ADD_DEED_CTA}
                      </Button>
                    )}
                  </>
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
