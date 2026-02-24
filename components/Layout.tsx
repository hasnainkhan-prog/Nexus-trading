
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { 
  LayoutDashboard, 
  BookOpen, 
  Cpu, 
  Activity, 
  User, 
  Star, 
  LogOut, 
  Menu, 
  X,
  ShieldCheck,
  Users,
  Wallet,
  Share2,
  TrendingUp,
  Briefcase
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const NavItem = ({ to, icon: Icon, label, active, onClick }: any) => (
  <Link
    to={to}
    onClick={onClick}
    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
      active 
        ? 'bg-nexus-gold text-nexus-darker font-bold' 
        : 'text-gray-400 hover:bg-white/5 hover:text-white'
    }`}
  >
    <Icon size={20} />
    <span>{label}</span>
  </Link>
);

export const AppLayout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdmin = user?.role === UserRole.ADMIN;

  const userLinks = [
    { to: '/user/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/user/investments', label: 'Investments', icon: TrendingUp },
    { to: '/user/wallet', label: 'Wallet', icon: Wallet },
    { to: '/user/courses', label: 'Courses', icon: BookOpen },
    { to: '/user/signals', label: 'Signals', icon: Activity },
    { to: '/user/nexus-ai', label: 'Nexus AI', icon: Cpu },
    { to: '/user/referrals', label: 'Referrals', icon: Share2 },
    { to: '/user/reviews', label: 'Reviews', icon: Star },
    { to: '/user/profile', label: 'Profile', icon: User },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/investments', label: 'Investments', icon: Briefcase },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/courses', label: 'Manage Courses', icon: BookOpen },
    { to: '/admin/signals', label: 'Manage Signals', icon: Activity },
    { to: '/admin/reviews', label: 'Manage Reviews', icon: Star },
    { to: '/admin/settings', label: 'Settings', icon: ShieldCheck },
  ];

  const links = isAdmin ? adminLinks : userLinks;

  return (
    <div className="min-h-screen flex bg-nexus-dark">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-nexus-darker/90 backdrop-blur-md z-50 p-4 border-b border-white/10 flex justify-between items-center">
        <h1 className="text-xl font-bold text-nexus-gold">NEXUS</h1>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-white">
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-nexus-darker border-r border-white/10 transform transition-transform duration-300 ease-in-out md:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } md:relative md:block pt-16 md:pt-0`}
      >
        <div className="p-6">
          <h2 className="text-2xl font-bold tracking-tighter text-white">
            NEXUS <span className="text-nexus-gold">TRADING</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">INSTITUTE</p>
        </div>

        <nav className="px-4 space-y-1 mt-4">
          {links.map((link) => (
            <NavItem
              key={link.to}
              {...link}
              active={location.pathname === link.to}
              onClick={() => setMobileMenuOpen(false)}
            />
          ))}
          
          <button
            onClick={logout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors mt-8"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </nav>

        {user && (
          <div className="absolute bottom-0 w-full p-4 border-t border-white/10 bg-black/20">
            <div className="flex items-center space-x-3">
              <img 
                src={user.profilePicture || `https://ui-avatars.com/api/?name=${user.name}`} 
                alt="Profile" 
                className="w-10 h-10 rounded-full border border-nexus-gold"
              />
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-white truncate">{user.name}</p>
                <div className="flex items-center text-xs text-nexus-gold mt-0.5">
                   <Wallet size={10} className="mr-1" /> ${user.walletBalance.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pt-20 md:pt-0 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};
