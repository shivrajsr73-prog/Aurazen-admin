import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, ArrowLeft, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AccessDenied = () => {
  const navigate = useNavigate();
  const { currentUser, userRole, userDepartment, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out:', error);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-lg bg-dark-800 border border-red-500/20 rounded-[2.5rem] p-8 md:p-12 text-center shadow-[0_0_50px_rgba(239,68,68,0.1)] flex flex-col items-center space-y-6"
      >
        <div className="w-20 h-20 bg-red-500/10 border border-red-500/20 rounded-3xl flex items-center justify-center text-red-400 mb-2 shadow-[0_0_20px_rgba(239,68,68,0.15)]">
          <ShieldAlert size={40} className="animate-pulse" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-black text-white uppercase tracking-widest">
            Access Denied
          </h1>
          <p className="text-gray-400 font-medium">
            You do not have administrative privileges to access this sector.
          </p>
        </div>

        <div className="bg-dark-900/60 border border-white/5 rounded-2xl p-4 w-full text-left space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-500 uppercase font-black tracking-wider">Your Email:</span>
            <span className="text-white font-medium">{currentUser?.email || 'N/A'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 uppercase font-black tracking-wider">Your Role:</span>
            <span className="text-white font-bold uppercase tracking-widest">{userRole || 'N/A'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 uppercase font-black tracking-wider">Your Sector:</span>
            <span className="text-brand-cyan font-bold uppercase tracking-widest">{userDepartment || 'N/A'}</span>
          </div>
        </div>

        <div className="w-full flex flex-col sm:flex-row gap-3">
          <button 
            onClick={() => navigate('/')}
            className="flex-1 flex items-center justify-center gap-3 bg-white/5 hover:bg-white/10 text-white px-4 py-3.5 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all border border-white/10"
          >
            <ArrowLeft size={14} />
            <span>HQ Dashboard</span>
          </button>
          
          <button 
            onClick={handleLogout}
            className="flex-1 flex items-center justify-center gap-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-3.5 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all border border-red-500/20"
          >
            <LogOut size={14} />
            <span>Switch Account</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AccessDenied;
