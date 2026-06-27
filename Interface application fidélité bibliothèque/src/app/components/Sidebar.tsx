import React, { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  Coins, 
  Gift, 
  Receipt, 
  Settings, 
  LogOut,
  BookOpen,
  Menu,
  X,
  Mail
} from 'lucide-react';

const menuItems = [
  { path: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { path: '/clients', label: 'Clients', icon: Users },
  { path: '/cartes', label: 'Cartes de fidélité', icon: CreditCard },
  { path: '/points', label: 'Points', icon: Coins },
  { path: '/recompenses', label: 'Récompenses', icon: Gift },
  { path: '/transactions', label: 'Transactions', icon: Receipt },
  { path: '/campagnes', label: 'Campagnes Email', icon: Mail },
  { path: '/parametres', label: 'Paramètres', icon: Settings },
];

export function Sidebar() {
  const location = useLocation();
  const { logout, user } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    // Use window.location to force a full app reload and clear any cached state
    window.location.href = '/login';
  };

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-[#1E3A8A] text-white rounded-xl shadow-lg"
      >
        {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        w-64 bg-[#1E3A8A] text-white h-full flex flex-col
        fixed lg:static inset-y-0 left-0 z-40 transform transition-transform duration-300
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="p-6 border-b border-[#1E40AF]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#3B82F6] rounded-xl">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg">Bibliothèque</h1>
              <p className="text-xs text-blue-200">Fidélité</p>
            </div>
          </div>
        </div>

        {/* User Info
        <div className="p-4 border-b border-[#1E40AF]">
          <div className="flex items-center gap-3 mb-4 px-4">
            <div className="w-10 h-10 rounded-full bg-[#3B82F6] flex items-center justify-center text-white font-bold">
              {user?.username ? user.username.charAt(0).toUpperCase() : 'A'}
            </div>
            <div>
              <p className="text-sm font-medium text-white">{user?.username || 'Admin'}</p>
              <p className="text-xs text-[#93C5FD]">Administrateur</p>
            </div>
          </div>
        </div> */}

        {/* Menu */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-[#3B82F6] text-white shadow-lg' 
                    : 'text-blue-100 hover:bg-[#1E40AF] hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-[#1E40AF]">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-blue-100 hover:bg-[#1E40AF] hover:text-white transition-all duration-200 w-full"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Déconnexion</span>
          </button>
        </div>
      </aside>
    </>
  );
}