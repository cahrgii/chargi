import React, { useState } from 'react';
import { Users, History, Plus, TrendingUp } from 'lucide-react';
import UserManagement from './UserManagement';
import TransactionHistory from './TransactionHistory';
import { useAuth } from '../context/AuthContext';

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'users' | 'history'>('users');
  const { user, shop } = useAuth();

  const tabs = [
    { id: 'users', label: 'Gestion Utilisateurs', icon: Users },
    { id: 'history', label: 'Historique', icon: History },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Solde Boutique</p>
              <p className="text-3xl font-bold text-gray-900">
                {user?.balance.toFixed(2)} TND
              </p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Boutique</p>
              <p className="text-xl font-semibold text-gray-900">
                {user && 'shop_name' in user ? user.shop_name : 'Boutique'}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <Plus className="h-8 w-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Statut</p>
              <p className="text-xl font-semibold text-green-600">
                Connecté
              </p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <Users className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-xl shadow-lg">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as 'users' | 'history')}
                  className={`py-4 px-2 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                    isActive
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'users' && <UserManagement />}
          {activeTab === 'history' && <TransactionHistory />}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;