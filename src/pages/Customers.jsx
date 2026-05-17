import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Ban, Trash2, Mail, Calendar, ShieldAlert, Loader2, UserX } from 'lucide-react';
import { supabase } from '../supabase';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setCustomers(data || []);
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    if (!window.confirm(`Are you sure you want to ${status === 'Banned' ? 'ban' : 'activate'} this customer?`)) return;
    try {
      const { error } = await supabase.from('customers').update({ status }).eq('id', id);
      if (error) throw error;
      fetchCustomers();
    } catch (error) { console.error(error); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanent account deletion! This cannot be undone. Proceed?')) return;
    try {
      const { error } = await supabase.from('customers').delete().eq('id', id);
      if (error) throw error;
      fetchCustomers();
    } catch (error) { console.error(error); }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-white uppercase tracking-widest flex items-center gap-3">
          Customers
          {loading && <Loader2 className="animate-spin text-brand-cyan" size={24} />}
        </h1>
        <p className="text-gray-400 mt-1 font-medium">Manage user accounts and access levels.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-dark-800 border border-white/5 p-6 rounded-2xl shadow-xl">
          <h3 className="text-gray-500 font-black text-[10px] uppercase tracking-[0.2em] mb-4">Total Registered</h3>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-brand-cyan/10 rounded-xl text-brand-cyan"><Users size={24} /></div>
            <p className="text-4xl font-black text-white">{customers.length}</p>
          </div>
        </div>
        <div className="bg-dark-800 border border-white/5 p-6 rounded-2xl shadow-xl">
          <h3 className="text-gray-500 font-black text-[10px] uppercase tracking-[0.2em] mb-4">Active Sessions</h3>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-500/10 rounded-xl text-green-500"><Calendar size={24} /></div>
            <p className="text-4xl font-black text-white">{customers.filter(c => c.status === 'Active').length}</p>
          </div>
        </div>
        <div className="bg-dark-800 border border-white/5 p-6 rounded-2xl shadow-xl">
          <h3 className="text-gray-500 font-black text-[10px] uppercase tracking-[0.2em] mb-4">Security Flagged</h3>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-500/10 rounded-xl text-red-500"><ShieldAlert size={24} /></div>
            <p className="text-4xl font-black text-white">{customers.filter(c => c.status === 'Banned').length}</p>
          </div>
        </div>
      </div>

      <div className="bg-dark-800 border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-dark-900/50 border-b border-white/5">
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Customer Name</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Email Address</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Joined Date</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Status</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] text-right">Account Management</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {customers.map((customer, idx) => (
                <motion.tr 
                  key={customer.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="hover:bg-white/5 transition-all group"
                >
                  <td className="p-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-dark-900 rounded-full border border-white/10 flex items-center justify-center font-black text-xs text-brand-cyan">
                        {customer.full_name?.charAt(0) || 'U'}
                      </div>
                      <span className="font-bold text-white text-sm">{customer.full_name || 'Anonymous User'}</span>
                    </div>
                  </td>
                  <td className="p-5">
                    <div className="flex items-center gap-2 text-gray-400 text-xs font-medium">
                      <Mail size={14} className="opacity-50" />
                      {customer.email}
                    </div>
                  </td>
                  <td className="p-5 text-gray-500 text-xs font-medium">
                    {new Date(customer.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                  </td>
                  <td className="p-5">
                    <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest border ${
                      customer.status === 'Active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}>
                      {customer.status}
                    </span>
                  </td>
                  <td className="p-5 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <button 
                        onClick={() => handleStatusUpdate(customer.id, customer.status === 'Active' ? 'Banned' : 'Active')}
                        className={`p-2 rounded-lg transition-all ${customer.status === 'Active' ? 'text-gray-500 hover:text-yellow-500 hover:bg-yellow-500/10' : 'text-yellow-500 bg-yellow-500/10'}`}
                        title={customer.status === 'Active' ? 'Ban Customer' : 'Unban Customer'}
                      >
                        <Ban size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(customer.id)}
                        className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                        title="Delete Account"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {customers.length === 0 && !loading && (
                <tr>
                  <td colSpan="5" className="p-20 text-center text-gray-600 font-black uppercase tracking-[0.3em] opacity-30">
                    <div className="flex flex-col items-center gap-4">
                      <UserX size={48} />
                      <span>No Registered Customers</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Customers;
