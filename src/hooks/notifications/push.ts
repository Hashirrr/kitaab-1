import axios from '../axios';
import { QUERY } from '@/constants/query';
import { ENDPOINTS } from '@/constants/endpoints';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const { push_subscriptions } = ENDPOINTS;
const SERVICE_WORKER_PATH = '/sw.js';
const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const SUBSCRIPTION_KEY = [QUERY.notifications, 'push-subscription'];

export type PushPermission = NotificationPermission | 'unsupported';

// iPhones only support push after Kitaab is added to the Home Screen, so there it reads as unsupported until then.
export const isPushSupported = (): boolean =>
  typeof window !== 'undefined' && !!PUBLIC_KEY && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

export const getPushPermission = (): PushPermission => (isPushSupported() ? Notification.permission : 'unsupported');

// The browser wants the public key as bytes, not as text.
const toKeyBytes = (base64Url: string): Uint8Array<ArrayBuffer> => {
  const padded = `${base64Url}${'='.repeat((4 - (base64Url.length % 4)) % 4)}`.replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let index = 0; index < raw.length; index += 1) bytes[index] = raw.charCodeAt(index);
  return bytes;
};

// The server accepts only the endpoint and the two keys, and rejects anything else the browser adds (such as expirationTime).
const saveSubscription = async (subscription: PushSubscription): Promise<void> => {
  const { endpoint, keys } = subscription.toJSON();
  await axios.post(push_subscriptions, { endpoint, keys });
};

const getSubscription = async (): Promise<PushSubscription | null> => {
  const registration = await navigator.serviceWorker.getRegistration(SERVICE_WORKER_PATH);
  return registration ? registration.pushManager.getSubscription() : null;
};

// Must be called from a click: browsers only show the permission question after a user action.
const enablePush = async (): Promise<void> => {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Permission was not granted');

  await navigator.serviceWorker.register(SERVICE_WORKER_PATH);
  const registration = await navigator.serviceWorker.ready;
  const subscription = (await registration.pushManager.getSubscription())
    ?? (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKeyBytes(PUBLIC_KEY as string) }));

  // Sent every time, so the server always has this device under the signed-in user.
  await saveSubscription(subscription);
};

// A subscription can exist in the browser without the server knowing it (for example after a failed save, or a different account
// signing in on this device). Saving it again is safe, and keeps the server in step with the browser.
export const useGetPushSubscribed = () => useQuery({
  enabled: isPushSupported(),
  queryKey: SUBSCRIPTION_KEY,
  queryFn: async () => {
    const subscription = await getSubscription();
    if (subscription) await saveSubscription(subscription);
    return !!subscription;
  }
});

export const useEnablePush = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: enablePush,
    onSettled: async () => await queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_KEY })
  });
};
