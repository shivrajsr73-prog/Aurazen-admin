import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Bell, UserCircle, LogOut } from 'lucide-react';
import { supabase } from '../supabase';
import { useNavigate } from 'react-router-dom';

const Header = () => {
  const { currentUser, userRole, userDepartment } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    try {
      sessionStorage.clear();
      localStorage.removeItem('supabase.auth.token');
    } catch (e) {
      console.warn('Storage clear failed:', e);
    }
    window.location.href = '/login'; 
  };

  return (
    <header className="h-20 bg-dark-800/50 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-8 sticky top-0 z-30">
      <div>
        <h2 className="text-gray-500 text-[10px] uppercase tracking-widest font-black mb-1.5">Administrative Control Center</h2>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan text-[10px] font-black uppercase tracking-widest rounded-md">
            {userRole || 'Loading...'}
          </span>
          {userRole?.toLowerCase() !== 'owner' && userDepartment && (
            <span className="px-3 py-1 bg-brand-purple/10 border border-brand-purple/20 text-brand-purple text-[10px] font-black uppercase tracking-widest rounded-md animate-pulse">
              {userDepartment} Sector
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-6">
        <button className="text-gray-400 hover:text-white transition-colors relative">
          <Bell size={24} />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-brand-purple rounded-full border-2 border-dark-900"></span>
        </button>
        <div className="relative border-l border-white/10 pl-6">
          <button 
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center text-gray-400 hover:text-white transition-colors"
          >
            <UserCircle size={32} />
          </button>
          
          {showDropdown && (
            <div className="absolute right-0 mt-4 w-56 bg-dark-800 border border-white/10 rounded-xl shadow-2xl overflow-hidden py-2">
              <div className="px-4 py-3 border-b border-white/5 mb-2 bg-dark-900/50">
                <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-1">Signed in as</p>
                <p className="text-sm font-bold text-white truncate">{currentUser?.email || 'Admin'}</p>
              </div>
              <button 
                onClick={handleLogout}
                className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-red-400/10 flex items-center gap-3 transition-colors"
              >
                <LogOut size={18} />
                <span className="font-bold tracking-widest uppercase">Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
