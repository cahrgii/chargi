// Service API simulé pour les tests et démonstrations
import { Shop, User, Transaction, AuthResponse, Admin } from '../types';

// Transactions admin vers boutiques
let mockAdminTransactions: any[] = [
  {
    id: 1,
    admin_id: 1,
    shop_id: 1,
    type: 'transfer_to_shop',
    amount: 1000.00,
    status: 'completed',
    created_at: "2025-01-19T09:00:00Z",
    admin_name: "Admin Principal",
    shop_name: "Boutique Firebet365"
  },
  {
    id: 2,
    admin_id: 1,
    shop_id: 2,
    type: 'transfer_to_shop',
    amount: 800.00,
    status: 'completed',
    created_at: "2025-01-18T14:30:00Z",
    admin_name: "Admin Principal",
    shop_name: "Boutique Demo"
  },
  {
    id: 3,
    admin_id: 2,
    shop_id: 3,
    type: 'transfer_to_shop',
    amount: 1500.00,
    status: 'completed',
    created_at: "2025-01-17T11:15:00Z",
    admin_name: "Admin Secondaire",
    shop_name: "Boutique Test"
  }
];

// Données de test
let currentUserId = 0;
let currentUserType: 'super_admin' | 'admin' | 'shop' = 'shop';

// Super Admin (unique)
const superAdmin = {
  username: "super_admin",
  password: "super123"
};

// Admins
const mockAdmins: Admin[] = [
  {
    id: 1,
    name: "Admin Principal",
    username: "admin_principal",
    card_number: "1111 1111 1111 1111",
    balance: 5000.00,
    created_at: "2025-01-01T08:00:00Z"
  },
  {
    id: 2,
    name: "Admin Secondaire",
    username: "admin_secondaire",
    card_number: "2222 2222 2222 2222",
    balance: 3500.00,
    created_at: "2025-01-01T09:00:00Z"
  }
];

// Shops avec admin_id
const mockShops: Shop[] = [
  {
    id: 1,
    admin_id: 1,
    shop_name: "Boutique Firebet365",
    username: "firebet365",
    card_number: "1111 2222 3333 4444",
    balance: 2450.75,
    created_at: "2025-01-01T10:00:00Z"
  },
  {
    id: 2,
    admin_id: 1,
    shop_name: "Boutique Demo",
    username: "demo_shop",
    card_number: "5555 6666 7777 8888",
    balance: 1800.50,
    created_at: "2025-01-01T11:00:00Z"
  },
  {
    id: 3,
    admin_id: 2,
    shop_name: "Boutique Test",
    username: "test_shop",
    card_number: "9999 0000 1111 2222",
    balance: 3200.25,
    created_at: "2025-01-01T12:00:00Z"
  }
];

let currentShop: Shop = mockShops[0];
let currentAdmin: Admin = mockAdmins[0];

const mockUsers: User[] = [
  {
    id: 1,
    shop_id: 1,
    username: "mohamed",
    card_number: "1234 5678 9123 4567",
    balance: 150.50,
    created_at: "2025-01-15T09:30:00Z",
    updated_at: "2025-01-20T14:20:00Z"
  },
  {
    id: 2,
    shop_id: 1,
    username: "sarah",
    card_number: "9876 5432 1098 7654",
    balance: 75.25,
    created_at: "2025-01-16T11:15:00Z",
    updated_at: "2025-01-19T16:45:00Z"
  },
  {
    id: 3,
    shop_id: 2,
    username: "ahmed",
    card_number: "4567 8912 3456 7890",
    balance: 200.00,
    created_at: "2025-01-17T13:20:00Z",
    updated_at: "2025-01-18T10:30:00Z"
  },
  {
    id: 4,
    shop_id: 2,
    username: "fatima",
    card_number: "1111 2222 3333 4444",
    balance: 320.75,
    created_at: "2025-01-18T14:25:00Z",
    updated_at: "2025-01-19T09:15:00Z"
  },
  {
    id: 5,
    shop_id: 3,
    username: "karim",
    card_number: "5555 6666 7777 8888",
    balance: 180.00,
    created_at: "2025-01-19T16:30:00Z",
    updated_at: "2025-01-20T11:45:00Z"
  }
];

