/** Browser-tab session flag — cleared when browser closes */
const SESSION_ACTIVE_KEY = 'ccc_session_active';

const USER_TOKEN_KEY = 'ccc_auth_token';
const ADMIN_TOKEN_KEY = 'ccc_admin_auth_token';
const REMEMBER_USER_KEY = 'ccc_remember_user';
const REMEMBER_ADMIN_KEY = 'ccc_remember_admin';

export const AUTH_SCOPE = {
  USER: 'user',
  ADMIN: 'admin',
};

const scopeKeys = (scope) => {
  const isAdmin = scope === AUTH_SCOPE.ADMIN;
  return {
    tokenKey: isAdmin ? ADMIN_TOKEN_KEY : USER_TOKEN_KEY,
    rememberKey: isAdmin ? REMEMBER_ADMIN_KEY : REMEMBER_USER_KEY,
  };
};

export const isRememberEnabled = (scope = AUTH_SCOPE.USER) => {
  const { rememberKey } = scopeKeys(scope);
  return localStorage.getItem(rememberKey) === 'true';
};

export const hasActiveSession = () => sessionStorage.getItem(SESSION_ACTIVE_KEY) === '1';

export const markSessionActive = () => {
  sessionStorage.setItem(SESSION_ACTIVE_KEY, '1');
};

export const clearSessionActive = () => {
  sessionStorage.removeItem(SESSION_ACTIVE_KEY);
};

/** Token for API calls — prefers scope by current route */
export const getAuthToken = (scope) => {
  if (scope) {
    const { tokenKey, rememberKey } = scopeKeys(scope);
    const fromSession = sessionStorage.getItem(tokenKey);
    if (fromSession) return fromSession;
    if (localStorage.getItem(rememberKey) === 'true') {
      return localStorage.getItem(tokenKey);
    }
    return null;
  }

  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
    return getAuthToken(AUTH_SCOPE.ADMIN) || getAuthToken(AUTH_SCOPE.USER);
  }
  return getAuthToken(AUTH_SCOPE.USER) || getAuthToken(AUTH_SCOPE.ADMIN);
};

export const setAuthToken = (token, { scope = AUTH_SCOPE.USER, remember = false } = {}) => {
  if (!token) return;

  const { tokenKey, rememberKey } = scopeKeys(scope);

  sessionStorage.setItem(tokenKey, token);
  markSessionActive();

  if (remember) {
    localStorage.setItem(tokenKey, token);
    localStorage.setItem(rememberKey, 'true');
  } else {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(rememberKey);
  }
};

export const clearAuthToken = (scope = 'both') => {
  if (scope === 'both' || scope === AUTH_SCOPE.USER) {
    sessionStorage.removeItem(USER_TOKEN_KEY);
    localStorage.removeItem(USER_TOKEN_KEY);
    localStorage.removeItem(REMEMBER_USER_KEY);
  }
  if (scope === 'both' || scope === AUTH_SCOPE.ADMIN) {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(REMEMBER_ADMIN_KEY);
  }
  clearSessionActive();
};

export const getSessionMeta = () => ({
  active: hasActiveSession(),
  rememberUser: isRememberEnabled(AUTH_SCOPE.USER),
  rememberAdmin: isRememberEnabled(AUTH_SCOPE.ADMIN),
  hasUserToken: Boolean(getAuthToken(AUTH_SCOPE.USER)),
  hasAdminToken: Boolean(getAuthToken(AUTH_SCOPE.ADMIN)),
});
