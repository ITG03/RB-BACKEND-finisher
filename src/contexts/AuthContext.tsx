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
    // Validate inputs
    if (!email || !email.trim()) {
      throw new Error('Email is required');
    }
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }
    if (!fullName || !fullName.trim()) {
      throw new Error('Full name is required');
    }

    // Set timeout for signup request
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
    
    try {
      const requestBody = JSON.stringify({ 
        email: email.trim(), 
        password, 
        full_name: fullName.trim(), 
        address: address?.trim() || null 
      });

      const res = await fetch(`${API}/api/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: requestBody,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      
      if (!res.ok) {
        let errorMsg = 'Signup failed';
        try {
          const err = await res.json();
          errorMsg = err.error || err.message || errorMsg;
        } catch {
          errorMsg = `Signup failed with status ${res.status}. Please check your information and try again.`;
        }
        throw new Error(errorMsg);
      }

      const data = await res.json();
      if (!data.user || !data.token) {
        throw new Error('Invalid response from server');
      }

      const newUser = data.user;
      const newToken = data.token;

      setUser(newUser);
      setToken(newToken);
      setIsAdmin(Boolean(newUser.is_admin));
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(newUser));
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Signup request timed out. Please check your connection and try again.');
        }
        throw error;
      }
      throw new Error('An unexpected error occurred during signup');
    }
  }, [API]);

  const signIn = useCallback(async (email: string, password: string) => {
    // Validate inputs
    if (!email || !email.trim()) {
      throw new Error('Email is required');
    }
    if (!password) {
      throw new Error('Password is required');
    }

    // Set timeout for login request
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
    
    try {
      const requestBody = JSON.stringify({ email: email.trim(), password });
      
      const res = await fetch(`${API}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: requestBody,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      
      if (!res.ok) {
        let errorMsg = 'Login failed';
        try {
          const err = await res.json();
          errorMsg = err.error || err.message || errorMsg;
        } catch {
          errorMsg = `Login failed with status ${res.status}. Please check your credentials and try again.`;
        }
        throw new Error(errorMsg);
      }
      
      const data = await res.json();
      if (!data.user || !data.token) {
        throw new Error('Invalid response from server');
      }
      
      const newUser = data.user;
      const newToken = data.token;
      
      setUser(newUser);
      setToken(newToken);
      setIsAdmin(Boolean(newUser.is_admin));
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(newUser));
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Login request timed out. Please check your connection and try again.');
        }
        throw error;
      }
      throw new Error('An unexpected error occurred during login');
    }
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
