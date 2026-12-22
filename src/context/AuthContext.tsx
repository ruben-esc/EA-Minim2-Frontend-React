import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { request, setAccessToken, setOnSessionExpired } from '../services/http';
import {
  initKeycloak,
  keycloak,
  loginWithKeycloak,
  logoutFromKeycloak,
  refreshKeycloakToken,
  registerWithKeycloak,
} from '../services/keycloak';
import type { User } from '../models';

interface AuthState {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  canPublishActivities: boolean;
  login: (redirectPath?: string) => Promise<void>;
  register: (redirectPath?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // true mientras se restaura la sesión

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const response = await request<{ user: User }>('/users/me');
    setUser(response.user);
  }, []);

  useEffect(() => {
    setOnSessionExpired(clearSession);

    keycloak.onTokenExpired = () => {
      void refreshKeycloakToken(30).then((token) => {
        if (token) {
          setAccessToken(token);
        } else {
          clearSession();
        }
      });
    };

    (async () => {
      try {
        const authenticated = await initKeycloak();
        if (authenticated && keycloak.token) {
          setAccessToken(keycloak.token);
          const response = await request<{ user: User }>('/users/me');
          setUser(response.user);
        }
      } catch (error) {
        console.error('ERROR restaurando sesión con Keycloak:', error);
        clearSession();
      } finally {
        setLoading(false);
      }
    })();
  }, [clearSession]);

  const login = async (redirectPath = '/') => {
    await loginWithKeycloak(redirectPath);
  };

  const register = async (redirectPath = '/') => {
    await registerWithKeycloak(redirectPath);
  };

  const logout = async () => {
    clearSession();
    if (keycloak.authenticated) {
      await logoutFromKeycloak();
    }
  };

  const value: AuthState = {
    user,
    loading,
    login,
    register,
    logout,
    refreshProfile,
    isAdmin: user?.role === 'ADMIN',
    canPublishActivities: Boolean(user),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
