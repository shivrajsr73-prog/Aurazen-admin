import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Shield, Mail, Edit2, Trash2, Loader2, UserCheck, X, Briefcase, Calendar, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../supabase';
import { useAuth } from '../context/AuthContext';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newEmployee, setNewEmployee] = useState({ email: '', password: '', role: 'employee', department: 'General' });
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const { userRole } = useAuth();
  const [toast, setToast] = useState(null);
  const [resetting, setResetting] = useState(false);
  const [tempPassword, setTempPassword] = useState('');

  // Auto-dismiss toast notification
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleSendResetEmail = async (email) => {
    if (!email) {
      setToast({ type: 'error', message: 'No valid email address found!' });
      return;
    }
    setResetting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) throw error;
      setToast({ type: 'success', message: `Reset link dispatched to ${email}!` });
    } catch (err) {
      console.error(err);
      setToast({ type: 'error', message: err.message || 'Error dispatching recovery email.' });
    } finally {
      setResetting(false);
    }
  };

  const handleGenerateTempPassword = (email) => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let newTemp = '';
    for (let i = 0; i < 12; i++) {
      newTemp += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setTempPassword(newTemp);
    try {
      navigator.clipboard.writeText(newTemp);
      setToast({ type: 'success', message: 'Temp password copied to clipboard!' });
    } catch (err) {
      console.warn('Clipboard write failed:', err);
    }
  };

  const closeDetailsModal = () => {
    setSelectedEmployee(null);
    setTempPassword('');
  };

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      // In a real app, you'd fetch from a profiles table or user_roles + auth.users
      // Since we can't easily fetch auth.users from client without admin key,
      // we assume we have a public profile view or we just fetch user_roles.
      const { data, error } = await supabase
        .from('user_roles')
        .select('id, user_id, role, department, email, created_at')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setEmployees(data || []);
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setAdding(true);
    setError('');

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: newEmployee.email,
        password: newEmployee.password,
        options: {
          data: {
            role: newEmployee.role,
            department: newEmployee.role === 'employee' ? newEmployee.department : 'General',
            email: newEmployee.email
          }
        }
      });

      if (signUpError) throw new Error(signUpError.message);

      const user = data?.user;
      if (!user) throw new Error('User creation failed.');

      // Use upsert to handle any race conditions if AuthContext auto-inserted it first
      const { error: roleError } = await supabase.from('user_roles').upsert([
        { 
          user_id: user.id, 
          role: newEmployee.role, 
          department: newEmployee.role === 'employee' ? newEmployee.department : 'General',
          email: newEmployee.email
        }
      ]);

      if (roleError) throw new Error(`Role assignment failed: ${roleError.message}. Did you add the 'department' and 'email' columns to user_roles?`);

      setIsModalOpen(false);
      setNewEmployee({ email: '', password: '', role: 'employee', department: 'General' });
      setShowPassword(false);
      fetchEmployees();
      alert("Employee added successfully! Note: You might have been logged in as the new user. Please log out and log back in as admin if needed.");
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Revoke access for this employee?')) return;
    try {
      const { error } = await supabase.from('user_roles').delete().eq('id', id);
      if (error) throw error;
      fetchEmployees();
    } catch (error) { console.error(error); }
  };

  const ownerCount = employees.filter(e => e.role === 'owner').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white uppercase tracking-widest flex items-center gap-3">
            Employees
            {loading && <Loader2 className="animate-spin text-brand-cyan" size={24} />}
          </h1>
          <p className="text-gray-400 mt-1 font-medium">Manage staff access and administrative roles.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-brand-cyan text-black px-6 py-3 rounded-xl font-black uppercase tracking-widest text-sm hover:bg-brand-cyan/90 transition-all shadow-[0_0_20px_rgba(var(--accent-cyan-rgb),0.15)]"
        >
          <UserPlus size={18} />
          <span>Add Employee</span>
        </button>
      </div>

      <div className="bg-dark-800 border border-white/5 rounded-[2rem] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-dark-900/50 border-b border-white/5">
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Employee</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Role</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Status</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {employees.map((employee, idx) => (
                <motion.tr 
                  key={employee.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => setSelectedEmployee(employee)}
                  className="hover:bg-white/5 transition-all group cursor-pointer"
                >
                  <td className="p-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-dark-900 border border-white/10 flex items-center justify-center font-black text-xs text-brand-cyan">
                        {employee.role.charAt(0)}
                      </div>
                      <div>
                        <span className="font-bold text-white block group-hover:text-brand-cyan transition-colors">
                          {employee.email || (employee.role === 'owner' ? 'preetpassi570@gmail.com' : `User #${employee.user_id.slice(0,8)}`)}
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono tracking-tighter uppercase">{employee.id}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-5">
                    <span className="flex items-center gap-2 text-xs font-bold text-gray-300">
                      <Shield size={14} className={employee.role === 'owner' ? 'text-brand-cyan' : 'text-gray-500'} />
                      <span className="uppercase tracking-widest">{employee.role}</span>
                    </span>
                  </td>
                  <td className="p-5">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]"></div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Authorized</span>
                    </div>
                  </td>
                  <td className="p-5">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDelete(employee.id); }}
                        disabled={employee.role === 'owner' && ownerCount <= 1}
                        className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all disabled:opacity-0"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {employees.length === 0 && !loading && (
                <tr>
                  <td colSpan="4" className="p-20 text-center text-gray-600 font-black uppercase tracking-[0.3em] opacity-30">
                    <div className="flex flex-col items-center gap-4">
                      <UserCheck size={48} />
                      <span>No Employees found</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Employee Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-dark-800 border border-brand-cyan/30 rounded-2xl shadow-[0_0_40px_rgba(var(--accent-cyan-rgb),0.15)] overflow-hidden"
          >
            <div className="flex justify-between items-center p-6 border-b border-white/10">
              <h2 className="text-xl font-black text-white uppercase tracking-widest">Add New Employee</h2>
              <button 
                onClick={() => { setIsModalOpen(false); setShowPassword(false); }}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleAddEmployee} className="p-6 space-y-4" autoComplete="off">
              {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm font-medium">
                  {error}
                </div>
              )}
              
              <div>
                <label className="block text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input 
                    type="email" 
                    required
                    value={newEmployee.email}
                    onChange={(e) => setNewEmployee({...newEmployee, email: e.target.value})}
                    className="w-full bg-dark-900 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-brand-cyan transition-colors"
                    placeholder="employee@aurawear.com"
                    autoComplete="off"
                    name="new-employee-email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Password</label>
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    required
                    value={newEmployee.password}
                    onChange={(e) => setNewEmployee({...newEmployee, password: e.target.value})}
                    className="w-full bg-dark-900 border border-white/10 rounded-lg pl-4 pr-12 py-3 text-white focus:outline-none focus:border-brand-cyan transition-colors"
                    placeholder="Min 6 characters"
                    autoComplete="new-password"
                    name="new-employee-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Role</label>
                <select 
                  value={newEmployee.role}
                  onChange={(e) => setNewEmployee({...newEmployee, role: e.target.value})}
                  className="w-full bg-dark-900 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-cyan transition-colors appearance-none"
                >
                  <option value="employee">Employee</option>
                  <option value="owner">Owner</option>
                </select>
              </div>

              {newEmployee.role === 'employee' && (
                <div>
                  <label className="block text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Department</label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                    <select 
                      value={newEmployee.department}
                      onChange={(e) => setNewEmployee({...newEmployee, department: e.target.value})}
                      className="w-full bg-dark-900 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-brand-cyan transition-colors appearance-none"
                    >
                      <option value="General">General</option>
                      <option value="Sales">Sales</option>
                      <option value="Support">Support</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Engineering">Engineering</option>
                    </select>
                  </div>
                </div>
              )}

              <button 
                type="submit"
                disabled={adding}
                className="w-full mt-4 bg-brand-cyan text-black font-black uppercase tracking-widest py-3 rounded-lg hover:bg-brand-cyan/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(var(--accent-cyan-rgb),0.15)]"
              >
                {adding ? <Loader2 className="animate-spin" size={20} /> : <UserPlus size={20} />}
                {adding ? 'Adding...' : 'Create Account'}
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Employee Details Modal */}
      {selectedEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={closeDetailsModal}>
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-dark-800 border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="flex justify-between items-center p-6 border-b border-white/10 bg-dark-900/50">
              <h2 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-2">
                <UserCheck className="text-brand-cyan" size={24} />
                Employee Details
              </h2>
              <button 
                onClick={closeDetailsModal}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-dark-900 border border-white/10 flex items-center justify-center font-black text-2xl text-brand-cyan shadow-[0_0_15px_rgba(var(--accent-cyan-rgb),0.15)]">
                  {selectedEmployee.role.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-white">
                    {selectedEmployee.email || (selectedEmployee.role === 'owner' ? 'preetpassi570@gmail.com' : `User #${selectedEmployee.user_id.slice(0,8)}`)}
                  </h3>
                  <span className="text-xs font-mono text-gray-500 uppercase tracking-widest">{selectedEmployee.id}</span>
                </div>
              </div>

              <div className="space-y-4 bg-dark-900/50 p-4 rounded-xl border border-white/5">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-gray-400">
                    <Shield size={16} />
                    <span className="text-xs font-bold uppercase tracking-widest">Role</span>
                  </div>
                  <span className="text-sm font-bold text-white uppercase tracking-widest">{selectedEmployee.role}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-gray-400">
                    <Briefcase size={16} />
                    <span className="text-xs font-bold uppercase tracking-widest">Department</span>
                  </div>
                  <span className="text-sm font-bold text-white uppercase tracking-widest">{selectedEmployee.department || 'General'}</span>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-gray-400">
                    <Calendar size={16} />
                    <span className="text-xs font-bold uppercase tracking-widest">Joined</span>
                  </div>
                  <span className="text-sm font-bold text-white">{new Date(selectedEmployee.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              {userRole?.toLowerCase() === 'owner' && (
                <div className="space-y-4 pt-6 border-t border-white/10">
                  <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1">Credential Control</h4>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleSendResetEmail(selectedEmployee.email || (selectedEmployee.role === 'owner' ? 'preetpassi570@gmail.com' : ''))}
                      disabled={resetting}
                      className="flex flex-col items-center justify-center gap-2 bg-brand-cyan/10 border border-brand-cyan/20 hover:bg-brand-cyan/20 text-brand-cyan px-4 py-4 rounded-xl font-bold uppercase tracking-widest text-[9px] transition-all disabled:opacity-50 text-center"
                    >
                      {resetting ? <Loader2 className="animate-spin" size={18} /> : <Mail size={18} />}
                      <span>Send Reset Email</span>
                    </button>

                    <button
                      onClick={() => handleGenerateTempPassword(selectedEmployee.email || (selectedEmployee.role === 'owner' ? 'preetpassi570@gmail.com' : ''))}
                      className="flex flex-col items-center justify-center gap-2 bg-brand-purple/10 border border-brand-purple/20 hover:bg-brand-purple/20 text-brand-purple px-4 py-4 rounded-xl font-bold uppercase tracking-widest text-[9px] transition-all text-center"
                    >
                      <Shield size={18} />
                      <span>Temp Password</span>
                    </button>
                  </div>

                  {tempPassword && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 bg-dark-900 border border-brand-purple/30 rounded-xl flex items-center justify-between gap-2"
                    >
                      <div className="overflow-hidden">
                        <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest block mb-0.5">Temporary Password</span>
                        <span className="font-mono text-white text-xs tracking-wider select-all truncate block font-bold">{tempPassword}</span>
                      </div>
                      <span className="text-[8px] font-black bg-brand-purple/20 text-brand-purple uppercase tracking-widest px-2 py-1 rounded-md shrink-0">Copied!</span>
                    </motion.div>
                  )}
                </div>
              )}

              <button 
                onClick={closeDetailsModal}
                className="w-full bg-white/5 text-white font-bold uppercase tracking-widest py-3 rounded-lg hover:bg-white/10 transition-all border border-white/10"
              >
                Close Details
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Premium Toast Notification */}
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className={`fixed bottom-8 right-8 z-50 p-4 rounded-2xl border backdrop-blur-md shadow-2xl flex items-center gap-3 font-black text-[10px] uppercase tracking-widest ${
            toast.type === 'success' 
              ? 'bg-green-500/10 border-green-500/20 text-green-400 shadow-[0_0_30px_rgba(34,197,94,0.15)]' 
              : 'bg-red-500/10 border-red-500/20 text-red-400 shadow-[0_0_30px_rgba(239,68,68,0.15)]'
          }`}
        >
          <div className={`w-2 h-2 rounded-full ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span>{toast.message}</span>
        </motion.div>
      )}
    </div>
  );
};

export default Employees;
