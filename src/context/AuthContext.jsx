import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { superAdminApi, getApiConfig, setApiConfig } from '../services/api';

const AuthContext = createContext(undefined);

export function isSuperAdminUser(user) {
  if (!user || typeof user !== 'object') return false;
  return user.role === 'super_admin' && !user.clinicId;
}

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(getApiConfig().token));

  const restoreSession = useCallback(async () => {
    const { token } = getApiConfig();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return null;
    }

    setIsLoading(true);
    try {
      const me = await superAdminApi.getMe();
      setUser(me || null);
      return me || null;
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        setApiConfig({ token: '' });
      }
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const login = async ({ email, password }) => {
    const data = await superAdminApi.login({ email, password });
    let resolvedUser = data?.user || null;

    if (!resolvedUser && data?.token) {
      resolvedUser = await superAdminApi.getMe().catch(() => null);
    }

    setUser(resolvedUser);
    queryClient.invalidateQueries();
    return { ...data, user: resolvedUser };
  };

  const registerSuperAdmin = async (payload) => {
    const data = await superAdminApi.registerSuperAdmin(payload);
    const createdUser = data?.user || null;
    const returnedToken = data?.token || null;
    const hasExistingSession = Boolean(getApiConfig().token && user);

    if (!hasExistingSession && returnedToken) {
      setApiConfig({ token: returnedToken });
      let resolvedUser = createdUser;
      if (!resolvedUser) {
        resolvedUser = await superAdminApi.getMe().catch(() => null);
      }
      setUser(resolvedUser);
      queryClient.invalidateQueries();
      return { ...data, user: resolvedUser, autoSignedIn: true };
    }

    return { ...data, user: createdUser, autoSignedIn: false };
  };

  const logout = async () => {
    await superAdminApi.logout();
    setUser(null);
    queryClient.clear();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user && getApiConfig().token),
        isSuperAdmin: isSuperAdminUser(user),
        login,
        registerSuperAdmin,
        logout,
        restoreSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
