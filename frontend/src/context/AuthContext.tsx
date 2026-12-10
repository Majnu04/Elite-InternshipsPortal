import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  apiRequest,
  clearStoredTokens,
  getStoredToken,
  setStoredTokens,
} from '../services/api';
import { AuthUser, InternProfile } from '../types';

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
  const [user, setUser] = useState<AuthUser | null>(null);
  const [internProfile, setInternProfile] = useState<InternProfile | null>(null);
  const [mentorProfile, setMentorProfile] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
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
      setUser(res.data.user);
      setInternProfile(res.data.internProfile);
      setMentorProfile(res.data.mentorProfile);
    } catch {
      clearStoredTokens();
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
