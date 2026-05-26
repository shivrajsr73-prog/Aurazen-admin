import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Bell, 
  UserCircle, 
  LogOut, 
  Settings, 
  ShoppingBag, 
  AlertTriangle, 
  MessageSquare, 
  Tag, 
  Database, 
  Check, 
  CheckCheck, 
  Trash2, 
  Clock 
} from 'lucide-react';
import { supabase } from '../supabase';
import { useNavigate } from 'react-router-dom';
import ProfileModal from './ProfileModal';

const Header = () => {
  const { currentUser, userRole, userDepartment } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  // Load and initialize states
  useEffect(() => {
    if (currentUser) {
      const storageKey = `aurax_notifications_${currentUser.id}`;
      const savedNotifications = localStorage.getItem(storageKey);
      if (savedNotifications) {
        setNotifications(JSON.parse(savedNotifications));
      } else {
        const defaultNotifications = [
          { id: 1, text: "New order #1204 received from Aman S. (₹2,499)", type: "order", time: "5m ago", read: false },
          { id: 2, text: "Low stock alert: 'Aura Trackpants (Black/L)' has only 2 items left", type: "stock", time: "2h ago", read: false },
          { id: 3, text: "New 5-star review posted by Divya K. on 'Aura Tee'", type: "review", time: "1d ago", read: false },
          { id: 4, text: "Coupon code 'FESTIVE50' has reached 80% usage threshold", type: "coupon", time: "1d ago", read: true },
          { id: 5, text: "System backup completed successfully", type: "system", time: "2d ago", read: true }
        ];
        localStorage.setItem(storageKey, JSON.stringify(defaultNotifications));
        setNotifications(defaultNotifications);
      }

      const savedName = localStorage.getItem(`aurax_admin_name_${currentUser.id}`);
      setDisplayName(savedName || currentUser.email.split('@')[0]);
    }
  }, [currentUser]);

  const updateNotifications = (updatedList) => {
    setNotifications(updatedList);
    if (currentUser) {
      localStorage.setItem(`aurax_notifications_${currentUser.id}`, JSON.stringify(updatedList));
    }
  };

  const markAllAsRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    updateNotifications(updated);
  };

  const markAsRead = (id) => {
    const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    updateNotifications(updated);
  };

  const clearNotification = (id, e) => {
    e.stopPropagation(); // Prevent dropdown from closing or toggle
    const updated = notifications.filter(n => n.id !== id);
    updateNotifications(updated);
  };

  const handleProfileSave = (newName) => {
    setDisplayName(newName);
  };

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

  // Get initials for the avatar
  const getInitials = (name) => {
    if (!name) return 'A';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'order':
        return (
          <div className="bg-brand-cyan/10 border border-brand-cyan/20 p-2 rounded-lg text-brand-cyan">
            <ShoppingBag size={15} />
          </div>
        );
      case 'stock':
        return (
          <div className="bg-amber-500/10 border border-amber-500/20 p-2 rounded-lg text-amber-500">
            <AlertTriangle size={15} />
          </div>
        );
      case 'review':
        return (
          <div className="bg-brand-purple/10 border border-brand-purple/20 p-2 rounded-lg text-brand-purple">
            <MessageSquare size={15} />
          </div>
        );
      case 'coupon':
        return (
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-lg text-emerald-500">
            <Tag size={15} />
          </div>
        );
      default:
        return (
          <div className="bg-blue-500/10 border border-blue-500/20 p-2 rounded-lg text-blue-500">
            <Database size={15} />
          </div>
        );
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <>
      <header className="h-20 bg-dark-800/50 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-8 sticky top-0 z-30">
        <div>
          <h2 className="text-gray-500 text-[10px] uppercase tracking-widest font-black mb-1.5 font-mono">Administrative Control Center</h2>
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
          {/* Notifications Bell */}
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className={`text-gray-400 hover:text-white transition-colors relative p-1.5 rounded-lg hover:bg-white/5 border border-transparent ${
                showNotifications ? 'bg-white/5 text-white border-white/5' : ''
              }`}
            >
              <Bell size={22} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-brand-purple rounded-full border-2 border-dark-900 animate-pulse"></span>
              )}
            </button>

            {showNotifications && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowNotifications(false)} />
                <div className="absolute right-0 mt-4 w-[360px] bg-dark-800 border border-white/10 rounded-2xl shadow-2xl py-3 z-40 overflow-hidden flex flex-col max-h-[480px]">
                  {/* Notification Header */}
                  <div className="px-4 pb-3 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-white uppercase tracking-widest">Alert Ledger</span>
                      {unreadCount > 0 && (
                        <span className="px-2 py-0.5 bg-brand-purple/15 text-brand-purple text-[10px] font-black rounded-full">
                          {unreadCount} New
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button 
                        onClick={markAllAsRead}
                        className="text-[10px] text-brand-cyan hover:text-white flex items-center gap-1 font-bold uppercase tracking-widest transition-colors"
                      >
                        <CheckCheck size={12} />
                        Clear Badges
                      </button>
                    )}
                  </div>

                  {/* Notification List */}
                  <div className="flex-1 overflow-y-auto divide-y divide-white/5 max-h-[320px]">
                    {notifications.length > 0 ? (
                      notifications.map((notif) => (
                        <div 
                           key={notif.id}
                           onClick={() => markAsRead(notif.id)}
                           className={`p-3.5 flex items-start gap-3 transition-colors cursor-pointer hover:bg-white/[0.03] ${
                             !notif.read ? 'bg-brand-purple/[0.02]' : ''
                           }`}
                        >
                          {getNotificationIcon(notif.type)}
                          <div className="flex-1 space-y-1 min-w-0">
                            <p className={`text-xs tracking-wide leading-relaxed truncate ${
                              !notif.read ? 'text-white font-bold' : 'text-gray-400 font-medium'
                            }`}>
                              {notif.text}
                            </p>
                            <div className="flex items-center gap-2 text-[10px] text-gray-500">
                              <Clock size={10} />
                              <span>{notif.time}</span>
                              {!notif.read && (
                                <span className="w-1.5 h-1.5 bg-brand-purple rounded-full"></span>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={(e) => clearNotification(notif.id, e)}
                            className="text-gray-600 hover:text-red-400 p-1 rounded transition-colors self-center"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="py-12 flex flex-col items-center justify-center text-center px-4">
                        <div className="w-12 h-12 bg-white/5 border border-white/5 rounded-full flex items-center justify-center text-gray-500 mb-3 animate-pulse">
                          <Bell size={20} />
                        </div>
                        <p className="text-white text-xs font-black uppercase tracking-widest">All Ledgers Clear</p>
                        <p className="text-gray-500 text-[10px] font-bold mt-1">No system alerts currently registered.</p>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* User Profile */}
          <div className="relative border-l border-white/10 pl-6">
            <button 
              onClick={() => setShowDropdown(!showDropdown)}
              className={`flex items-center gap-2.5 p-1 rounded-lg hover:bg-white/5 transition-all text-left ${
                showDropdown ? 'bg-white/5' : ''
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-cyan to-brand-purple flex items-center justify-center text-black font-black text-sm tracking-tighter">
                {getInitials(displayName)}
              </div>
            </button>
            
            {showDropdown && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowDropdown(false)} />
                <div className="absolute right-0 mt-4 w-60 bg-dark-800 border border-white/10 rounded-2xl shadow-2xl overflow-hidden py-2 z-40">
                  {/* Account Header */}
                  <div className="px-4 py-3 border-b border-white/5 mb-1.5 bg-dark-900/40">
                    <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest mb-1.5">Administrative Profile</p>
                    <p className="text-xs font-black text-white truncate tracking-wide">{displayName}</p>
                    <p className="text-[10px] text-gray-500 truncate mt-0.5">{currentUser?.email}</p>
                  </div>

                  {/* Actions */}
                  <button 
                    onClick={() => {
                      setShowDropdown(false);
                      setShowProfileModal(true);
                    }}
                    className="w-full text-left px-4 py-2.5 text-xs text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-3 transition-colors font-bold uppercase tracking-widest"
                  >
                    <Settings size={15} className="text-brand-cyan" />
                    <span>Profile Settings</span>
                  </button>

                  <button 
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 text-xs text-red-400 hover:bg-red-400/10 flex items-center gap-3 transition-colors font-bold uppercase tracking-widest border-t border-white/5 mt-1.5"
                  >
                    <LogOut size={15} />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Profile settings modal */}
      <ProfileModal 
        isOpen={showProfileModal} 
        onClose={() => setShowProfileModal(false)}
        currentUser={currentUser}
        userRole={userRole}
        userDepartment={userDepartment}
        onSave={handleProfileSave}
      />
    </>
  );
};

export default Header;

