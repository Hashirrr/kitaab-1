import { LocalStorage, SessionStorage } from '@/constants/enums';

export const getMasterKey = (): string | null => localStorage.getItem(LocalStorage.master_key);

export const setMasterKey = (masterKey: string): void => localStorage.setItem(LocalStorage.master_key, masterKey);

export const setPendingPassword = (password: string): void => sessionStorage.setItem(SessionStorage.pending_password, password);

export const getPendingPassword = (): string | null => sessionStorage.getItem(SessionStorage.pending_password);

export const clearPendingPassword = (): void => sessionStorage.removeItem(SessionStorage.pending_password);

// When a session ends on a page, keep that page so signing in again brings the user back to it (a tapped push notification, for example).
export const rememberReturnPath = (): void => {
  const { pathname, search } = window.location;
  if (pathname === '/' || pathname.startsWith('/auth')) return;
  sessionStorage.setItem(SessionStorage.return_to, `${pathname}${search}`);
};

// Only paths inside Kitaab are accepted, so a saved value can never send the user to another site.
export const takeReturnPath = (): string | null => {
  const path = sessionStorage.getItem(SessionStorage.return_to);
  sessionStorage.removeItem(SessionStorage.return_to);
  return path && path.startsWith('/') && !path.startsWith('//') && !path.startsWith('/auth') ? path : null;
};

export const clearUserSession = (): void => {
  localStorage.removeItem(LocalStorage.access_token);
  localStorage.removeItem(LocalStorage.master_key);
  clearPendingPassword();
};
