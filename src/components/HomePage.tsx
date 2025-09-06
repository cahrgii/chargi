import React from 'react';
import { CreditCard, Shield, Zap, Globe } from 'lucide-react';

interface HomePageProps {
  onLoginClick: () => void;
}

const HomePage: React.FC<HomePageProps> = ({ onLoginClick }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center">
          <div className="flex justify-center mb-8">
            <CreditCard className="h-16 w-16 text-blue-600" />
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Chargi.com
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Plateforme sécurisée de recharge de cartes bancaires et postales
          </p>
          
          <p className="text-lg text-gray-600 mb-12 max-w-2xl mx-auto">
            Synchronisée avec Firebet365 et le système D17 pour des transactions 
            rapides et sécurisées en temps réel.
          </p>
          
          <button
            onClick={onLoginClick}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
          >
            Connexion Boutique
          </button>
          
          {/* Demo Credentials */}
          <div className="mt-8 p-6 bg-white rounded-lg shadow-lg max-w-md mx-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">
              🎯 Comptes de démonstration
            </h3>
            <div className="space-y-3 text-sm">
              <div className="bg-purple-50 p-3 rounded-lg border-2 border-purple-200">
                <p className="font-medium text-purple-900">👑 Super Administrateur</p>
                <p className="text-purple-700">Username: <code>super_admin</code></p>
                <p className="text-purple-700">Mot de passe: <code>super123</code></p>
                <p className="text-xs text-purple-600 mt-1">Accès à tous les admins et boutiques</p>
              </div>
              <div className="bg-red-50 p-3 rounded-lg border-2 border-red-200">
                <p className="font-medium text-red-900">🔧 Admin Principal (2 boutiques)</p>
                <p className="text-red-700">Username: <code>admin_principal</code></p>
                <p className="text-red-700">Mot de passe: <code>admin123</code></p>
                <p className="text-xs text-red-600 mt-1">Gère 2 boutiques avec leurs utilisateurs</p>
              </div>
              <div className="bg-orange-50 p-3 rounded-lg">
                <p className="font-medium text-orange-900">🔧 Admin Secondaire (1 boutique)</p>
                <p className="text-orange-700">Username: <code>admin_secondaire</code></p>
                <p className="text-orange-700">Mot de passe: <code>admin2123</code></p>
                <p className="text-xs text-orange-600 mt-1">Gère 1 boutique avec ses utilisateurs</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="font-medium text-blue-900">Boutique Firebet365 (2 utilisateurs)</p>
                <p className="text-blue-700">Username: <code>firebet365</code></p>
                <p className="text-blue-700">Mot de passe: <code>123456</code></p>
                <p className="text-xs text-blue-600 mt-1">Carte: 1111 2222 3333 4444</p>
              </div>
              <div className="bg-green-50 p-3 rounded-lg">
                <p className="font-medium text-green-900">Boutique Demo (2 utilisateurs)</p>
                <p className="text-green-700">Username: <code>demo_shop</code></p>
                <p className="text-green-700">Mot de passe: <code>demo123</code></p>
                <p className="text-xs text-green-600 mt-1">Carte: 5555 6666 7777 8888</p>
              </div>
              <div className="bg-purple-50 p-3 rounded-lg">
                <p className="font-medium text-purple-900">Boutique Test (1 utilisateur)</p>
                <p className="text-purple-700">Username: <code>test_shop</code></p>
                <p className="text-purple-700">Mot de passe: <code>test123</code></p>
                <p className="text-xs text-purple-600 mt-1">Carte: 9999 0000 1111 2222</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <div className="bg-blue-100 p-3 rounded-lg w-fit mb-6">
              <Shield className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Sécurité Maximale
            </h3>
            <p className="text-gray-600">
              Authentification JWT sécurisée et chiffrement des données pour 
              protéger toutes vos transactions.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <div className="bg-green-100 p-3 rounded-lg w-fit mb-6">
              <Zap className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Temps Réel
            </h3>
            <p className="text-gray-600">
              Synchronisation instantanée avec Firebet365 et D17 pour des 
              transactions ultra-rapides.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <div className="bg-purple-100 p-3 rounded-lg w-fit mb-6">
              <Globe className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Interface Moderne
            </h3>
            <p className="text-gray-600">
              Design responsive et intuitif optimisé pour PC et mobile avec 
              une expérience utilisateur exceptionnelle.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <CreditCard className="h-8 w-8 text-blue-600" />
            </div>
            <p className="text-gray-600">
              © 2025 Chargi.com - Plateforme de recharge sécurisée
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Synchronisé avec Firebet365.com et système D17
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;