let mockTransactions: Transaction[] = [
  {
    id: 1,
    user_id: 1,
    type: 'deposit',
    amount: 100.00,
    fee: 0.00,
    status: 'completed',
    created_at: "2025-01-20T10:15:00Z",
    username: "mohamed",
    card_number: "1234 5678 9123 4567"
  },
  {
    id: 2,
    user_id: 2,
    type: 'withdraw',
    amount: 50.00,
    fee: 5.00,
    status: 'completed',
    created_at: "2025-01-19T14:30:00Z",
    username: "sarah",
    card_number: "9876 5432 1098 7654"
  },
  {
    id: 3,
    user_id: 1,
    type: 'deposit',
    amount: 75.00,
    fee: 0.00,
    status: 'completed',
    created_at: "2025-01-18T16:45:00Z",
    username: "mohamed",
    card_number: "1234 5678 9123 4567"
  }
];

// Simuler des délais réseau
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Comptes de test valides
const validCredentials = [
  { username: "super_admin", password: "super123", user_type: "super_admin" as const, user_id: 0 },
  { username: "admin_principal", password: "admin123", user_type: "admin" as const, user_id: 1 },
  { username: "admin_secondaire", password: "admin2123", user_type: "admin" as const, user_id: 2 },
  { username: "firebet365", password: "123456", user_type: "shop" as const, user_id: 1, admin_id: 1, card_number: "1111 2222 3333 4444" },
  { username: "demo_shop", password: "demo123", user_type: "shop" as const, user_id: 2, admin_id: 1, card_number: "5555 6666 7777 8888" },
  { username: "test_shop", password: "test123", user_type: "shop" as const, user_id: 3, admin_id: 2, card_number: "9999 0000 1111 2222" }
];

export const mockAuthAPI = {
  login: async (username: string, password: string): Promise<AuthResponse> => {
    await delay(800);
    
    const credential = validCredentials.find(
      cred => cred.username === username && cred.password === password
    );
    
    if (!credential) {
      throw new Error('Nom d\'utilisateur ou mot de passe incorrect');
    }
    
    currentUserId = credential.user_id;
    currentUserType = credential.user_type;
    
    if (credential.user_type === 'super_admin') {
      return {
        token: 'mock_jwt_super_admin_token_' + Date.now(),
        user_type: 'super_admin',
        user_id: 0,
        name: 'Super Admin',
        username: credential.username
      };
    } else if (credential.user_type === 'admin') {
      currentAdmin = mockAdmins.find(a => a.id === credential.user_id)!;
      return {
        token: 'mock_jwt_admin_token_' + Date.now(),
        user_type: 'admin',
        user_id: currentAdmin.id,
        name: currentAdmin.name,
        balance: currentAdmin.balance,
        username: credential.username
      };
    } else {
      currentShop = mockShops.find(s => s.id === credential.user_id)!;
      return {
        token: 'mock_jwt_shop_token_' + Date.now(),
        user_type: 'shop',
        user_id: currentShop.id,
        name: currentShop.shop_name,
        shop_name: currentShop.shop_name,
        balance: currentShop.balance,
        admin_id: credential.admin_id,
        username: credential.username,
        card_number: credential.card_number
      };
    }
  },

  logout: () => {
    // Simulation de déconnexion
  }
};

// Fonction pour valider et formater le numéro de carte
const formatCardNumber = (cardNumber: string): string => {
  const cleaned = cardNumber.replace(/\D/g, '');
  if (cleaned.length !== 16) {
    throw new Error('Le numéro de carte doit contenir exactement 16 chiffres');
  }
  return cleaned.replace(/(\d{4})(?=\d)/g, '$1 ');
};

