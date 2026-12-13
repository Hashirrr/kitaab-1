import { decryptText, encryptText } from './crypto';
import { getMasterKey } from './session';

export const MASTER_KEY_MISSING = 'Unable to encrypt your data. Please sign in again.';

const requireMasterKey = (): string => {
  const masterKey = getMasterKey();
  if (!masterKey) {
    throw new Error(MASTER_KEY_MISSING);
  }
  return masterKey;
};

export const encryptValue = (value: string): Promise<string> => encryptText(requireMasterKey(), value);

export const encryptOptional = async <T extends string | null | undefined>(value: T): Promise<T | string> =>
  value ? encryptValue(value) : value;

// Reads never fail the page: with no key, or a value that is not valid ciphertext
// (for example data saved before encryption was added), the stored value is returned as is.
export const decryptValue = async (value: string): Promise<string> => {
  const masterKey = getMasterKey();
  if (!masterKey || !value) {
    return value;
  }
  try {
    return await decryptText(masterKey, value);
  } catch {
    return value;
  }
};

export const decryptOptional = async <T extends string | null | undefined>(value: T): Promise<T | string> =>
  value ? decryptValue(value) : value;
