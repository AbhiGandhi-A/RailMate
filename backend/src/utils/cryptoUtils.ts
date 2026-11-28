import crypto from 'crypto';

export const cryptoRandomString = (length = 8): string => {
  return crypto.randomBytes(length).toString('hex').slice(0, length);
};

export const hashPassword = (password: string, salt = 'railmate_secret_salt_2026'): string => {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
};

export const verifyPassword = (password: string, hash: string, salt = 'railmate_secret_salt_2026'): boolean => {
  const newHash = hashPassword(password, salt);
  return crypto.timingSafeEqual(Buffer.from(newHash), Buffer.from(hash));
};

export const maskSecretKey = (key: string): string => {
  if (!key || key.length < 8) return '****';
  return `${key.slice(0, 4)}****${key.slice(-4)}`;
};
