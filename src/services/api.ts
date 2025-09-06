import { 
  mockAuthAPI, 
  mockUsersAPI, 
  mockTransactionsAPI, 
  mockShopAPI,
  mockAdminAPI,
  mockSuperAdminAPI
} from './mockApi';

const API_BASE = 'http://localhost:3001/api';

// Mode démo - utiliser les APIs simulées
const DEMO_MODE = true;

// Stocker le token JWT
let authToken: string | null = localStorage.getItem('auth_token');

const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE}${endpoint}`;
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(authToken && { Authorization: `Bearer ${authToken}` }),
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(url, config);
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Une erreur est survenue');
  }
  
  return response.json();
};

export const authAPI = {
  login: async (username: string, password: string) => {
    if (DEMO_MODE) {
      return mockAuthAPI.login(username, password);
    }
    
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    
    authToken = response.token;
    localStorage.setItem('auth_token', authToken!);
    return response;
  },

  logout: () => {
    if (DEMO_MODE) {
      return mockAuthAPI.logout();
    }
    
    authToken = null;
    localStorage.removeItem('auth_token');
  }
};

export const usersAPI = {
  create: async (userData: { username: string; password: string; card_number: string }) => {
    if (DEMO_MODE) {
      return mockUsersAPI.create(userData);
    }
    
    return apiRequest('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  list: async () => {
    if (DEMO_MODE) {
      return mockUsersAPI.list();
    }
    
    return apiRequest('/users');
  },

  search: async (query: string) => {
    if (DEMO_MODE) {
      return mockUsersAPI.search(query);
    }
    
    return apiRequest(`/users/search?q=${encodeURIComponent(query)}`);
  }
};

export const transactionsAPI = {
  deposit: async (user_id: number, amount: number) => {
    if (DEMO_MODE) {
      return mockTransactionsAPI.deposit(user_id, amount);
    }
    
    return apiRequest('/transactions/deposit', {
      method: 'POST',
      body: JSON.stringify({ user_id, amount }),
    });
  },

  withdraw: async (user_id: number, amount: number) => {
    if (DEMO_MODE) {
      return mockTransactionsAPI.withdraw(user_id, amount);
    }
    
    return apiRequest('/transactions/withdraw', {
      method: 'POST',
      body: JSON.stringify({ user_id, amount }),
    });
  },

  list: async (filters?: { type?: string; date?: string }) => {
    if (DEMO_MODE) {
      return mockTransactionsAPI.list(filters);
    }
    
    const params = new URLSearchParams();
    if (filters?.type) params.append('type', filters.type);
    if (filters?.date) params.append('date', filters.date);
    
    const query = params.toString();
    return apiRequest(`/transactions${query ? `?${query}` : ''}`);
  }
};

export const shopAPI = {
  getProfile: async () => {
    if (DEMO_MODE) {
      return mockShopAPI.getProfile();
    }
    
    return apiRequest('/shop/profile');
  },

  changePassword: async (oldPassword: string, newPassword: string) => {
    if (DEMO_MODE) {
      return mockShopAPI.changePassword(oldPassword, newPassword);
    }
    
    return apiRequest('/shop/change-password', {
      method: 'POST',
      body: JSON.stringify({ oldPassword, newPassword }),
    });
  }
};

export const adminAPI = {
  getProfile: async () => {
    if (DEMO_MODE) {
      return mockAdminAPI.getProfile();
    }
    
    return apiRequest('/admin/profile');
  },

  createShop: async (shopData: { shop_name: string; email: string; password: string }) => {
    if (DEMO_MODE) {
      return mockAdminAPI.createShop(shopData);
    }
    
    return apiRequest('/admin/shops', {
      method: 'POST',
      body: JSON.stringify(shopData),
    });
  },

  getShops: async () => {
    if (DEMO_MODE) {
      return mockAdminAPI.getShops();
    }
    
    return apiRequest('/admin/shops');
  },

  getAllUsers: async () => {
    if (DEMO_MODE) {
      return mockAdminAPI.getAllUsers();
    }
    
    return apiRequest('/admin/users');
  },

  getAllTransactions: async () => {
    if (DEMO_MODE) {
      return mockAdminAPI.getAllTransactions();
    }
    
    return apiRequest('/admin/transactions');
  },

  getUsersByShop: async (shopId: number) => {
    if (DEMO_MODE) {
      return mockAdminAPI.getUsersByShop(shopId);
    }
    
    return apiRequest(`/admin/shops/${shopId}/users`);
  },

  getTransactionsByShop: async (shopId: number) => {
    if (DEMO_MODE) {
      return mockAdminAPI.getTransactionsByShop(shopId);
    }
    
    return apiRequest(`/admin/shops/${shopId}/transactions`);
  },

  changeShopPassword: async (shopId: number, newPassword: string) => {
    if (DEMO_MODE) {
      return mockAdminAPI.changeShopPassword(shopId, newPassword);
    }
    
    return apiRequest(`/admin/shops/${shopId}/change-password`, {
      method: 'POST',
      body: JSON.stringify({ newPassword }),
    });
  },

  updateShopBalance: async (shopId: number, amount: number, type: 'add' | 'subtract') => {
    if (DEMO_MODE) {
      return mockAdminAPI.updateShopBalance(shopId, amount, type);
    }
    
    return apiRequest(`/admin/shops/${shopId}/balance`, {
      method: 'POST',
      body: JSON.stringify({ amount, type }),
    });
  }
};

export const superAdminAPI = {
  getAllAdmins: async () => {
    if (DEMO_MODE) {
      return mockSuperAdminAPI.getAllAdmins();
    }
    
    return apiRequest('/super-admin/admins');
  },

  getAllShops: async () => {
    if (DEMO_MODE) {
      return mockSuperAdminAPI.getAllShops();
    }
    
    return apiRequest('/super-admin/shops');
  },

  getAllUsers: async () => {
    if (DEMO_MODE) {
      return mockSuperAdminAPI.getAllUsers();
    }
    
    return apiRequest('/super-admin/users');
  },

  getAllTransactions: async () => {
    if (DEMO_MODE) {
      return mockSuperAdminAPI.getAllTransactions();
    }
    
    return apiRequest('/super-admin/transactions');
  },

  getShopsByAdmin: async (adminId: number) => {
    if (DEMO_MODE) {
      return mockSuperAdminAPI.getShopsByAdmin(adminId);
    }
    
    return apiRequest(`/super-admin/admins/${adminId}/shops`);
  },

  changeAdminPassword: async (adminId: number, newPassword: string) => {
    if (DEMO_MODE) {
      return mockSuperAdminAPI.changeAdminPassword(adminId, newPassword);
    }
    
    return apiRequest(`/super-admin/admins/${adminId}/change-password`, {
      method: 'POST',
      body: JSON.stringify({ newPassword }),
    });
  },

  updateAdminBalance: async (adminId: number, amount: number, type: 'add' | 'subtract') => {
    if (DEMO_MODE) {
      return mockSuperAdminAPI.updateAdminBalance(adminId, amount, type);
    }
    
    return apiRequest(`/super-admin/admins/${adminId}/balance`, {
      method: 'POST',
      body: JSON.stringify({ amount, type }),
    });
  }
};