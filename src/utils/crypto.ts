import { scryptAsync } from '@noble/hashes/scrypt.js';

const SCRYPT_N = 2 ** 16;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LEN = 32;
const IV_LEN = 12;
const TAG_LEN = 16;
const SALT_LEN = 16;
const MASTER_KEY_LEN = 32;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const toBase64 = (bytes: Uint8Array): string => {
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
};

const fromBase64 = (value: string): Uint8Array<ArrayBuffer> => {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
};

const importKey = (raw: Uint8Array<ArrayBuffer>, usage: KeyUsage): Promise<CryptoKey> =>
  crypto.subtle.importKey('raw', raw, 'AES-GCM', false, [usage]);

// Packed layout (matches the backend): IV (12) || tag (16) || ciphertext.
// Web Crypto works with ciphertext || tag, so the tag is moved on the way in and out.
const decryptPacked = async (key: Uint8Array<ArrayBuffer>, packed: Uint8Array<ArrayBuffer>): Promise<Uint8Array> => {
  if (packed.length < IV_LEN + TAG_LEN) {
    throw new Error('Ciphertext too short.');
  }
  const iv = packed.slice(0, IV_LEN);
  const tag = packed.slice(IV_LEN, IV_LEN + TAG_LEN);
  const body = packed.slice(IV_LEN + TAG_LEN);
  const combined = new Uint8Array(body.length + TAG_LEN);
  combined.set(body);
  combined.set(tag, body.length);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv, tagLength: TAG_LEN * 8 }, await importKey(key, 'decrypt'), combined);
  return new Uint8Array(plain);
};

const encryptPacked = async (key: Uint8Array<ArrayBuffer>, plain: Uint8Array<ArrayBuffer>): Promise<Uint8Array> => {
  const iv = crypto.getRandomValues(new Uint8Array(IV_LEN));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, tagLength: TAG_LEN * 8 }, await importKey(key, 'encrypt'), plain));
  const body = sealed.slice(0, sealed.length - TAG_LEN);
  const tag = sealed.slice(sealed.length - TAG_LEN);
  const packed = new Uint8Array(IV_LEN + TAG_LEN + body.length);
  packed.set(iv);
  packed.set(tag, IV_LEN);
  packed.set(body, IV_LEN + TAG_LEN);
  return packed;
};

const deriveKey = async (secret: string, salt: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> =>
  new Uint8Array(await scryptAsync(encoder.encode(secret), salt, { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P, dkLen: KEY_LEN }));

export const createMasterKey = (): string => toBase64(crypto.getRandomValues(new Uint8Array(MASTER_KEY_LEN)));

// Locks the master key with a password or recovery key, so the server only ever stores the locked copy.
export const wrapMasterKey = async (secret: string, masterKey: string): Promise<{ salt: string; iv: string; wrappedKey: string }> => {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LEN));
  const packed = await encryptPacked(await deriveKey(secret, salt), fromBase64(masterKey));
  return {
    salt: toBase64(salt),
    iv: toBase64(packed.slice(0, IV_LEN)),
    wrappedKey: toBase64(packed.slice(IV_LEN))
  };
};

export const unwrapMasterKey = async (password: string, keySalt: string, keyIv: string, encryptedMasterKey: string): Promise<string> => {
  const kek = await deriveKey(password, fromBase64(keySalt));
  const wrapped = new Uint8Array([...fromBase64(keyIv), ...fromBase64(encryptedMasterKey)]);
  const masterKey = await decryptPacked(kek, wrapped);
  return toBase64(masterKey);
};

export const encryptText = async (masterKey: string, plaintext: string): Promise<string> =>
  toBase64(await encryptPacked(fromBase64(masterKey), encoder.encode(plaintext)));

export const decryptText = async (masterKey: string, packed: string): Promise<string> =>
  decoder.decode(await decryptPacked(fromBase64(masterKey), fromBase64(packed)));
