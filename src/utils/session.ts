import { LocalStorage, SessionStorage } from '@/constants/enums';

export const getMasterKey = (): string | null => localStorage.getItem(LocalStorage.master_key);

export const setMasterKey = (masterKey: string): void => localStorage.setItem(LocalStorage.master_key, masterKey);

export const setPendingPassword = (password: string): void => sessionStorage.setItem(SessionStorage.pending_password, password);

export const getPendingPassword = (): string | null => sessionStorage.getItem(SessionStorage.pending_password);

export const clearPendingPassword = (): void => sessionStorage.removeItem(SessionStorage.pending_password);

export const clearUserSession = (): void => {
  localStorage.removeItem(LocalStorage.access_token);
  localStorage.removeItem(LocalStorage.master_key);
  clearPendingPassword();
};
