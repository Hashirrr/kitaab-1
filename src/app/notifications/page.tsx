'use client';

import { FaBell } from 'react-icons/fa';
import styles from './notifications.module.css';
import { PLACEHOLDERS } from '@/constants/placeholders';
import { useAppDispatch } from '@/store/hooks';
import { openSnackbar } from '@/store/slices/uiSlice';
import Button from '@/components/primitive/button/Button';
import { ButtonVariant, SnackbarVariant } from '@/constants/enums';
import { DeedRecommendationData } from '@/hooks/notifications/interface';
import { useAddRecommendedDeed, useDismissNotification, useGetNotifications } from '@/hooks/notifications/hook';

export default function Notifications() {
  const dispatch = useAppDispatch();
  const { mutate: dismiss } = useDismissNotification();
  const { mutate: addDeed, variables, isPending } = useAddRecommendedDeed();
  const { data: notifications, isSuccess, isError } = useGetNotifications();
  const {
    NOTIFICATION_ADDING,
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
    );
  }

  return (
    <div className={styles.list__container}>
      <ul className={styles.list}>
        {notifications.map((notification) => {
          const isAdding = isPending && variables?.id === notification.id;
          const isRecommendation = notification.type === 'deed_recommendation' && notification.data;

          return (
            <li key={notification.id} className={styles.card}>
              <div className={styles.card__text}>
                <h3 className={styles.card__title}>
                  {!notification.read_at && <span className={styles.unread__dot} aria-label='Unread' />}
                  {notification.title}
                </h3>
                <p className={styles.card__description}>{notification.description}</p>
              </div>
              <div className={styles.card__actions}>
                {isRecommendation && (
                  <Button
                    type='button'
                    disabled={isAdding}
                    variant={ButtonVariant.primary}
                    onClick={() => handleAdd(notification.id, notification.data as unknown as DeedRecommendationData)}
                  >
                    {isAdding ? NOTIFICATION_ADDING : NOTIFICATION_ADD_DEED_CTA}
                  </Button>
                )}
                <Button
                  type='button'
                  disabled={isAdding}
                  variant={ButtonVariant.secondary}
                  onClick={() => dismiss(notification.id)}
                >
                  {NOTIFICATION_DISMISS_CTA}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
