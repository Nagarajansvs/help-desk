import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import axios from 'axios';
import { getCurrentUser, loginUser, registerUser } from '../api/auth';
import { getToken, removeToken, saveToken } from '../api/client';
import type { User } from '../types/user';

interface AuthContextValue {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  // After a page refresh, use the saved token to find out who is logged in
  const loadUser = useCallback(async () => {
    if (!getToken()) {
      setStatus('ready');
      return;
    }

    setStatus('loading');
    try {
      setUser(await getCurrentUser());
      setStatus('ready');
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        removeToken(); // the token is expired or invalid
        setStatus('ready');
      } else {
        setStatus('error'); // e.g. the server is down, so keep the token
      }
    }
  }, []);

  useEffect(() => {
    void loadUser();
  }, [loadUser]);

  async function login(email: string, password: string) {
    const data = await loginUser(email, password);
    saveToken(data.token);
    setUser(data.user);
  }

  async function register(name: string, email: string, password: string) {
    const data = await registerUser(name, email, password);
    saveToken(data.token);
    setUser(data.user);
  }

  function logout() {
    removeToken();
    setUser(null);
  }

  if (status === 'loading') {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="container py-5">
        <div className="alert alert-danger" role="alert">
          Cannot reach the server.{' '}
          <button className="btn btn-sm btn-danger ms-2" onClick={() => void loadUser()}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  return <AuthContext value={{ user, login, register, logout }}>{children}</AuthContext>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