export const mockUsersAPI = {
  create: async (userData: { username: string; password: string; card_number: string }) => {
    await delay(600);
    
    const formattedCardNumber = formatCardNumber(userData.card_number);
    
    // Vérifier les doublons dans la boutique actuelle
    const shopUsers = mockUsers.filter(u => u.shop_id === currentShop.id);
    const existingUsername = shopUsers.find(u => u.username === userData.username);
    const existingCard = shopUsers.find(u => u.card_number === formattedCardNumber);
    
    if (existingUsername && existingCard) {
      throw new Error('Le nom d\'utilisateur et le numéro de carte existent déjà');
    } else if (existingUsername) {
      throw new Error('Ce nom d\'utilisateur existe déjà. Veuillez en choisir un autre.');
    } else if (existingCard) {
      throw new Error('Ce numéro de carte est déjà utilisé. Veuillez en saisir un autre.');
    }
    
    const newUser: User = {
      id: mockUsers.length + 1,
      shop_id: currentShop.id,
      username: userData.username,
      card_number: formattedCardNumber,
      balance: 0.00,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    mockUsers.push(newUser);
    return newUser;
  },

  list: async () => {
    await delay(400);
    return mockUsers.filter(user => user.shop_id === currentShop.id);
  },

  search: async (query: string) => {
    await delay(300);
    return mockUsers.filter(user => 
      user.shop_id === currentShop.id && (
        user.username.toLowerCase().includes(query.toLowerCase()) ||
        user.card_number.includes(query)
      )
    );
  }
};

export const mockTransactionsAPI = {
  deposit: async (user_id: number, amount: number) => {
    await delay(1000);
    
    const user = mockUsers.find(u => u.id === user_id);
    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }
    
    if (user.shop_id !== currentShop.id) {
      throw new Error('Utilisateur non autorisé pour cette boutique');
    }
    
    user.balance += amount;
    user.updated_at = new Date().toISOString();
    currentShop.balance -= amount;
    
    const transaction: Transaction = {
      id: mockTransactions.length + 1,
      user_id,
      type: 'deposit',
      amount,
      fee: 0.00,
      status: 'completed',
      created_at: new Date().toISOString(),
      username: user.username,
      card_number: user.card_number
    };
    
    mockTransactions.unshift(transaction);
    return transaction;
  },

  withdraw: async (user_id: number, amount: number) => {
    await delay(1200);
    
    const user = mockUsers.find(u => u.id === user_id);
    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }
    
    if (user.shop_id !== currentShop.id) {
      throw new Error('Utilisateur non autorisé pour cette boutique');
    }
    
    if (user.balance < amount) {
      throw new Error('Solde insuffisant');
    }
    
    const finalAmount = amount * 0.9;
    const fee = amount * 0.1;
    
    user.balance -= amount;
    user.updated_at = new Date().toISOString();
    currentShop.balance += finalAmount;
    
    const transaction: Transaction = {
      id: mockTransactions.length + 1,
      user_id,
      type: 'withdraw',
      amount,
      fee,
      status: 'completed',
      created_at: new Date().toISOString(),
      username: user.username,
      card_number: user.card_number
    };
    
    mockTransactions.unshift(transaction);
    return transaction;
  },

  list: async (filters?: { type?: string; date?: string }) => {
    await delay(500);
    
    let filtered = mockTransactions.filter(t => {
      const user = mockUsers.find(u => u.id === t.user_id);
      return user && user.shop_id === currentShop.id;
    });
    
    if (filters?.type) {
      filtered = filtered.filter(t => t.type === filters.type);
    }
    
    if (filters?.date) {
      const filterDate = new Date(filters.date).toDateString();
      filtered = filtered.filter(t => 
        new Date(t.created_at).toDateString() === filterDate
      );
    }
    
    return filtered;
  }
};

