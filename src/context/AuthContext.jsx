import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';
import {
  setAuthToken,
  clearAuthToken,
  AUTH_SCOPE,
  hasActiveSession,
  isRememberEnabled,
  getSessionMeta,
  markSessionActive,
} from '../utils/authToken';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [session, setSession] = useState({
    isAuthenticated: false,
    role: null,
    rememberMe: false,
    scope: null,
  });

  const updateSessionState = useCallback((userData, scope = null) => {
    const meta = getSessionMeta();
    setSession({
      isAuthenticated: Boolean(userData),
      role: userData?.role || null,
      rememberMe: meta.rememberUser || meta.rememberAdmin,
      scope: scope || (userData?.role === 'admin' ? AUTH_SCOPE.ADMIN : AUTH_SCOPE.USER),
    });
  }, []);

  const clearClientAuth = useCallback((scope = 'both') => {
    clearAuthToken(scope);
    setUser(null);
    updateSessionState(null);
  }, [updateSessionState]);

  const restoreSession = useCallback(async () => {
    try {
      const response = await authAPI.getMe();
      if (response.data?.role) {
        setUser(response.data);
        markSessionActive();
        const scope =
          response.data.role === 'admin' ? AUTH_SCOPE.ADMIN : AUTH_SCOPE.USER;
        updateSessionState(response.data, scope);
        return;
      }
    } catch {
      /* cookie/session invalid */
    }

    const remember =
      isRememberEnabled(AUTH_SCOPE.USER) || isRememberEnabled(AUTH_SCOPE.ADMIN);

    if (!hasActiveSession() && !remember) {
      clearClientAuth('both');
      return;
    }

    clearClientAuth('both');
  }, [clearClientAuth, updateSessionState]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await restoreSession();
      setLoading(false);
    };
    init();

    const handleUnauthorized = () => {
      clearClientAuth('both');
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [restoreSession, clearClientAuth]);

  const login = async (email, password, rememberMe = false) => {
    try {
      setError(null);
      const response = await authAPI.login({ email, password, rememberMe });
      const data = response.data;

      if (data.requiresOTP) {
        return {
          success: true,
          requiresOTP: true,
          email: data.email,
          message: data.message || 'OTP sent to your email',
        };
      }

      const userData = data.user || data;

      if (userData?.role === 'admin') {
        return {
          success: false,
          error: 'Please use the Admin Portal to sign in.',
          adminOnly: true,
        };
      }

      if (userData?.token) {
        setAuthToken(userData.token, {
          scope: AUTH_SCOPE.USER,
          remember: rememberMe,
        });
      }
      setUser(userData);
      updateSessionState(userData, AUTH_SCOPE.USER);
      return { success: true, user: userData };
    } catch (err) {
      const data = err.response?.data;
      const message = data?.message || 'Login failed';
      if (data?.adminOnly) {
        return { success: false, error: message, adminOnly: true };
      }
      if (data?.requiresVerification) {
        return {
          success: false,
          requiresVerification: true,
          email: data.email,
          error: message,
        };
      }
      setError(message);
      return { success: false, error: message };
    }
  };

  const adminLogin = async (email, password) => {
    try {
      setError(null);
      clearAuthToken(AUTH_SCOPE.USER);

      const response = await authAPI.adminLogin({ email, password });
      const data = response.data;
      const userData = data.user;

      if (userData?.token) {
        setAuthToken(userData.token, { scope: AUTH_SCOPE.ADMIN, remember: false });
      }
      setUser(userData);
      updateSessionState(userData, AUTH_SCOPE.ADMIN);
      return { success: true, user: userData };
    } catch (err) {
      const data = err.response?.data;
      const message = data?.message || 'Admin login failed';
      setError(message);
      return { success: false, error: message };
    }
  };

  const verifyOTP = async (email, otp) => {
    try {
      setError(null);
      const response = await authAPI.verifyOTP({ email, otp });
      const userData = response.data;
      if (userData?.role === 'admin') {
        return {
          success: false,
          error: 'Please use the Admin Portal to sign in.',
          adminOnly: true,
        };
      }
      if (userData?.token) {
        setAuthToken(userData.token, { scope: AUTH_SCOPE.USER, remember: false });
      }
      setUser(userData);
      updateSessionState(userData, AUTH_SCOPE.USER);
      return { success: true, user: userData };
    } catch (err) {
      const message = err.response?.data?.message || 'OTP verification failed';
      setError(message);
      return { success: false, error: message };
    }
  };

  const verifyEmail = async (email, otp) => {
    try {
      setError(null);
      const response = await authAPI.verifyEmail({ email, otp });
      return { success: true, message: response.data.message };
    } catch (err) {
      const message = err.response?.data?.message || 'Email verification failed';
      return { success: false, error: message };
    }
  };

  const resendOTP = async (email) => {
    try {
      setError(null);
      const response = await authAPI.resendOTP({ email });
      return { success: true, message: response.data.message };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to resend OTP';
      return { success: false, error: message };
    }
  };

  const resendVerification = async (email) => {
    try {
      setError(null);
      const response = await authAPI.resendVerification({ email });
      return { success: true, message: response.data.message };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to resend verification code';
      return { success: false, error: message };
    }
  };

  const register = async (userData) => {
    try {
      setError(null);
      const response = await authAPI.register(userData);
      const data = response.data;

      if (data.requiresVerification) {
        return {
          success: true,
          requiresVerification: true,
          email: data.email,
          isPendingVerification: data.isPendingVerification,
        };
      }

      setUser(data);
      updateSessionState(data, AUTH_SCOPE.USER);
      return { success: true, user: data };
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed';
      setError(message);
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      clearClientAuth('both');
    }
  };

  const updateProfile = async (userData) => {
    try {
      const response = await authAPI.updateProfile(userData);
      const updatedUser = response.data;
      const scope = updatedUser?.role === 'admin' ? AUTH_SCOPE.ADMIN : AUTH_SCOPE.USER;
      if (updatedUser?.token) {
        setAuthToken(updatedUser.token, {
          scope,
          remember: isRememberEnabled(scope),
        });
      }
      let merged;
      setUser((prev) => {
        merged = { ...prev, ...updatedUser };
        return merged;
      });
      updateSessionState(merged, scope);
      return { success: true, user: updatedUser };
    } catch (err) {
      const message = err.response?.data?.message || 'Update failed';
      return { success: false, error: message };
    }
  };

  const syncUser = (userData) => {
    if (!userData) return;
    const scope = userData.role === 'admin' ? AUTH_SCOPE.ADMIN : AUTH_SCOPE.USER;
    if (userData.token) {
      setAuthToken(userData.token, {
        scope,
        remember: isRememberEnabled(scope),
      });
    }
    setUser((prev) => ({ ...prev, ...userData }));
    updateSessionState({ ...user, ...userData }, scope);
  };

  const isAdmin = () => user?.role === 'admin';
  const isAuthenticated = () => !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        login,
        adminLogin,
        verifyOTP,
        verifyEmail,
        resendOTP,
        resendVerification,
        logout,
        register,
        updateProfile,
        syncUser,
        loading,
        error,
        isAdmin,
        isAuthenticated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
