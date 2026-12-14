/**
 * Dono dos dados guardados. O app não tem mais perfis: tudo fica sob este nome fixo.
 * As chaves continuam com o sufixo do dono para reaproveitar o formato antigo.
 */
export const LOCAL_USER = 'local';

/** Chaves da época dos perfis. Só são lidas pela migração e apagadas depois dela. */
export const USER_CRED_KEY = 'userCredentials';
export const AUTH_KEY = 'isLoggedIn';
export const PROFILES_KEY = 'myMercProfilesList';

export const getSavedKey = (user: string) => {
  const sanitized = (user || 'default').toLowerCase().replace(/[^a-z0-9]/g, '');
  return `savedPurchases${sanitized}`;
};

export const getActiveListKey = (user: string) => {
  const sanitized = (user || 'default').toLowerCase().replace(/[^a-z0-9]/g, '');
  return `activeList${sanitized}`;
};

export const getQuickListsKey = (user: string) => {
  const sanitized = (user || 'default').toLowerCase().replace(/[^a-z0-9]/g, '');
  return `quickLists${sanitized}`;
};

export const getHistoryKey = (user: string) => {
  const sanitized = (user || 'default').toLowerCase().replace(/[^a-z0-9]/g, '');
  return `itemHistory${sanitized}`;
};

export const getShoppingSessionKey = (user: string) => {
  const sanitized = (user || 'default').toLowerCase().replace(/[^a-z0-9]/g, '');
  return `shoppingSession${sanitized}`;
};

export const getBannerStateKey = (user: string) => {
  const sanitized = (user || 'default').toLowerCase().replace(/[^a-z0-9]/g, '');
  return `bannerState${sanitized}`;
};

export const getPurchaseHistoryKey = (user: string) => {
  const sanitized = (user || 'default').toLowerCase().replace(/[^a-z0-9]/g, '');
  return `purchaseHistory${sanitized}`;
};

export const SETTINGS_GLOBAL_KEY = 'settings_global';

export const formatDecimal = (val: string | number) => {
  if (typeof val === 'number') return Number.isFinite(val) ? val.toFixed(2) : '0.00';
  if (!val) return '0.00';
  const num = parseFloat(val.replace(',', '.'));
  return isNaN(num) ? '0.00' : num.toFixed(2);
};

export const normalizeString = (str: string) => {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
};