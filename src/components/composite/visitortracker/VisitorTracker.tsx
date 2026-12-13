'use client';

import api from '@/hooks/axios';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { ENDPOINTS } from '@/constants/endpoints';
import { LocalStorage, SessionStorage } from '@/constants/enums';

type DeviceType = 'desktop' | 'tablet' | 'mobile';

const readCount = (storage: Storage, key: string): number => Number(storage.getItem(key)) || 0;

const addCount = (storage: Storage, key: string, amount: number): void => {
  storage.setItem(key, String(Math.max(readCount(storage, key) + amount, 0)));
};

const randomHex = (bytes: number): string => {
  const values = crypto.getRandomValues(new Uint8Array(bytes));
  return Array.from(values, (value) => value.toString(16).padStart(2, '0')).join('');
};

const getAnonymousId = (): string => {
  const existing = localStorage.getItem(LocalStorage.anonymous_id);
  if (existing) {
    return existing;
  }
  const created = randomHex(8);
  localStorage.setItem(LocalStorage.anonymous_id, created);
  return created;
};

const getDeviceType = (): DeviceType => {
  const agent = navigator.userAgent;
  if (/ipad|tablet/i.test(agent) || (/android/i.test(agent) && !/mobile/i.test(agent))) {
    return 'tablet';
  }
  return /mobi|iphone|android/i.test(agent) ? 'mobile' : 'desktop';
};

// A session ends when the tab closes and sessionStorage is wiped, so on hide the
// session counts move to localStorage and are sent when the next session opens.
const moveSessionCountsToPending = (): void => {
  const clicks = readCount(sessionStorage, SessionStorage.clicks);
  const navigations = readCount(sessionStorage, SessionStorage.navigations);
  if (clicks) {
    addCount(localStorage, LocalStorage.pending_clicks, clicks);
    sessionStorage.setItem(SessionStorage.clicks, '0');
  }
  if (navigations) {
    addCount(localStorage, LocalStorage.pending_navigations, navigations);
    sessionStorage.setItem(SessionStorage.navigations, '0');
  }
};

// Registers the visitor with the backend. The session only counts as started once the call
// succeeds, so a failed call (offline, wrong API URL, CORS) is retried on the next page change
// and the visitor row exists before login or signup needs it.
let trackingInFlight = false;

const startSession = (): void => {
  if (sessionStorage.getItem(SessionStorage.session_id) || trackingInFlight) return;
  trackingInFlight = true;
  const clicks = readCount(localStorage, LocalStorage.pending_clicks);
  const navigations = readCount(localStorage, LocalStorage.pending_navigations);
  api.post(ENDPOINTS.track_visitor, {
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    anonymous_id: getAnonymousId(),
    device_type: getDeviceType(),
    clicks,
    navigations
  })
    .then(() => {
      sessionStorage.setItem(SessionStorage.session_id, randomHex(8));
      sessionStorage.setItem(SessionStorage.clicks, '0');
      sessionStorage.setItem(SessionStorage.navigations, '0');
      addCount(localStorage, LocalStorage.pending_clicks, -clicks);
      addCount(localStorage, LocalStorage.pending_navigations, -navigations);
    })
    .catch(() => undefined)
    .finally(() => { trackingInFlight = false; });
};

export default function VisitorTracker() {
  const pathname = usePathname();
  const previousPath = useRef<string | null>(null);

  useEffect(() => {
    const onClick = () => addCount(sessionStorage, SessionStorage.clicks, 1);
    const onHide = () => {
      if (document.visibilityState === 'hidden') {
        moveSessionCountsToPending();
      }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', moveSessionCountsToPending);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', moveSessionCountsToPending);
    };
  }, []);

  useEffect(() => {
    startSession();
    if (previousPath.current !== null && previousPath.current !== pathname) {
      addCount(sessionStorage, SessionStorage.navigations, 1);
    }
    previousPath.current = pathname;
  }, [pathname]);

  return null;
}
