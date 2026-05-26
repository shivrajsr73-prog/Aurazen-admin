import React, { useState, useEffect } from 'react';
import { X, User, Mail, Shield, Clock, Activity, Award, Check } from 'lucide-react';

const ProfileModal = ({ isOpen, onClose, currentUser, userRole, userDepartment, onSave }) => {
  const [displayName, setDisplayName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showSavedSuccess, setShowSavedSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    if (currentUser) {
      const savedName = localStorage.getItem(`aurax_admin_name_${currentUser.id}`);
      setDisplayName(savedName || currentUser.email.split('@')[0]);
    }
  }, [currentUser, isOpen]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    setIsSaving(true);
    
    setTimeout(() => {
      localStorage.setItem(`aurax_admin_name_${currentUser.id}`, displayName);
      setIsSaving(false);
      setShowSavedSuccess(true);
      if (onSave) onSave(displayName);
      
      setTimeout(() => {
        setShowSavedSuccess(false);
      }, 2000);
    }, 800);
  };

  // Get initials for the dynamic avatar
  const getInitials = (name) => {
    if (!name) return 'A';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  // Mock Admin Audit Trail
  const auditLogs = [
    { id: 1, action: "Session Authenticated", details: "Chrome / Windows - IP: 103.45.2.1", time: "Just now", type: "system" },
    { id: 2, action: "Stock Level Adjusted", details: "Aura Premium Trackpants (Black/L) updated to 45 units", time: "4 hours ago", type: "inventory" },
    { id: 3, action: "Coupon Created", details: "Generated promo code 'FESTIVE20' (20% off)", time: "1 day ago", type: "marketing" },
    { id: 4, action: "Employee Registered", details: "Added specialist 'Nisha Sharma' to Support Sector", time: "2 days ago", type: "employee" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      />
      
      {/* Modal Card */}
      <div className="relative w-full max-w-2xl bg-dark-800 border border-white/10 rounded-2xl shadow-[0_0_50px_rgba(var(--accent-purple-rgb),0.15)] overflow-hidden transition-all duration-300 transform scale-100 flex flex-col max-h-[90vh]">
        {/* Glow Effects */}
        <div className="absolute -top-20 -left-20 w-48 h-48 bg-brand-cyan/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-20 -right-20 w-48 h-48 bg-brand-purple/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Modal Header */}
        <div className="relative flex items-center justify-between px-6 py-5 border-b border-white/5 bg-dark-800/40">
          <div className="flex items-center gap-3">
            <Shield className="text-brand-purple" size={22} />
            <h3 className="text-lg font-black uppercase tracking-wider text-white">Administrative Profile</h3>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white bg-white/5 p-2 rounded-lg transition-colors border border-white/5"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="flex border-b border-white/5 px-6 bg-dark-900/40">
          <button
            onClick={() => setActiveTab('general')}
            className={`py-3.5 px-4 font-bold text-xs uppercase tracking-widest border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'general' 
                ? 'border-brand-purple text-brand-purple' 
                : 'border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            <User size={14} />
            Identity & Role
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`py-3.5 px-4 font-bold text-xs uppercase tracking-widest border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'logs' 
                ? 'border-brand-purple text-brand-purple' 
                : 'border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            <Activity size={14} />
            Audit Trail
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'general' ? (
            <form onSubmit={handleSave} className="space-y-6">
              {/* Profile Identity Card */}
              <div className="flex flex-col sm:flex-row items-center gap-6 p-6 bg-white/5 border border-white/5 rounded-xl">
                {/* Dynamic Avatar Preview */}
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-brand-cyan to-brand-purple flex items-center justify-center text-black font-black text-3xl shadow-[0_0_20px_rgba(var(--accent-cyan-rgb),0.2)]">
                    {getInitials(displayName)}
                  </div>
                  <span className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-dark-900"></span>
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan text-[9px] font-black uppercase tracking-widest rounded">
                      {userRole || 'Admin'}
                    </span>
                    <span className="px-2 py-0.5 bg-brand-purple/10 border border-brand-purple/20 text-brand-purple text-[9px] font-black uppercase tracking-widest rounded animate-pulse">
                      {userDepartment || 'General'} Sector
                    </span>
                  </div>
                  <h4 className="text-white text-lg font-black tracking-wide truncate">{displayName || 'Admin Console'}</h4>
                  <p className="text-gray-500 text-xs truncate mt-0.5">{currentUser?.email}</p>
                </div>
              </div>

              {/* Editable Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2">
                    Display Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g. Preet Passi"
                      maxLength={24}
                      className="w-full bg-dark-900 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-brand-purple transition-all font-semibold"
                      required
                    />
                    <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  </div>
                </div>

                {/* Read-only Metadata Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-500 text-[10px] font-black uppercase tracking-widest mb-2">
                      System Email Address
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        value={currentUser?.email || ''}
                        disabled
                        className="w-full bg-dark-900 border border-white/5 text-gray-500 rounded-lg pl-10 pr-4 py-3 cursor-not-allowed font-semibold"
                      />
                      <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-500 text-[10px] font-black uppercase tracking-widest mb-2">
                      Access Clearance
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={userRole?.toLowerCase() === 'owner' ? 'Level 5 (Owner Bypass)' : 'Level 2 (Authorized Specialist)'}
                        disabled
                        className="w-full bg-dark-900 border border-white/5 text-gray-500 rounded-lg pl-10 pr-4 py-3 cursor-not-allowed font-semibold"
                      />
                      <Award size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Toast */}
              {showSavedSuccess && (
                <div className="flex items-center gap-2 text-green-400 bg-green-500/10 border border-green-500/20 px-4 py-3 rounded-lg text-sm font-semibold tracking-wide justify-center animate-fade-in">
                  <Check size={18} />
                  <span>Profile updated successfully!</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 bg-transparent border border-white/10 hover:border-white/20 text-gray-300 font-bold uppercase tracking-wider text-xs rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-brand-purple hover:bg-brand-purple/90 text-white font-black uppercase tracking-widest text-xs rounded-lg transition-all shadow-[0_0_15px_rgba(var(--accent-purple-rgb),0.2)] hover:shadow-[0_0_20px_rgba(var(--accent-purple-rgb),0.3)] disabled:opacity-50 flex items-center gap-2"
                >
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
            /* Audit Log Section */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-gray-400 text-xs font-black uppercase tracking-wider">Administrative Session Logs</h4>
                <span className="text-[10px] text-brand-cyan bg-brand-cyan/10 border border-brand-cyan/20 px-2 py-0.5 rounded font-black uppercase tracking-widest">
                  Live Feed
                </span>
              </div>

              <div className="border border-white/5 rounded-xl overflow-hidden divide-y divide-white/5 bg-white/[0.02]">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-white/[0.02] transition-colors">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 bg-white/5 p-1.5 rounded-lg border border-white/5 flex items-center justify-center">
                        <Clock size={14} className="text-brand-cyan" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white tracking-wide">{log.action}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{log.details}</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-500 font-medium self-start sm:self-center">
                      {log.time}
                    </span>
                  </div>
                ))}
              </div>

              <div className="bg-dark-900 border border-white/5 p-4 rounded-xl flex items-start gap-3 text-xs text-gray-500">
                <Shield size={16} className="text-brand-purple flex-shrink-0 mt-0.5" />
                <p>
                  This session represents a high-clearance Administrative session. Actions taken are securely logged on the database ledger for compliance and operational tracking.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
