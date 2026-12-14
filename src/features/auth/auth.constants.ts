export const GOOGLE_CLIENT_ID: string = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
export const SAVED_EMAIL_STORAGE_KEY = 'aumo_saved_email';
export const DEFAULT_REDIRECT_PATH = '/home';
export const RATE_LIMIT_LOCK_SECONDS = 60;
export const ACCESS_TOKEN_KEY = 'access_token';
export const TOKEN_EXPIRATION_DAYS = 30;
export const TOKEN_EXPIRATION_MS = TOKEN_EXPIRATION_DAYS * 24 * 60 * 60 * 1000;
export const TOKEN_EXPIRATION_SECONDS = TOKEN_EXPIRATION_DAYS * 24 * 60 * 60;
