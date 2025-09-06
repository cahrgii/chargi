import React, { useState, useEffect } from 'react';
import { Store, Users, History, ChevronDown, ChevronRight, TrendingUp, CreditCard, Edit, Plus, Minus, Calculator, Settings, Search, Filter, Calendar } from 'lucide-react';
import { Shop, User, Transaction, VolumeStats } from '../types';
import { adminAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CreateShopModal from './CreateShopModal';
import ChangePasswordModal from './ChangePasswordModal';

const AdminDashboard: React.FC = () => {
  const [shops, setShops] = useState<Shop[]>([]);
  const [filteredShops, setFilteredShops] = useState<Shop[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [expandedShops, setExpandedShops] = useState<Set<number>>(new Set());
  const [activeTab, setActiveTab] = useState<'shops' | 'transactions'>('shops');
  const [loading, setLoading] = useState(true);
  const [volumeStats, setVolumeStats] = useState<VolumeStats>({ totalDeposits: 0, totalWithdrawals: 0, netVolume: 0 });
  
  // Modals
  const [filters, setFilters] = useState({
    type: '',
    date: '',
    search: ''
  });
  
  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };
  const [filteredTransactions, setFilteredTransactions] = useState<any[]>([]);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [showCreateShopModal, setShowCreateShopModal] = useState(false);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [balanceAmount, setBalanceAmount] = useState('');
  const [balanceType, setBalanceType] = useState<'add' | 'subtract'>('add');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [modalSuccess, setModalSuccess] = useState(false);

  const { user, userType, updateBalance } = useAuth();

  useEffect(() => {
    loadAdminData();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredShops(shops);
    } else {
      const filtered = shops.filter(shop => 
        shop.shop_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shop.card_number.includes(searchQuery)
      );
      setFilteredShops(filtered);
    }
  }, [searchQuery, shops]);

  useEffect(() => {
    calculateVolumeStats();
  }, [allTransactions]);

  useEffect(() => {
    applyTransactionFilters();
  }, [filters, allTransactions]);

  const applyTransactionFilters = () => {
    let filtered = [...allTransactions];

    // Filtre par type
    if (filters.type) {
      if (filters.type === 'admin_shop') {
        filtered = filtered.filter(t => t.transaction_type === 'admin_shop');
      } else if (filters.type === 'deposit') {
        filtered = filtered.filter(t => t.type === 'deposit' && t.transaction_type !== 'admin_shop');
      } else if (filters.type === 'withdraw') {
        filtered = filtered.filter(t => t.type === 'withdraw' && t.transaction_type !== 'admin_shop');
      }
    }

    // Filtre par date
    if (filters.date) {
      const filterDate = new Date(filters.date);
      filtered = filtered.filter(t => {
        const transactionDate = new Date(t.created_at);
        return transactionDate.toDateString() === filterDate.toDateString();
      });
    }

    // Filtre par recherche
    if (filters.search.trim()) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(t => {
        const user = allUsers.find(u => u.id === t.user_id);
        const shop = shops.find(s => s.id === user?.shop_id);
        
        return (
          t.username?.toLowerCase().includes(searchTerm) ||
          t.card_number?.includes(searchTerm) ||
          shop?.shop_name?.toLowerCase().includes(searchTerm) ||
          (t.transaction_type === 'admin_shop' && 'admin'.includes(searchTerm))
        );
      });
    }

    setFilteredTransactions(filtered);
  };

  const loadAdminData = async () => {
    try {
      const [shopsData, usersData, transactionsData] = await Promise.all([
        adminAPI.getShops(),
        adminAPI.getAllUsers(),
        adminAPI.getAllTransactions()
      ]);
      
      setShops(shopsData);
      setFilteredShops(shopsData);
      setAllUsers(usersData);
      setAllTransactions(transactionsData);
    } catch (error) {
      console.error('Erreur lors du chargement des données admin:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateVolumeStats = () => {
    // Calculer seulement sur les transactions boutique→utilisateur
    const userTransactions = allTransactions.filter(t => t.transaction_type === 'shop_user' || !t.transaction_type);
    
    const totalDeposits = userTransactions
      .filter(t => t.type === 'deposit')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalWithdrawals = userTransactions
      .filter(t => t.type === 'withdraw')
      .reduce((sum, t) => sum + t.amount, 0);

    const netVolume = totalDeposits - totalWithdrawals;

    setVolumeStats({ totalDeposits, totalWithdrawals, netVolume });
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

  const getUsersForShop = (shopId: number) => {
    return allUsers.filter(user => user.shop_id === shopId);
  };

  const getTransactionsForShop = (shopId: number) => {
    return allTransactions.filter(transaction => {
      const user = allUsers.find(u => u.id === transaction.user_id);
      return user && user.shop_id === shopId;
    });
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

  const calculateShopStats = (shopId: number) => {
    const users = getUsersForShop(shopId);
    const transactions = getTransactionsForShop(shopId);
    
    const totalDeposits = transactions
      .filter(t => t.type === 'deposit')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalWithdrawals = transactions
      .filter(t => t.type === 'withdraw')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      userCount: users.length,
      transactionCount: transactions.length,
      totalDeposits,
      totalWithdrawals
    };
  };

  const handlePasswordChange = (shop: Shop) => {
    setSelectedShop(shop);
    setShowPasswordModal(true);
  };

  const handleBalanceChange = (shop: Shop) => {
    setSelectedShop(shop);
    setShowBalanceModal(true);
  };

  const submitPasswordChange = async () => {
    if (!selectedShop || !newPassword) return;

    setModalLoading(true);
    setModalError('');

    try {
      await adminAPI.changeShopPassword(selectedShop.id, newPassword);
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
    if (!selectedShop || !balanceAmount) return;

    const amount = parseFloat(balanceAmount);
    if (amount <= 0) {
      setModalError('Le montant doit être supérieur à 0');
      return;
    }

    if (balanceType === 'add' && user && amount > user.balance) {
      setModalError('Solde admin insuffisant');
      return;
    }

    setModalLoading(true);
    setModalError('');

    try {
      const result = await adminAPI.updateShopBalance(selectedShop.id, amount, balanceType);
      
      // Mettre à jour le solde de la boutique localement
      setShops(shops.map(shop => 
        shop.id === selectedShop.id 
          ? { ...shop, balance: result.newBalance }
          : shop
      ));

      // Mettre à jour le solde de l'admin
      if (user) {
        const newAdminBalance = balanceType === 'add' 
          ? user.balance - amount 
          : user.balance + amount;
        updateBalance(newAdminBalance);
      }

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
    setSelectedShop(null);
    setNewPassword('');
    setBalanceAmount('');
    setBalanceType('add');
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
              <p className="text-gray-500 text-sm font-medium">Mes Boutiques</p>
              <p className="text-3xl font-bold text-gray-900">{shops.length}</p>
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
              <p className="text-gray-500 text-sm font-medium">Total Transactions</p>
              <p className="text-3xl font-bold text-gray-900">{allTransactions.length}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <History className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Volume Net</p>
              <p className={`text-3xl font-bold ${volumeStats.netVolume >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {volumeStats.netVolume >= 0 ? '+' : ''}{volumeStats.netVolume.toFixed(0)}€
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
              onClick={() => setActiveTab('shops')}
              className={`py-4 px-2 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                activeTab === 'shops'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Store className="h-5 w-5" />
              <span>Mes Boutiques & Utilisateurs</span>
            </button>
            <button
              onClick={() => setActiveTab('transactions')}
              className={`py-4 px-2 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                activeTab === 'transactions'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <History className="h-5 w-5" />
              <span>Historique Global</span>
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'shops' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                <h2 className="text-2xl font-bold text-gray-900">Gestion de mes Boutiques</h2>
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowCreateShopModal(true)}
                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Nouvelle boutique</span>
                  </button>
                </div>
              </div>
              
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher par nom de boutique ou numéro de carte (ex: Boutique Demo ou 5555 6666)..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              {filteredShops.map((shop) => {
                const isExpanded = expandedShops.has(shop.id);
                const users = getUsersForShop(shop.id);
                const stats = calculateShopStats(shop.id);
                
                return (
                  <div key={shop.id} className="border border-gray-200 rounded-lg overflow-hidden">
                    {/* Shop Header */}
                    <div className="bg-gray-50 p-4">
                      <div className="flex items-center justify-between">
                        <div 
                          className="flex items-center space-x-4 cursor-pointer hover:bg-gray-100 p-2 rounded-lg transition-colors flex-1"
                          onClick={() => toggleShopExpansion(shop.id)}
                        >
                          <div className="flex items-center space-x-2">
                            {isExpanded ? (
                              <ChevronDown className="h-5 w-5 text-gray-500" />
                            ) : (
                              <ChevronRight className="h-5 w-5 text-gray-500" />
                            )}
                            <Store className="h-6 w-6 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{shop.shop_name}</h3>
                            <p className="text-sm text-gray-500">@{shop.username}</p>
                            <p className="text-sm text-gray-500">{shop.card_number}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-6">
                          <div className="text-center">
                            <p className="text-sm text-gray-500">Solde</p>
                            <p className="text-lg font-bold text-green-600">{shop.balance.toFixed(2)} TND</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-gray-500">Utilisateurs</p>
                            <p className="text-lg font-bold text-blue-600">{stats.userCount}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-gray-500">Transactions</p>
                            <p className="text-lg font-bold text-purple-600">{stats.transactionCount}</p>
                          </div>
                          
                          {/* Action Buttons */}
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handlePasswordChange(shop)}
                              className="flex items-center space-x-1 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
                            >
                              <Edit className="h-4 w-4" />
                              <span>MDP</span>
                            </button>
                            <button
                              onClick={() => handleBalanceChange(shop)}
                              className="flex items-center space-x-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                            >
                              <TrendingUp className="h-4 w-4" />
                              <span>Solde</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Shop Details */}
                    {isExpanded && (
                      <div className="p-6 bg-white">
                        <h4 className="text-lg font-semibold text-gray-900 mb-4">
                          Utilisateurs de {shop.shop_name}
                        </h4>
                        
                        {users.length > 0 ? (
                          <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                              <thead className="bg-gray-50">
                                <tr>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    ID
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Utilisateur
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Numéro de Carte
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Solde
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date de Création
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {users.map((user) => (
                                  <tr key={user.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                      #{user.id}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="flex items-center">
                                        <div className="bg-blue-100 p-2 rounded-lg mr-3">
                                          <CreditCard className="h-4 w-4 text-blue-600" />
                                        </div>
                                        <div className="text-sm font-medium text-gray-900">
                                          {user.username}
                                        </div>
                                      </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                                      {user.card_number}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <span className="text-lg font-bold text-green-600">
                                        {user.balance.toFixed(2)} TND
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                      {formatDate(user.created_at)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="text-center py-8">
                            <Users className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-medium text-gray-900">
                              Aucun utilisateur
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                              Cette boutique n'a pas encore d'utilisateurs
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {filteredShops.length === 0 && !loading && (
                <div className="text-center py-12">
                  <Store className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">
                    {searchQuery ? 'Aucune boutique trouvée' : 'Aucune boutique'}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {searchQuery ? 'Essayez avec un autre terme de recherche' : 'Commencez par créer une nouvelle boutique'}
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                <h2 className="text-2xl font-bold text-gray-900">Historique Global des Transactions</h2>
                
                {/* Totals */}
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
                      Volume Net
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
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    placeholder="Rechercher utilisateur, boutique ou carte..."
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
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date & Heure
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        De → Vers
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Détails
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Montant
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Statut
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {allTransactions.filter(transaction => {
                      // Appliquer les filtres
                      if (filters.type) {
                        if (filters.type === 'admin_shop' && transaction.transaction_type !== 'admin_shop') return false;
                        if (filters.type === 'deposit' && (transaction.type !== 'deposit' || transaction.transaction_type === 'admin_shop')) return false;
                        if (filters.type === 'withdraw' && (transaction.type !== 'withdraw' || transaction.transaction_type === 'admin_shop')) return false;
                      }
                      
                      if (filters.date) {
                        const filterDate = new Date(filters.date);
                        const transactionDate = new Date(transaction.created_at);
                        if (transactionDate.toDateString() !== filterDate.toDateString()) return false;
                      }
                      
                      if (filters.search.trim()) {
                        const searchTerm = filters.search.toLowerCase();
                        const user = allUsers.find(u => u.id === transaction.user_id);
                        const shop = shops.find(s => s.id === user?.shop_id);
                        
                        const matches = (
                          transaction.username?.toLowerCase().includes(searchTerm) ||
                          transaction.card_number?.includes(searchTerm) ||
                          shop?.shop_name?.toLowerCase().includes(searchTerm) ||
                          (transaction.transaction_type === 'admin_shop' && 'admin'.includes(searchTerm))
                        );
                        
                        if (!matches) return false;
                      }
                      
                      return true;
                    }).map((transaction) => {
                      const user = allUsers.find(u => u.id === transaction.user_id);
                      const shop = shops.find(s => s.id === user?.shop_id);
                      const isAdminTransaction = transaction.transaction_type === 'admin_shop';
                      const isDeposit = transaction.type === 'deposit';
                      const finalAmount = isDeposit ? transaction.amount : transaction.amount * 0.9;
                      
                      return (
                        <tr key={transaction.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatDate(transaction.created_at)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {isAdminTransaction ? (
                              <div className="flex items-center space-x-2">
                                <span className="text-purple-600 font-medium">Admin</span>
                                <span className="text-gray-400">→</span>
                                <span className="text-blue-600">{transaction.shop_name}</span>
                              </div>
                            ) : (
                              <div className="flex items-center space-x-2">
                                <span className="text-blue-600">{shop?.shop_name}</span>
                                <span className="text-gray-400">→</span>
                                <span className="text-green-600">{transaction.username}</span>
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {isAdminTransaction ? (
                              <span className="text-gray-600">
                                {transaction.type === 'transfer_to_shop' ? 'Transfert de solde' : 'Récupération de solde'}
                              </span>
                            ) : (
                              <span className="font-mono text-sm">{transaction.card_number}</span>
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

              {allTransactions.length === 0 && (
                <div className="text-center py-12">
                  <History className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">
                    Aucune transaction trouvée
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Les transactions apparaîtront ici
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && selectedShop && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                Changer le mot de passe - {selectedShop.shop_name}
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
      {showBalanceModal && selectedShop && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                Modifier le solde - {selectedShop.shop_name}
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
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">Solde actuel boutique:</span>
                  <span className="font-bold text-green-600">{selectedShop.balance.toFixed(2)} TND</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Mon solde admin:</span>
                  <span className="font-bold text-blue-600">{user?.balance.toFixed(2)} TND</span>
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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

      {/* Create Shop Modal */}
      <CreateShopModal
        isOpen={showCreateShopModal}
        onClose={() => setShowCreateShopModal(false)}
        onShopCreated={loadAdminData}
      />
    </div>
  );
};

export default AdminDashboard;