import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

// Types will be moved to /types later
export type Role = 'customer' | 'owner' | 'admin' | 'superadmin';

export interface User {
  id: string;
  email: string;
  role: Role;
  name?: string;
  businessId?: string;
  phone?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, userData: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Initial load: check for token and user in localStorage
    const initAuth = () => {
      try {
        const token = localStorage.getItem('turfbook_access_token');
        const storedUser = localStorage.getItem('turfbook_user');
        
        if (token && storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        localStorage.removeItem('turfbook_access_token');
        localStorage.removeItem('turfbook_user');
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();

    // Listen for unauthorized events from Axios interceptor
    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener('auth-unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth-unauthorized', handleUnauthorized);
    };
  }, []);

  const login = (token: string, userData: User) => {
    localStorage.setItem('turfbook_access_token', token);
    localStorage.setItem('turfbook_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('turfbook_access_token');
    localStorage.removeItem('turfbook_user');
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
