import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  apiRequest,
  clearStoredTokens,
  getStoredToken,
  setStoredTokens,
} from '../services/api';
import { AuthUser, InternProfile } from '../types';

const USER_CACHE_KEY = 'eds_user_cache';

function readCachedUser(): AuthUser | null {
  try {
    const token = getStoredToken();
    if (!token) return null;
    const raw = localStorage.getItem(USER_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

function writeCachedUser(user: AuthUser | null): void {
  try {
    if (user) {
      localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_CACHE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

interface AuthContextValue {
  user: AuthUser | null;
  internProfile: InternProfile | null;
  mentorProfile: Record<string, unknown> | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialUser = readCachedUser();
  const [user, setUser] = useState<AuthUser | null>(initialUser);
  const [internProfile, setInternProfile] = useState<InternProfile | null>(null);
  const [mentorProfile, setMentorProfile] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState<boolean>(() => Boolean(getStoredToken()) && !initialUser);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      writeCachedUser(null);
      setUser(null);
      setInternProfile(null);
      setMentorProfile(null);
      setLoading(false);
      return;
    }

    try {
      const res = await apiRequest<{
        data: {
          user: AuthUser;
          internProfile: InternProfile | null;
          mentorProfile: Record<string, unknown> | null;
        };
      }>('/auth/me');
      writeCachedUser(res.data.user);
      setUser(res.data.user);
      setInternProfile(res.data.internProfile);
      setMentorProfile(res.data.mentorProfile);
    } catch {
      clearStoredTokens();
      writeCachedUser(null);
      setUser(null);
      setInternProfile(null);
      setMentorProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string): Promise<AuthUser> => {
    const res = await apiRequest<{
      data: {
        accessToken: string;
        refreshToken: string;
        user: AuthUser;
        internProfile: InternProfile | null;
        mentorProfile: Record<string, unknown> | null;
      };
    }>('/auth/login', {
      method: 'POST',
      skipAuthRefresh: true,
      body: JSON.stringify({ email, password }),
    });

    setStoredTokens(res.data.accessToken, res.data.refreshToken);
    writeCachedUser(res.data.user);
    setUser(res.data.user);
    setInternProfile(res.data.internProfile);
    setMentorProfile(res.data.mentorProfile);
    return res.data.user;
  };

  const logout = async (): Promise<void> => {
    try {
      await apiRequest('/auth/logout', { method: 'POST', skipAuthRefresh: true });
    } catch {
      // Ignore logout network error when clearing client session
    } finally {
      clearStoredTokens();
      writeCachedUser(null);
      setUser(null);
      setInternProfile(null);
      setMentorProfile(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        internProfile,
        mentorProfile,
        loading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
