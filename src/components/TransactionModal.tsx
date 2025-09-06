import React, { useState } from 'react';
import { X, ArrowDownCircle, ArrowUpCircle, AlertCircle, CheckCircle, Euro } from 'lucide-react';
import { User } from '../types';
import { transactionsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  type: 'deposit' | 'withdraw';
  onComplete: () => void;
}

const TransactionModal: React.FC<TransactionModalProps> = ({ 
  isOpen, 
  onClose, 
  user, 
  type, 
  onComplete 
}) => {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { updateShopBalance, shop } = useAuth();

  const isDeposit = type === 'deposit';
  const title = isDeposit ? 'Recharger' : 'Retirer';
  const Icon = isDeposit ? ArrowDownCircle : ArrowUpCircle;
  const buttonColor = isDeposit ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const numAmount = parseFloat(amount);
    if (numAmount <= 0) {
      setError('Le montant doit être supérieur à 0');
      return;
    }

    if (!isDeposit && numAmount > user.balance) {
      setError('Solde insuffisant pour ce retrait');
      return;
    }

    // Vérifier si la boutique a assez de solde pour un dépôt
    if (isDeposit && shop && numAmount > shop.balance) {
      setError('Solde boutique insuffisant pour cette recharge');
      return;
    }

    // Vérifier que l'utilisateur appartient à la boutique connectée
    if (shop && user.shop_id !== shop.id) {
      setError('Utilisateur non autorisé pour cette boutique');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (isDeposit) {
        await transactionsAPI.deposit(user.id, numAmount);
        // Mettre à jour le solde de la boutique (déduire le montant)
        if (shop) {
          updateShopBalance(shop.balance - numAmount);
        }
      } else {
        await transactionsAPI.withdraw(user.id, numAmount);
        // Mettre à jour le solde de la boutique (ajouter le montant après commission)
        if (shop) {
          updateShopBalance(shop.balance + (numAmount * 0.9));
        }
      }
      
      setSuccess(true);
      setTimeout(() => {
        onComplete();
        handleClose();
      }, 1500);
    } catch (err: any) {
      setError(err.message || `Erreur lors du ${type === 'deposit' ? 'dépôt' : 'retrait'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setAmount('');
    setError('');
    setSuccess(false);
    onClose();
  };

  const calculateFinalAmount = () => {
    const numAmount = parseFloat(amount) || 0;
    return isDeposit ? numAmount : numAmount * 0.9; // Commission de 10% sur les retraits
  };

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${isDeposit ? 'bg-green-100' : 'bg-red-100'}`}>
              <Icon className={`h-6 w-6 ${isDeposit ? 'text-green-600' : 'text-red-600'}`} />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">
              {title} - {user.username}
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          {/* User Info */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Utilisateur:</span>
              <span className="font-medium">{user.username}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Carte:</span>
              <span className="font-mono text-sm">{user.card_number}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Solde actuel:</span>
              <span className="font-bold text-green-600">{user.balance.toFixed(2)} TND</span>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
              <span className="text-green-700 text-sm">
                {isDeposit ? 'Recharge' : 'Retrait'} effectué avec succès !
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
                  Montant {isDeposit ? 'à recharger' : 'à retirer'}
                </label>
                <div className="relative">
                  <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              {!isDeposit && amount && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex justify-between text-sm">
                    <span>Montant demandé:</span>
                    <span>{parseFloat(amount).toFixed(2)} TND</span>
                  </div>
                  <div className="flex justify-between text-sm text-red-600">
                    <span>Commission (10%):</span>
                    <span>-{(parseFloat(amount) * 0.1).toFixed(2)} TND</span>
                  </div>
                  <div className="border-t border-yellow-300 mt-2 pt-2 flex justify-between font-semibold">
                    <span>Montant final:</span>
                    <span>{calculateFinalAmount().toFixed(2)} TND</span>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex space-x-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={loading || success}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading || success}
                className={`flex-1 px-4 py-3 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${buttonColor}`}
              >
                {loading ? 'Traitement...' : success ? 'Terminé !' : `Confirmer ${title.toLowerCase()}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TransactionModal;