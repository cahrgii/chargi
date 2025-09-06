import React, { useState, useEffect } from 'react';
import { Crown, Users, Store, History, ChevronDown, ChevronRight, TrendingUp, CreditCard, Edit, Plus, Minus, Calculator, Search, Filter, Calendar, User as UserIcon, Lock, AlertCircle, CheckCircle, X } from 'lucide-react';
import { Admin, Shop, User, Transaction, VolumeStats } from '../types';
import { superAdminAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const SuperAdminDashboard: React.FC = () => {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [allShops, setAllShops] = useState<Shop[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [expandedAdmins, setExpandedAdmins] = useState<Set<number>>(new Set());
  const [expandedShops, setExpandedShops] = useState<Set<number>>(new Set());
  const [activeTab, setActiveTab] = useState<'admins' | 'transactions'>('admins');
  const [loading, setLoading] = useState(true);
  const [volumeStats, setVolumeStats] = useState<VolumeStats>({ totalDeposits: 0, totalWithdrawals: 0, netVolume: 0 });
  
  // Modals
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [balanceAmount, setBalanceAmount] = useState('');
  const [balanceType, setBalanceType] = useState<'add' | 'subtract'>('add');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [modalSuccess, setModalSuccess] = useState(false);

  // New Admin Modal
  const [showCreateAdminModal, setShowCreateAdminModal] = useState(false);
  const [newAdminData, setNewAdminData] = useState({
    name: '',
    password: '',
    card_number: ''
  });

  // Filters for transactions
  const [filters, setFilters] = useState({
    type: '',
    date: '',
    search: ''
  });
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    loadSuperAdminData();
  }, []);

  useEffect(() => {
    calculateVolumeStats();
  }, [allTransactions]);

  useEffect(() => {
    applyTransactionFilters();
  }, [filters, allTransactions]);

  const loadSuperAdminData = async () => {
    try {
      const [adminsData, shopsData, usersData, transactionsData] = await Promise.all([
        superAdminAPI.getAllAdmins(),
        superAdminAPI.getAllShops(),
        superAdminAPI.getAllUsers(),
        superAdminAPI.getAllTransactions()
      ]);
      
      setAdmins(adminsData);
      setAllShops(shopsData);
      setAllUsers(usersData);
      setAllTransactions(transactionsData);
    } catch (error) {
      console.error('Erreur lors du chargement des données super admin:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateVolumeStats = () => {
    const totalDeposits = allTransactions
      .filter(t => t.type === 'deposit')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalWithdrawals = allTransactions
      .filter(t => t.type === 'withdraw')
      .reduce((sum, t) => sum + t.amount, 0);

    const netVolume = totalDeposits - totalWithdrawals;

    setVolumeStats({ totalDeposits, totalWithdrawals, netVolume });
  };

  const applyTransactionFilters = () => {
    let filtered = [...allTransactions];

    // Filter by type
    if (filters.type) {
      if (filters.type === 'admin_shop') {
        filtered = filtered.filter(t => t.transaction_type === 'admin_shop');
      } else if (filters.type === 'deposit') {
        filtered = filtered.filter(t => t.type === 'deposit' && t.transaction_type !== 'admin_shop');
      } else if (filters.type === 'withdraw') {
        filtered = filtered.filter(t => t.type === 'withdraw' && t.transaction_type !== 'admin_shop');
      }
    }

    // Filter by date
    if (filters.date) {
      const filterDate = new Date(filters.date);
      filtered = filtered.filter(t => {
        const transactionDate = new Date(t.created_at);
        return transactionDate.toDateString() === filterDate.toDateString();
      });
    }

    // Filter by search (De → Vers or card number)
    if (filters.search.trim()) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(t => {
        const isAdminTransaction = t.transaction_type === 'admin_shop';
        
        if (isAdminTransaction) {
          return (
            t.admin_name?.toLowerCase().includes(searchTerm) ||
            t.shop_name?.toLowerCase().includes(searchTerm) ||
            t.card_number?.includes(searchTerm)
          );
        } else {
          const user = allUsers.find(u => u.id === t.user_id);
          const shop = allShops.find(s => s.id === user?.shop_id);
          const admin = admins.find(a => a.id === shop?.admin_id);
          
          return (
            t.username?.toLowerCase().includes(searchTerm) ||
            t.card_number?.includes(searchTerm) ||
            shop?.shop_name?.toLowerCase().includes(searchTerm) ||
            admin?.name?.toLowerCase().includes(searchTerm)
          );
        }
      });
    }

    setFilteredTransactions(filtered);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const toggleAdminExpansion = (adminId: number) => {
    const newExpanded = new Set(expandedAdmins);
    if (newExpanded.has(adminId)) {
      newExpanded.delete(adminId);
    } else {
      newExpanded.add(adminId);
    }
    setExpandedAdmins(newExpanded);
  };

  const toggleShopExpansion = (shopId: number) => {
    const newExpanded = new Set(expandedShops);
    if (newExpanded.has(shopId)) {
      newExpanded.delete(shopId);
    } else {
      newExpanded.add(shopId);
    }
    setExpandedShops(newExpanded);
  };

  const getShopsForAdmin = (adminId: number) => {
    return allShops.filter(shop => shop.admin_id === adminId);
  };

  const getUsersForShop = (shopId: number) => {
    return allUsers.filter(user => user.shop_id === shopId);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateAdminStats = (adminId: number) => {
    const shops = getShopsForAdmin(adminId);
    const shopIds = shops.map(s => s.id);
    const users = allUsers.filter(u => shopIds.includes(u.shop_id));
    const transactions = allTransactions.filter(t => {
      const user = allUsers.find(u => u.id === t.user_id);
      return user && shopIds.includes(user.shop_id);
    });

    return {
      shopCount: shops.length,
      userCount: users.length,
      transactionCount: transactions.length,
      totalBalance: shops.reduce((sum, shop) => sum + shop.balance, 0)
    };
  };

  const handlePasswordChange = (admin: Admin) => {
    setSelectedAdmin(admin);
    setShowPasswordModal(true);
  };

  const handleBalanceChange = (admin: Admin) => {
    setSelectedAdmin(admin);
    setShowBalanceModal(true);
  };

  const submitPasswordChange = async () => {
    if (!selectedAdmin || !newPassword) return;

    setModalLoading(true);
    setModalError('');

    try {
      await superAdminAPI.changeAdminPassword(selectedAdmin.id, newPassword);
      setModalSuccess(true);
      setTimeout(() => {
        closeModals();
      }, 1500);
    } catch (error: any) {
      setModalError(error.message || 'Erreur lors du changement de mot de passe');
    } finally {
      setModalLoading(false);
    }
  };

  const submitBalanceChange = async () => {
    if (!selectedAdmin || !balanceAmount) return;

    const amount = parseFloat(balanceAmount);
    if (amount <= 0) {
      setModalError('Le montant doit être supérieur à 0');
      return;
    }

    setModalLoading(true);
    setModalError('');

    try {
      const result = await superAdminAPI.updateAdminBalance(selectedAdmin.id, amount, balanceType);
      
      // Mettre à jour le solde de l'admin localement
      setAdmins(admins.map(admin => 
        admin.id === selectedAdmin.id 
          ? { ...admin, balance: result.newBalance }
          : admin
      ));

      setModalSuccess(true);
      setTimeout(() => {
        closeModals();
      }, 1500);
    } catch (error: any) {
      setModalError(error.message || 'Erreur lors de la modification du solde');
    } finally {
      setModalLoading(false);
    }
  };

  const closeModals = () => {
    setShowPasswordModal(false);
    setShowBalanceModal(false);
    setSelectedAdmin(null);
    setNewPassword('');
    setBalanceAmount('');
    setBalanceType('add');
    setModalError('');
    setModalSuccess(false);
  };

  const handleCreateAdmin = async () => {
    if (!newAdminData.name || !newAdminData.password || !newAdminData.card_number) {
      setModalError('Tous les champs sont requis');
      return;
    }

    setModalLoading(true);
    setModalError('');

    try {
      // Simuler la création d'un admin
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const newAdmin: Admin = {
        id: admins.length + 1,
        name: newAdminData.name,
        username: newAdminData.name.toLowerCase().replace(/\s+/g, '_'),
        card_number: newAdminData.card_number.replace(/(\d{4})(?=\d)/g, '$1 '),
        balance: 0,
        created_at: new Date().toISOString()
      };
      
      setAdmins([...admins, newAdmin]);
      setModalSuccess(true);
      setTimeout(() => {
        closeCreateAdminModal();
      }, 1500);
    } catch (error: any) {
      setModalError(error.message || 'Erreur lors de la création de l\'admin');
    } finally {
      setModalLoading(false);
    }
  };

  const closeCreateAdminModal = () => {
    setShowCreateAdminModal(false);
    setNewAdminData({ name: '', password: '', card_number: '' });
    setModalError('');
    setModalSuccess(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Admins</p>
              <p className="text-3xl font-bold text-gray-900">{admins.length}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <Crown className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Boutiques</p>
              <p className="text-3xl font-bold text-gray-900">{allShops.length}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <Store className="h-8 w-8 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Utilisateurs</p>
              <p className="text-3xl font-bold text-gray-900">{allUsers.length}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <Users className="h-8 w-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Volume Net Global</p>
              <p className={`text-3xl font-bold ${volumeStats.netVolume >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {volumeStats.netVolume >= 0 ? '+' : ''}{volumeStats.netVolume.toFixed(0)} TND
              </p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Calculator className="h-8 w-8 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-xl shadow-lg">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('admins')}
              className={`py-4 px-2 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                activeTab === 'admins'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Crown className="h-5 w-5" />
              <span>Admins & Boutiques</span>
            </button>
            <button
              onClick={() => setActiveTab('transactions')}
              className={`py-4 px-2 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                activeTab === 'transactions'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <History className="h-5 w-5" />
              <span>Historique Global</span>
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'admins' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                <h2 className="text-2xl font-bold text-gray-900">Gestion des Administrateurs</h2>
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowCreateAdminModal(true)}
                    className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Nouvel admin</span>
                  </button>
                </div>
              </div>
              
              {admins.map((admin) => {
                const isAdminExpanded = expandedAdmins.has(admin.id);
                const shops = getShopsForAdmin(admin.id);
                const stats = calculateAdminStats(admin.id);
                
                return (
                  <div key={admin.id} className="border border-gray-200 rounded-lg overflow-hidden">
                    {/* Admin Header */}
                    <div className="bg-purple-50 p-4">
                      <div className="flex items-center justify-between">
                        <div 
                          className="flex items-center space-x-4 cursor-pointer hover:bg-purple-100 p-2 rounded-lg transition-colors flex-1"
                          onClick={() => toggleAdminExpansion(admin.id)}
                        >
                          <div className="flex items-center space-x-2">
                            {isAdminExpanded ? (
                              <ChevronDown className="h-5 w-5 text-gray-500" />
                            ) : (
                              <ChevronRight className="h-5 w-5 text-gray-500" />
                            )}
                            <Crown className="h-6 w-6 text-purple-600" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{admin.name}</h3>
                            <p className="text-sm text-gray-500">@{admin.username}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-6">
                          <div className="text-center">
                            <p className="text-sm text-gray-500">Solde</p>
                            <p className="text-lg font-bold text-purple-600">{admin.balance.toFixed(2)} TND</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-gray-500">Boutiques</p>
                            <p className="text-lg font-bold text-blue-600">{stats.shopCount}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-gray-500">Utilisateurs</p>
                            <p className="text-lg font-bold text-green-600">{stats.userCount}</p>
                          </div>
                          
                          {/* Action Buttons */}
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handlePasswordChange(admin)}
                              className="flex items-center space-x-1 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
                            >
                              <Edit className="h-4 w-4" />
                              <span>MDP</span>
                            </button>
                            <button
                              onClick={() => handleBalanceChange(admin)}
                              className="flex items-center space-x-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                            >
                              <TrendingUp className="h-4 w-4" />
                              <span>Solde</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Admin Details */}
                    {isAdminExpanded && (
                      <div className="p-6 bg-white">
                        <h4 className="text-lg font-semibold text-gray-900 mb-4">
                          Boutiques de {admin.name}
                        </h4>
                        
                        {shops.length > 0 ? (
                          <div className="space-y-4">
                            {shops.map((shop) => {
                              const isShopExpanded = expandedShops.has(shop.id);
                              const users = getUsersForShop(shop.id);
                              
                              return (
                                <div key={shop.id} className="border border-gray-200 rounded-lg overflow-hidden">
                                  <div 
                                    className="bg-gray-50 p-4 cursor-pointer hover:bg-gray-100 transition-colors"
                                    onClick={() => toggleShopExpansion(shop.id)}
                                  >
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center space-x-3">
                                        {isShopExpanded ? (
                                          <ChevronDown className="h-4 w-4 text-gray-500" />
                                        ) : (
                                          <ChevronRight className="h-4 w-4 text-gray-500" />
                                        )}
                                        <Store className="h-5 w-5 text-blue-600" />
                                        <div>
                                          <h5 className="font-medium text-gray-900">{shop.shop_name}</h5>
                                         <p className="text-sm text-gray-500">@{shop.username}</p>
                                         <p className="text-sm text-gray-500">{shop.card_number}</p>
                                        </div>
                                      </div>
                                      <div className="flex items-center space-x-4">
                                        <div className="text-center">
                                          <p className="text-xs text-gray-500">Solde</p>
                                          <p className="text-sm font-bold text-green-600">{shop.balance.toFixed(2)} TND</p>
                                        </div>
                                        <div className="text-center">
                                          <p className="text-xs text-gray-500">Utilisateurs</p>
                                          <p className="text-sm font-bold text-blue-600">{users.length}</p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  {isShopExpanded && users.length > 0 && (
                                    <div className="p-4 bg-white">
                                      <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                          <thead className="bg-gray-50">
                                            <tr>
                                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Utilisateur</th>
                                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Carte</th>
                                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Solde</th>
                                            </tr>
                                          </thead>
                                          <tbody className="bg-white divide-y divide-gray-200">
                                            {users.map((user) => (
                                              <tr key={user.id} className="hover:bg-gray-50">
                                                <td className="px-4 py-2 text-sm text-gray-900">#{user.id}</td>
                                                <td className="px-4 py-2 text-sm font-medium text-gray-900">{user.username}</td>
                                                <td className="px-4 py-2 text-sm font-mono text-gray-900">{user.card_number}</td>
                                                <td className="px-4 py-2 text-sm font-bold text-green-600">{user.balance.toFixed(2)} TND</td>
                                              </tr>
                                            ))}
                                          </tbody>
                                        </table>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-center py-8">
                            <Store className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-medium text-gray-900">
                              Aucune boutique
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                              Cet admin n'a pas encore de boutiques
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Historique Global des Transactions</h2>
                
                {/* Volume Stats */}
                <div className="flex space-x-4">
                  <div className="bg-green-50 border border-green-200 px-4 py-2 rounded-lg">
                    <p className="text-sm text-green-600 font-medium">Total Dépôts</p>
                    <p className="text-lg font-bold text-green-700">+{volumeStats.totalDeposits.toFixed(2)} TND</p>
                  </div>
                  <div className="bg-red-50 border border-red-200 px-4 py-2 rounded-lg">
                    <p className="text-sm text-red-600 font-medium">Total Retraits</p>
                    <p className="text-lg font-bold text-red-700">{volumeStats.totalWithdrawals.toFixed(2)} TND</p>
                  </div>
                  <div className={`border px-4 py-2 rounded-lg ${
                    volumeStats.netVolume >= 0 
                      ? 'bg-blue-50 border-blue-200' 
                      : 'bg-orange-50 border-orange-200'
                  }`}>
                    <p className={`text-sm font-medium ${
                      volumeStats.netVolume >= 0 ? 'text-blue-600' : 'text-orange-600'
                    }`}>
                      Volume Net Global
                    </p>
                    <p className={`text-lg font-bold ${
                      volumeStats.netVolume >= 0 ? 'text-blue-700' : 'text-orange-700'
                    }`}>
                      {volumeStats.netVolume >= 0 ? '+' : ''}{volumeStats.netVolume.toFixed(2)} TND
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Filters */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    placeholder="Rechercher De → Vers ou numéro de carte..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <select
                    value={filters.type}
                    onChange={(e) => handleFilterChange('type', e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Tous les types</option>
                    <option value="admin_shop">Admin → Boutique</option>
                    <option value="deposit">Dépôts</option>
                    <option value="withdraw">Retraits</option>
                  </select>
                </div>

                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="date"
                    value={filters.date}
                    onChange={(e) => handleFilterChange('date', e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <button
                  onClick={() => setFilters({ type: '', date: '', search: '' })}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Réinitialiser
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Heure</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">De → Vers</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Détails</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Montant</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredTransactions.map((transaction) => {
                      const user = allUsers.find(u => u.id === transaction.user_id);
                      const shop = allShops.find(s => s.id === user?.shop_id);
                      const admin = admins.find(a => a.id === shop?.admin_id);
                      const isAdminTransaction = transaction.transaction_type === 'admin_shop';
                      const isDeposit = transaction.type === 'deposit';
                      
                      return (
                        <tr key={transaction.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatDate(transaction.created_at)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {isAdminTransaction ? (
                              <div className="flex items-center space-x-2">
                                <span className="text-purple-600">{transaction.admin_name}</span>
                                <span className="text-gray-400">→</span>
                                <span className="text-blue-600">{transaction.shop_name}</span>
                              </div>
                            ) : (
                              <div className="flex items-center space-x-2">
                                <span className="text-blue-600">{shop?.shop_name || '-'}</span>
                                <span className="text-gray-400">→</span>
                                <span className="text-green-600">{transaction.username || '-'}</span>
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {isAdminTransaction ? (
                              <span className="text-gray-600">
                                {transaction.type === 'transfer_to_shop' ? 'Transfert de solde' : 'Récupération de solde'}
                              </span>
                            ) : (
                              <div>
                                <div className="text-purple-600 text-xs">Admin: {admin?.name || '-'}</div>
                                <div className="font-mono text-sm">{transaction.card_number || '-'}</div>
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              isAdminTransaction
                                ? transaction.type === 'transfer_to_shop'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-orange-100 text-orange-800'
                                : isDeposit 
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                            }`}>
                              {isAdminTransaction
                                ? transaction.type === 'transfer_to_shop'
                                  ? 'Transfert vers boutique'
                                  : 'Récupération depuis boutique'
                                : isDeposit ? 'Dépôt' : 'Retrait'
                              }
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold">
                            <span className={
                              isAdminTransaction
                                ? transaction.type === 'transfer_to_shop'
                                  ? 'text-blue-600'
                                  : 'text-orange-600'
                                : isDeposit ? 'text-green-600' : 'text-red-600'
                            }>
                              {(isAdminTransaction && transaction.type === 'transfer_to_shop') || isDeposit ? '+' : ''}{
                                transaction.amount.toFixed(2)
                              } TND
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              transaction.status === 'completed' 
                                ? 'bg-green-100 text-green-800'
                                : transaction.status === 'pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {transaction.status === 'completed' ? 'Terminé' :
                               transaction.status === 'pending' ? 'En attente' : 'Échec'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {filteredTransactions.length === 0 && (
                <div className="text-center py-12">
                  <History className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">
                    Aucune transaction trouvée
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {filters.type || filters.date || filters.search 
                      ? 'Essayez de modifier vos filtres' 
                      : 'Les transactions apparaîtront ici'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && selectedAdmin && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                Changer le mot de passe - {selectedAdmin.name}
              </h2>
              <button
                onClick={closeModals}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              {modalError && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {modalError}
                </div>
              )}

              {modalSuccess && (
                <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                  Mot de passe changé avec succès !
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nouveau mot de passe
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <div className="mt-6 flex space-x-3">
                <button
                  onClick={closeModals}
                  disabled={modalLoading || modalSuccess}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={submitPasswordChange}
                  disabled={modalLoading || modalSuccess || !newPassword}
                  className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {modalLoading ? 'Changement...' : modalSuccess ? 'Changé !' : 'Changer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Balance Change Modal */}
      {showBalanceModal && selectedAdmin && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                Modifier le solde - {selectedAdmin.name}
              </h2>
              <button
                onClick={closeModals}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Solde actuel admin:</span>
                  <span className="font-bold text-purple-600">{selectedAdmin.balance.toFixed(2)} TND</span>
                </div>
              </div>

              {modalError && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {modalError}
                </div>
              )}

              {modalSuccess && (
                <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                  Solde modifié avec succès !
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Type d'opération
                  </label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="add"
                        checked={balanceType === 'add'}
                        onChange={(e) => setBalanceType(e.target.value as 'add' | 'subtract')}
                        className="mr-2"
                      />
                      <Plus className="h-4 w-4 text-green-600 mr-1" />
                      Ajouter
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="subtract"
                        checked={balanceType === 'subtract'}
                        onChange={(e) => setBalanceType(e.target.value as 'add' | 'subtract')}
                        className="mr-2"
                      />
                      <Minus className="h-4 w-4 text-red-600 mr-1" />
                      Retirer
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Montant
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={balanceAmount}
                    onChange={(e) => setBalanceAmount(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              <div className="mt-6 flex space-x-3">
                <button
                  onClick={closeModals}
                  disabled={modalLoading || modalSuccess}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={submitBalanceChange}
                  disabled={modalLoading || modalSuccess || !balanceAmount}
                  className={`flex-1 px-4 py-3 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
                    balanceType === 'add' 
                      ? 'bg-green-600 hover:bg-green-700' 
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {modalLoading ? 'Traitement...' : modalSuccess ? 'Terminé !' : 
                   balanceType === 'add' ? 'Ajouter' : 'Retirer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Admin Modal */}
      {showCreateAdminModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                Créer un nouvel administrateur
              </h2>
              <button
                onClick={closeCreateAdminModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6">
              {modalError && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
                  <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
                  <span className="text-red-700 text-sm">{modalError}</span>
                </div>
              )}

              {modalSuccess && (
                <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                  <span className="text-green-700 text-sm">Administrateur créé avec succès !</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom de l'administrateur
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      value={newAdminData.name}
                      onChange={(e) => setNewAdminData({ ...newAdminData, name: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      placeholder="Admin Régional"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mot de passe
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="password"
                      value={newAdminData.password}
                      onChange={(e) => setNewAdminData({ ...newAdminData, password: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Numéro de carte
                  </label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      value={newAdminData.card_number}
                      onChange={(e) => setNewAdminData({ ...newAdminData, card_number: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      placeholder="1234 5678 9123 4567"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex space-x-3">
                <button
                  onClick={closeCreateAdminModal}
                  disabled={modalLoading || modalSuccess}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleCreateAdmin}
                  disabled={modalLoading || modalSuccess}
                  className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {modalLoading ? 'Création...' : modalSuccess ? 'Créé !' : 'Créer'}
                </button>
              </div>
            </div>

            <div className="px-6 pb-6">
              <p className="text-xs text-gray-500 text-center">
                Le nom d'utilisateur sera généré automatiquement à partir du nom.<br/>
                Le numéro de carte doit contenir exactement 16 chiffres.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminDashboard;