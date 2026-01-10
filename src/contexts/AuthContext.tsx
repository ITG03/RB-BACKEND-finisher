import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';

interface User {
  id: string;
  email: string;
  full_name?: string;
  address?: string;
  photo_url?: string;
  is_admin?: number;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  token: string | null;
  signUp: (email: string, password: string, fullName: string, address?: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (data: { full_name?: string; address?: string; photo_url?: string }) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    // Restore session from localStorage on mount
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        setIsAdmin(Boolean(parsedUser.is_admin));
      } catch (err) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const updateProfile = useCallback((data: { full_name?: string; address?: string; photo_url?: string }) => {
    setUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, ...data };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const signUp = useCallback(async (email: string, password: string, fullName: string, address?: string) => {
    const res = await fetch(`${API}/api/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, full_name: fullName, address }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Signup failed');
    }
    const { user: newUser, token: newToken } = await res.json();
    setUser(newUser);
    setToken(newToken);
    setIsAdmin(Boolean(newUser.is_admin));
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
  }, [API]);

  const signIn = useCallback(async (email: string, password: string) => {
    const res = await fetch(`${API}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Login failed');
    }
    const { user: newUser, token: newToken } = await res.json();
    setUser(newUser);
    setToken(newToken);
    setIsAdmin(Boolean(newUser.is_admin));
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
  }, [API]);

  const signOut = useCallback(async () => {
    setUser(null);
    setToken(null);
    setIsAdmin(false);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, isAdmin, signUp, signIn, signOut, updateProfile }),
    [user, token, loading, isAdmin, signUp, signIn, signOut, updateProfile]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
