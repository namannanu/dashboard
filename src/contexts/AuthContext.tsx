
import React, { createContext, useContext, useState, useEffect } from 'react';
import BackendApiSuperset from '@/constants/api/backend-api-superset.js';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Employee';
  permissions: string[];
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  getToken: () => string | null;
}

interface Employee {
  id: string;
  name: string;
  email: string;
  permissions: string[];
  avatar?: string;
  role?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('admin_user');
    const savedToken = localStorage.getItem('authToken'); // Use the same key as AuthManager
    
    if (savedUser && savedToken) {
      try {
        const parsedUser = JSON.parse(savedUser);
        // Ensure user has permissions property for backward compatibility
        if (!parsedUser.permissions) {
          parsedUser.permissions = parsedUser.role === 'Admin' ? ['all'] : ['users', 'events'];
        }
        setUser(parsedUser);
        setToken(savedToken);
        
        // Ensure AuthManager is also updated
        BackendApiSuperset.AuthManager.setToken(savedToken);
        BackendApiSuperset.AuthManager.setUser(parsedUser);
        
        console.log('User restored from localStorage:', parsedUser.email);
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('admin_user');
        localStorage.removeItem('authToken');
      }
    } else {
      console.log('No saved user found in localStorage');
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);

    try {
      // Call the real backend API
      const response = await BackendApiSuperset.AuthService.login({
        email,
        password
      });

      if (response.status === 'success' && response.token && response.data?.user) {
        const backendUser = response.data.user;
        const authToken = response.token;
        
        // Map backend user to frontend user format
        const frontendUser: User = {
          id: backendUser._id || backendUser.id || '1',
          name: backendUser.fullName || backendUser.name || 'User',
          email: backendUser.email,
          role: backendUser.role === 'admin' ? 'Admin' : 'Employee',
          permissions: backendUser.permissions || (backendUser.role === 'admin' ? ['all'] : ['users', 'events']),
          avatar: backendUser.avatar
        };

        setUser(frontendUser);
        setToken(authToken);
        
        // Store both user and token in localStorage
        localStorage.setItem('admin_user', JSON.stringify(frontendUser));
        localStorage.setItem('authToken', authToken); // Use the same key as AuthManager
        
        // Also update AuthManager for consistency
        BackendApiSuperset.AuthManager.setToken(authToken);
        BackendApiSuperset.AuthManager.setUser(frontendUser);
        
        setIsLoading(false);
        return true;
      } else {
        console.error('Login failed: Invalid response format', response);
        setIsLoading(false);
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      setIsLoading(false);
      return false;
    }
  };

  const logout = async () => {
    try {
      // Call backend logout endpoint
      await BackendApiSuperset.AuthService.logout();
    } catch (error) {
      console.warn('Logout API call failed:', error);
    } finally {
      // Clear frontend state regardless of API call result
      setUser(null);
      setToken(null);
      localStorage.removeItem('admin_user');
      localStorage.removeItem('authToken'); // Use the same key as AuthManager
      
      // Also clear AuthManager for consistency
      BackendApiSuperset.AuthManager.logout();
    }
  };

  const getToken = (): string | null => {
    return token || localStorage.getItem('authToken'); // Use the same key as AuthManager
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading, getToken }}>
      {children}
    </AuthContext.Provider>
  );
};
