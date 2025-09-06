import React, { createContext, useContext, useState, useEffect } from 'react';
import { Shop, Admin } from '../types';
import { authAPI, shopAPI, adminAPI } from '../services/api';

interface AuthContextType {
  user: Shop | Admin | null;
  shop: Shop | null;
  userType: 'super_admin' | 'admin' | 'shop' | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  updateBalance: (newBalance: number) => void;
  updateShopBalance: (newBalance: number) => void;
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
  const [user, setUser] = useState<Shop | Admin | null>(null);
  const [shop, setShop] = useState<Shop | null>(null);
  const [userType, setUserType] = useState<'super_admin' | 'admin' | 'shop' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const savedUserType = localStorage.getItem('user_type') as 'super_admin' | 'admin' | 'shop' | null;
    
    if (token && savedUserType) {
      // Récupérer le profil selon le type d'utilisateur
      const getProfile = async () => {
        try {
          let profileData;
          if (savedUserType === 'shop') {
            profileData = await shopAPI.getProfile();
          } else if (savedUserType === 'admin') {
            profileData = await adminAPI.getProfile();
          } else if (savedUserType === 'super_admin') {
            profileData = { id: 0, name: 'Super Admin', username: 'super_admin', balance: 0, created_at: new Date().toISOString() };
          }
          
          setUser(profileData);
          setUserType(savedUserType);
        } catch (error) {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user_type');
        } finally {
          setLoading(false);
        }
      };
      
      getProfile();
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const response = await authAPI.login(username, password);
      
      localStorage.setItem('auth_token', response.token);
      localStorage.setItem('user_type', response.user_type);
      setUserType(response.user_type);
      
      if (response.user_type === 'super_admin') {
        setUser({
          id: 0,
          name: 'Super Admin',
          username: 'super_admin',
          balance: 0,
          created_at: new Date().toISOString()
        });
      } else if (response.user_type === 'admin') {
        setUser({
          id: response.user_id,
          name: response.name,
          username: response.username || '',
          balance: response.balance || 0,
          created_at: new Date().toISOString()
        });
      } else if (response.user_type === 'shop') {
        const shopData = {
          id: response.user_id,
          admin_id: response.admin_id || 0,
          shop_name: response.shop_name || '',
          username: response.username || '',
          card_number: response.card_number || '',
          balance: response.balance || 0,
          created_at: new Date().toISOString()
        };
        setUser(shopData);
        setShop(shopData);
      }
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    authAPI.logout();
    setUser(null);
    setShop(null);
    setUserType(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_type');
  };

  const updateBalance = (newBalance: number) => {
    if (user) {
      setUser({ ...user, balance: newBalance });
    }
  };

  const updateShopBalance = (newBalance: number) => {
    if (shop) {
      setShop({ ...shop, balance: newBalance });
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      shop,
      userType,
      loading,
      login,
      logout,
      updateBalance,
      updateShopBalance
    }}>
      {children}
    </AuthContext.Provider>
  );
};