export const mockShopAPI = {
  getProfile: async () => {
    await delay(300);
    return currentShop;
  },

  changePassword: async (oldPassword: string, newPassword: string) => {
    await delay(800);
    
    if (oldPassword !== '123456') {
      throw new Error('Mot de passe actuel incorrect');
    }
    
    if (newPassword.length < 6) {
      throw new Error('Le nouveau mot de passe doit contenir au moins 6 caractères');
    }
    
    return { success: true };
  }
};

export const mockAdminAPI = {
  getProfile: async () => {
    await delay(300);
    return currentAdmin;
  },

  createShop: async (shopData: { shop_name: string; email: string; password: string }) => {
    await delay(800);
    
    // Vérifier si le username existe déjà
    const existingShop = mockShops.find(s => s.username === shopData.shop_name);
    if (existingShop) {
      throw new Error('Ce nom d\'utilisateur est déjà utilisé');
    }
    
    const newShop: Shop = {
      id: mockShops.length + 1,
      admin_id: currentAdmin.id,
      shop_name: shopData.shop_name,
      username: shopData.shop_name,
      card_number: "0000 0000 0000 0000", // Placeholder
      balance: 0.00,
      created_at: new Date().toISOString()
    };
    
    mockShops.push(newShop);
    return newShop;
  },

  createShopWithCard: async (shopData: { username: string; password: string; card_number: string }) => {
    await delay(800);
    
    // Vérifier si le username existe déjà
    const existingShop = mockShops.find(s => s.username === shopData.username);
    if (existingShop) {
      throw new Error('Ce nom d\'utilisateur est déjà utilisé');
    }
    
    // Formater le numéro de carte
    const formattedCardNumber = formatCardNumber(shopData.card_number);
    
    // Vérifier si le numéro de carte existe déjà
    const existingCard = mockShops.find(s => s.card_number === formattedCardNumber);
    if (existingCard) {
      throw new Error('Ce numéro de carte est déjà utilisé');
    }
    
    const newShop: Shop = {
      id: mockShops.length + 1,
      admin_id: currentAdmin.id,
      shop_name: shopData.username, // Utiliser le username comme nom de boutique
      username: shopData.username,
      card_number: formattedCardNumber,
      balance: 0.00,
      created_at: new Date().toISOString()
    };
    
    mockShops.push(newShop);
    return newShop;
  },

  getShops: async () => {
    await delay(400);
    if (currentUserType === 'super_admin') {
      return mockShops;
    }
    return mockShops.filter(shop => shop.admin_id === currentAdmin.id);
  },

  getAllUsers: async () => {
    await delay(500);
    if (currentUserType === 'super_admin') {
      return mockUsers;
    }
    const adminShops = mockShops.filter(shop => shop.admin_id === currentAdmin.id);
    const shopIds = adminShops.map(shop => shop.id);
    return mockUsers.filter(user => shopIds.includes(user.shop_id));
  },

  getAllTransactions: async () => {
    await delay(600);
    if (currentUserType === 'super_admin') {
      return mockTransactions;
    }
    
    // Récupérer les transactions admin→boutique
    const adminTransactions = mockAdminTransactions.filter(t => t.admin_id === currentAdmin.id);
    
    // Récupérer les transactions boutique→utilisateur
    const adminShops = mockShops.filter(shop => shop.admin_id === currentAdmin.id);
    const shopIds = adminShops.map(shop => shop.id);
    const userTransactions = mockTransactions.filter(t => {
      const user = mockUsers.find(u => u.id === t.user_id);
      return user && shopIds.includes(user.shop_id);
    });
    
    // Combiner et trier par date
    const allTransactions = [
      ...adminTransactions.map(t => ({ ...t, transaction_type: 'admin_shop' })),
      ...userTransactions.map(t => ({ ...t, transaction_type: 'shop_user' }))
    ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    
    return allTransactions;
  },

  getUsersByShop: async (shopId: number) => {
    await delay(300);
    return mockUsers.filter(user => user.shop_id === shopId);
  },

  getTransactionsByShop: async (shopId: number) => {
    await delay(400);
    return mockTransactions.filter(t => {
      const user = mockUsers.find(u => u.id === t.user_id);
      return user && user.shop_id === shopId;
    });
  },

  changeShopPassword: async (shopId: number, newPassword: string) => {
    await delay(800);
    if (newPassword.length < 6) {
      throw new Error('Le nouveau mot de passe doit contenir au moins 6 caractères');
    }
    return { success: true };
  },

  updateShopBalance: async (shopId: number, amount: number, type: 'add' | 'subtract') => {
    await delay(600);
    const shop = mockShops.find(s => s.id === shopId);
    if (!shop) {
      throw new Error('Boutique non trouvée');
    }
    
    if (type === 'add') {
      shop.balance += amount;
      if (currentUserType === 'admin') {
        currentAdmin.balance -= amount;
        
        // Ajouter une transaction admin vers boutique
        const adminTransaction = {
          id: mockAdminTransactions.length + 1,
          admin_id: currentAdmin.id,
          shop_id: shopId,
          type: 'transfer_to_shop',
          amount,
          status: 'completed',
          created_at: new Date().toISOString(),
          admin_name: currentAdmin.name,
          shop_name: shop.shop_name
        };
        mockAdminTransactions.unshift(adminTransaction);
      }
    } else {
      if (shop.balance < amount) {
        throw new Error('Solde boutique insuffisant');
      }
      shop.balance -= amount;
      if (currentUserType === 'admin') {
        currentAdmin.balance += amount;
        
        // Ajouter une transaction boutique vers admin
        const adminTransaction = {
          id: mockAdminTransactions.length + 1,
          admin_id: currentAdmin.id,
          shop_id: shopId,
          type: 'transfer_from_shop',
          amount,
          status: 'completed',
          created_at: new Date().toISOString(),
          admin_name: currentAdmin.name,
          shop_name: shop.shop_name
        };
        mockAdminTransactions.unshift(adminTransaction);
      }
    }
    
    return { success: true, newBalance: shop.balance };
  }
};

export const mockSuperAdminAPI = {
  getAllAdmins: async () => {
    await delay(400);
    return mockAdmins;
  },

  getAllShops: async () => {
    await delay(500);
    return mockShops;
  },

  getAllUsers: async () => {
    await delay(600);
    return mockUsers;
  },

  getAllTransactions: async () => {
    await delay(700);
    
    // Récupérer toutes les transactions : admin→boutique + boutique→utilisateur
    const adminTransactions = mockAdminTransactions.map(t => ({ 
      ...t, 
      transaction_type: 'admin_shop',
      username: t.shop_name,
      card_number: mockShops.find(s => s.id === t.shop_id)?.card_number || ''
    }));
    
    const userTransactions = mockTransactions.map(t => ({ 
      ...t, 
      transaction_type: 'shop_user' 
    }));
    
    // Combiner et trier par date (plus récent en premier)
    const allTransactions = [
      ...adminTransactions,
      ...userTransactions
    ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    
    return allTransactions;
  },

  getShopsByAdmin: async (adminId: number) => {
    await delay(300);
    return mockShops.filter(shop => shop.admin_id === adminId);
  },

  changeAdminPassword: async (adminId: number, newPassword: string) => {
    await delay(800);
    if (newPassword.length < 6) {
      throw new Error('Le nouveau mot de passe doit contenir au moins 6 caractères');
    }
    return { success: true };
  },

  updateAdminBalance: async (adminId: number, amount: number, type: 'add' | 'subtract') => {
    await delay(600);
    const admin = mockAdmins.find(a => a.id === adminId);
    if (!admin) {
      throw new Error('Admin non trouvé');
    }
    
    if (type === 'add') {
      admin.balance += amount;
    } else {
      if (admin.balance < amount) {
        throw new Error('Solde admin insuffisant');
      }
      admin.balance -= amount;
    }
    
    return { success: true, newBalance: admin.balance };
  }
};