import styles from './notifications.module.css';
import { PLACEHOLDERS } from '@/constants/placeholders';
import Button from '@/components/primitive/button/Button';
import { ButtonVariant } from '@/constants/enums';
import { getPushPermission, useEnablePush, useGetPushSubscribed } from '@/hooks/notifications/push';

// Asks once, and only on a click. It disappears when this device is subscribed or the browser does not support push.
export default function PushPrompt() {
  const { mutate: enable, isPending, isError } = useEnablePush();
  const { data: isSubscribed, isSuccess } = useGetPushSubscribed();
  const { PUSH_PROMPT_TEXT, PUSH_PROMPT_CTA, PUSH_PROMPT_TURNING_ON, PUSH_PROMPT_BLOCKED, PUSH_PROMPT_FAILED } = PLACEHOLDERS;
  const permission = getPushPermission();

  if (permission === 'unsupported' || !isSuccess || isSubscribed) return null;

  if (permission === 'denied') {
    return (
      <div className={styles.push__prompt}>
        <p className={styles.push__text}>{PUSH_PROMPT_BLOCKED}</p>
      </div>
    );
  }

  return (
    <div className={styles.push__prompt}>
      <p className={styles.push__text}>{isError ? PUSH_PROMPT_FAILED : PUSH_PROMPT_TEXT}</p>
      <div className={styles.card__actions}>
        <Button
          shadow={false}
          type='button'
          disabled={isPending}
          onClick={() => enable()}
          variant={ButtonVariant.primary}
          className={`${styles.action} ${styles.action__primary}`}
        >
          {isPending ? PUSH_PROMPT_TURNING_ON : PUSH_PROMPT_CTA}
        </Button>
      </div>
    </div>
  );
}
