import React, { useState, useEffect } from 'react';
import { Calendar, Filter, ArrowDownCircle, ArrowUpCircle, Search } from 'lucide-react';
import { Transaction } from '../types';
import { transactionsAPI } from '../services/api';

const TransactionHistory: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: '',
    date: '',
    search: ''
  });

  useEffect(() => {
    loadTransactions();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, transactions]);

  const loadTransactions = async () => {
    try {
      const data = await transactionsAPI.list();
      setTransactions(data);
      setFilteredTransactions(data);
    } catch (error) {
      console.error('Erreur lors du chargement de l\'historique:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...transactions];

    // Filter by type
    if (filters.type) {
      filtered = filtered.filter(t => t.type === filters.type);
    }

    // Filter by date
    if (filters.date) {
      filtered = filtered.filter(t => 
        new Date(t.created_at).toDateString() === new Date(filters.date).toDateString()
      );
    }

    // Filter by search
    if (filters.search) {
      filtered = filtered.filter(t => 
        (t.username && t.username.toLowerCase().includes(filters.search.toLowerCase())) ||
        (t.card_number && t.card_number.includes(filters.search))
      );
    }

    setFilteredTransactions(filtered);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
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

  const calculateTotals = () => {
    const deposits = filteredTransactions
      .filter(t => t.type === 'deposit')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const withdrawals = filteredTransactions
      .filter(t => t.type === 'withdraw')
      .reduce((sum, t) => sum + t.amount, 0);

    const netVolume = deposits - (withdrawals * 0.9);

    return { deposits, withdrawals, netVolume };
  };

  const totals = calculateTotals();

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <h2 className="text-2xl font-bold text-gray-900">
          Historique des Transactions
        </h2>
        
        {/* Totals */}
        <div className="flex space-x-4">
          <div className="bg-green-50 border border-green-200 px-4 py-2 rounded-lg">
            <p className="text-sm text-green-600 font-medium">Dépôts</p>
            <p className="text-lg font-bold text-green-700">+{totals.deposits.toFixed(2)} TND</p>
          </div>
          <div className="bg-red-50 border border-red-200 px-4 py-2 rounded-lg">
            <p className="text-sm text-red-600 font-medium">Retraits</p>
            <p className="text-lg font-bold text-red-700">{totals.withdrawals.toFixed(2)} TND</p>
          </div>
          <div className={`border px-4 py-2 rounded-lg ${
            totals.netVolume >= 0 
              ? 'bg-blue-50 border-blue-200' 
              : 'bg-orange-50 border-orange-200'
          }`}>
            <p className={`text-sm font-medium ${
              totals.netVolume >= 0 ? 'text-blue-600' : 'text-orange-600'
            }`}>
              Volume Net
            </p>
            <p className={`text-lg font-bold ${
              totals.netVolume >= 0 ? 'text-blue-700' : 'text-orange-700'
            }`}>
              {totals.netVolume >= 0 ? '+' : ''}{totals.netVolume.toFixed(2)} TND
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
            placeholder="Rechercher utilisateur ou carte..."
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

      {/* Transactions Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Heure
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Utilisateur
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Carte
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
              {filteredTransactions.map((transaction) => {
                const isDeposit = transaction.type === 'deposit';
                const finalAmount = isDeposit ? transaction.amount : transaction.amount * 0.9;
                
                return (
                  <tr key={transaction.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(transaction.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {transaction.username || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                      {transaction.card_number || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`flex items-center space-x-2 ${isDeposit ? 'text-green-600' : 'text-red-600'}`}>
                        {isDeposit ? (
                          <ArrowDownCircle className="h-4 w-4" />
                        ) : (
                          <ArrowUpCircle className="h-4 w-4" />
                        )}
                        <span className="text-sm font-medium">
                          {isDeposit ? 'Dépôt' : 'Retrait'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold">
                      <span className={isDeposit ? 'text-green-600' : 'text-red-600'}>
                        {isDeposit ? '+' : ''}{finalAmount.toFixed(2)} TND
                      </span>
                      {!isDeposit && (
                        <span className="text-xs text-gray-500 ml-1">
                          (sur {transaction.amount.toFixed(2)} TND)
                        </span>
                      )}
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
            <Calendar className="mx-auto h-12 w-12 text-gray-400" />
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
    </div>
  );
};

export default TransactionHistory;