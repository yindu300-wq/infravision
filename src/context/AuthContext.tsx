import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserRole } from '../types';
import { normalizeRole, getRoleDisplayLabel } from '../utils/roles';

export interface User {
  id: string;
  name: string;
  email: string;
  mobile?: string;
  organization?: string;
  designation?: string;
  role: UserRole;
  roleLabel?: string;
  isActive: boolean;
  empId?: string;
}

export interface RegisterData {
  name: string;
  email: string;
  mobile: string;
  organization: string;
  designation: string;
  password: string;
  role?: 'project_manager' | 'monitoring_officer';
}

interface AuthResponse {
  success: boolean;
  message?: string;
  resetToken?: string;
  devResetUrl?: string;
  user?: User;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<AuthResponse>;
  register: (data: RegisterData) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<AuthResponse>;
  resetPassword: (token: string, password: string) => Promise<AuthResponse>;
  updateProfile: (data: Partial<User>) => Promise<AuthResponse>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<AuthResponse>;
  refreshUser: () => Promise<void>;
}

const getApiUrl = (endpoint: string) => {
  if (typeof window !== 'undefined' && window.location.hostname === 'localhost' && window.location.port === '5173') {
    return `http://localhost:5001/api${endpoint}`;
  }
  return `/api${endpoint}`;
};

const safeApiFetch = async (endpoint: string, options: RequestInit = {}): Promise<Response> => {
  const primaryUrl = getApiUrl(endpoint);
  try {
    return await fetch(primaryUrl, {
      credentials: 'include',
      ...options,
    });
  } catch (err) {
    if (primaryUrl !== `/api${endpoint}`) {
      try {
        return await fetch(`/api${endpoint}`, {
          credentials: 'include',
          ...options,
        });
      } catch {
        throw err;
      }
    }
    throw err;
  }
};

function normalizeUser(raw: any): User {
  const canonicalRole = normalizeRole(raw?.role);
  return {
    ...raw,
    role: canonicalRole,
    roleLabel: raw?.roleLabel || getRoleDisplayLabel(canonicalRole),
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    try {
      const response = await safeApiFetch('/auth/me');
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.user) {
          setUser(normalizeUser(data.user));
        } else {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string, rememberMe = false): Promise<AuthResponse> => {
    try {
      const response = await safeApiFetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, rememberMe }),
      });

      const data = await response.json();
      if (data.success && data.user) {
        const normalized = normalizeUser(data.user);
        setUser(normalized);
        return { ...data, user: normalized };
      }
      return data;
    } catch {
      return {
        success: false,
        message: 'Unable to reach sovereign authentication server. Please ensure the backend service is running.',
      };
    }
  };

  const register = async (formData: RegisterData): Promise<AuthResponse> => {
    try {
      const response = await safeApiFetch('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (data.success && data.user) {
        const normalized = normalizeUser(data.user);
        setUser(normalized);
        return { ...data, user: normalized };
      }
      return data;
    } catch {
      return {
        success: false,
        message: 'Registration failed due to network connectivity error. Please retry.',
      };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await safeApiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // ignore network errors on logout
    } finally {
      setUser(null);
    }
  };

  const forgotPassword = async (email: string): Promise<AuthResponse> => {
    try {
      const response = await safeApiFetch('/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      return await response.json();
    } catch {
      return {
        success: false,
        message: 'Could not reach authentication server.',
      };
    }
  };

  const resetPassword = async (token: string, password: string): Promise<AuthResponse> => {
    try {
      const response = await safeApiFetch(`/auth/reset-password/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (data.success && data.user) {
        const normalized = normalizeUser(data.user);
        setUser(normalized);
        return { ...data, user: normalized };
      }
      return data;
    } catch {
      return {
        success: false,
        message: 'Password reset encountered a connectivity error.',
      };
    }
  };

  const updateProfile = async (profileData: Partial<User>): Promise<AuthResponse> => {
    try {
      const response = await safeApiFetch('/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      });
      const data = await response.json();
      if (data.success && data.user) {
        const normalized = normalizeUser(data.user);
        setUser(normalized);
        return { ...data, user: normalized };
      }
      return data;
    } catch {
      return {
        success: false,
        message: 'Failed to update officer profile.',
      };
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string): Promise<AuthResponse> => {
    try {
      const response = await safeApiFetch('/auth/change-password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      return await response.json();
    } catch {
      return {
        success: false,
        message: 'Failed to update security credentials.',
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        forgotPassword,
        resetPassword,
        updateProfile,
        changePassword,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
