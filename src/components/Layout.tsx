import React from 'react';
import { LogOut, CreditCard, User, Crown, ChevronDown, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ShopProfileModal from './ShopProfileModal';
import ChangePasswordModal from './ChangePasswordModal';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, userType, logout } = useAuth();
  const [showProfileModal, setShowProfileModal] = React.useState(false);
  const [showAdminPasswordModal, setShowAdminPasswordModal] = React.useState(false);
  const [showUserMenu, setShowUserMenu] = React.useState(false);

  const handleLogout = () => {
    logout();
  };

  if (!user) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <CreditCard className="h-8 w-8 text-blue-600" />
              <h1 className="text-xl font-bold text-gray-900">
                {userType === 'super_admin' ? 'Super Admin - Chargi.com' : 
                 userType === 'admin' ? 'Admin - Chargi.com' : 'Chargi.com'}
              </h1>
            </div>
            
            <div className="flex items-center space-x-6">
              <>
              {userType === 'shop' && user && 'shop_name' in user && (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-3 bg-gray-50 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <User className="h-5 w-5 text-gray-500" />
                    <div className="text-left">
                      <p className="text-sm font-medium text-gray-900">{user.shop_name}</p>
                      <p className="text-xs text-gray-500">Solde: {user.balance.toFixed(2)} TND</p>
                    </div>
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  </button>
                  
                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                      <div className="p-4 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                          <div className="bg-blue-100 p-2 rounded-lg">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{user.shop_name}</p>
                            <p className="text-sm text-gray-500">@{user.username}</p>
                            <p className="text-sm text-gray-500">{user.card_number}</p>
                            <p className="text-sm font-semibold text-green-600">
                              Solde: {user.balance.toFixed(2)} TND
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-2">
                        <button
                          onClick={() => {
                            setShowProfileModal(true);
                            setShowUserMenu(false);
                          }}
                          className="w-full flex items-center space-x-2 px-3 py-2 text-left text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <Settings className="h-4 w-4" />
                          <span>Changer mot de passe</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {userType === 'admin' && user && 'name' in user && (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-3 bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <User className="h-5 w-5 text-blue-500" />
                    <div className="text-left">
                      <p className="text-sm font-medium text-blue-900">{user.name}</p>
                      <p className="text-xs text-blue-500">@{user.username}</p>
                      <p className="text-xs text-blue-500">Solde: {user.balance.toFixed(2)} TND</p>
                    </div>
                    <ChevronDown className="h-4 w-4 text-blue-500" />
                  </button>
                  
                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                      <div className="p-4 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                          <div className="bg-blue-100 p-2 rounded-lg">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{user.name}</p>
                            <p className="text-sm text-gray-500">@{user.username}</p>
                            <p className="text-sm text-gray-500">{user.card_number}</p>
                            <p className="text-sm font-semibold text-blue-600">
                              Solde: {user.balance.toFixed(2)} TND
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-2">
                        <button
                          onClick={() => {
                            setShowAdminPasswordModal(true);
                            setShowUserMenu(false);
                          }}
                          className="w-full flex items-center space-x-2 px-3 py-2 text-left text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <Settings className="h-4 w-4" />
                          <span>Changer mot de passe</span>
                        </button>
                      </div>
                    </div>
                  )}
                  </div>
              )}
              
              {userType === 'super_admin' && (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-3 bg-purple-50 px-4 py-2 rounded-lg hover:bg-purple-100 transition-colors"
                  >
                    <Crown className="h-5 w-5 text-purple-500" />
                    <div className="text-left">
                      <p className="text-sm font-medium text-purple-900">Super Admin</p>
                      <p className="text-xs text-purple-500">@super_admin</p>
                      <p className="text-xs text-purple-500">Solde: 50 000.00 TND</p>
                    </div>
                    <ChevronDown className="h-4 w-4 text-purple-500" />
                  </button>
                  
                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                      <div className="p-4 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                          <div className="bg-purple-100 p-2 rounded-lg">
                            <Crown className="h-5 w-5 text-purple-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">Super Admin</p>
                            <p className="text-sm text-gray-500">@super_admin</p>
                            <p className="text-sm text-gray-500">Solde: 50 000.00 TND</p>
                            <p className="text-sm font-semibold text-purple-600">
                              Accès total au système
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-2">
                        <button
                          onClick={() => {
                            setShowAdminPasswordModal(true);
                            setShowUserMenu(false);
                          }}
                          className="w-full flex items-center space-x-2 px-3 py-2 text-left text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <Settings className="h-4 w-4" />
                          <span>Changer mot de passe</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <LogOut className="h-5 w-5" />
                <span className="text-sm">Déconnexion</span>
              </button>
              </>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      
      {/* Shop Profile Modal */}
      {userType === 'shop' && (
        <>
        <ShopProfileModal
          isOpen={showProfileModal}
          onClose={() => setShowProfileModal(false)}
        />
        </>
      )}
      
      {/* Admin Password Change Modal */}
      {userType === 'admin' && (
        <>
        <ChangePasswordModal
          isOpen={showAdminPasswordModal}
          onClose={() => setShowAdminPasswordModal(false)}
        />
        </>
      )}
      
      {/* Super Admin Password Change Modal */}
      {userType === 'super_admin' && (
        <>
        <ChangePasswordModal
          isOpen={showAdminPasswordModal}
          onClose={() => setShowAdminPasswordModal(false)}
        />
        </>
      )}
    </div>
  );
};

export default Layout;