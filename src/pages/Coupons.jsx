import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Tag, Copy, Trash2, X, Loader2, CheckCircle2 } from 'lucide-react';
import { supabase } from '../supabase';

const CouponModal = ({ isOpen, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    discount_type: 'Percentage',
    discount_value: '',
    expiry_date: '',
    usage_limit: '',
    min_order_amount: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.from('coupons').insert([{
        ...formData,
        discount_value: parseFloat(formData.discount_value),
        usage_limit: formData.usage_limit ? parseInt(formData.usage_limit) : null,
        min_order_amount: formData.min_order_amount ? parseFloat(formData.min_order_amount) : null
      }]);
      if (error) throw error;
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error creating coupon:', error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="w-full max-w-md bg-dark-800 border border-brand-cyan/20 rounded-2xl shadow-2xl"
        >
          <div className="p-6 border-b border-white/5 flex justify-between items-center bg-dark-900/50">
            <h2 className="text-xl font-black text-white uppercase tracking-widest">New Coupon</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors"><X size={24} /></button>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Coupon Code</label>
              <input required type="text" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})} className="w-full bg-dark-900 border border-white/10 rounded-xl px-4 py-3 text-white uppercase tracking-widest font-black focus:border-brand-cyan outline-none" placeholder="E.G. AURA50" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Type</label>
                <select value={formData.discount_type} onChange={e => setFormData({...formData, discount_type: e.target.value})} className="w-full bg-dark-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-brand-cyan outline-none">
                  <option>Percentage</option>
                  <option>Fixed Amount</option>
                  <option>Free Shipping</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Value</label>
                <input required={formData.discount_type !== 'Free Shipping'} disabled={formData.discount_type === 'Free Shipping'} type="number" value={formData.discount_value} onChange={e => setFormData({...formData, discount_value: e.target.value})} className="w-full bg-dark-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-brand-cyan outline-none" placeholder="0.00" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Expiry</label>
                <input type="date" value={formData.expiry_date} onChange={e => setFormData({...formData, expiry_date: e.target.value})} className="w-full bg-dark-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-brand-cyan outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Limit</label>
                <input type="number" value={formData.usage_limit} onChange={e => setFormData({...formData, usage_limit: e.target.value})} className="w-full bg-dark-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-brand-cyan outline-none" placeholder="Unlimited" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Min. Order Amount</label>
              <input type="number" value={formData.min_order_amount} onChange={e => setFormData({...formData, min_order_amount: e.target.value})} className="w-full bg-dark-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-brand-cyan outline-none" placeholder="e.g. 499" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-4 bg-brand-cyan text-black font-black uppercase tracking-[0.2em] rounded-xl shadow-lg hover:bg-brand-cyan/90 transition-all disabled:opacity-50">
              {loading ? 'Generating...' : 'Activate Coupon'}
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const Coupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copySuccess, setCopySuccess] = useState('');

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setCoupons(data || []);
    } catch (error) {
      console.error('Error fetching coupons:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete coupon?')) return;
    try {
      await supabase.from('coupons').delete().eq('id', id);
      fetchCoupons();
    } catch (error) { console.error(error); }
  };

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    setCopySuccess(code);
    setTimeout(() => setCopySuccess(''), 2000);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white uppercase tracking-widest">Coupons</h1>
          <p className="text-gray-400 mt-1 font-medium">Manage discounts and promotional codes.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-brand-cyan text-black px-6 py-3 rounded-xl font-black uppercase tracking-wider text-sm hover:bg-brand-cyan/90 transition-all shadow-[0_0_20px_rgba(var(--accent-cyan-rgb),0.15)] active:scale-95"
        >
          <Plus size={18} />
          <span>Create Coupon</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Active Codes', value: coupons.length, color: 'text-brand-cyan' },
          { label: 'Total Used', value: coupons.reduce((acc, c) => acc + (c.used_count || 0), 0), color: 'text-white' },
          { label: 'Avg Discount', value: '15%', color: 'text-green-400' },
          { label: 'Revenue Lift', value: '+18.4%', color: 'text-brand-cyan' },
        ].map((stat, i) => (
          <div key={i} className="bg-dark-800 border border-white/5 rounded-2xl p-6 shadow-xl">
            <h3 className="text-gray-500 font-black text-[10px] mb-2 uppercase tracking-[0.2em]">{stat.label}</h3>
            <p className={`text-3xl font-black ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-dark-800 border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-dark-900/50 border-b border-white/5">
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Coupon Code</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Discount</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Type</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Usage</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Expiry</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {coupons.map((coupon, idx) => (
                <motion.tr 
                  key={coupon.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="hover:bg-white/5 transition-all group"
                >
                  <td className="p-5">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-brand-cyan/10 rounded-lg text-brand-cyan border border-brand-cyan/20">
                        <Tag size={16} />
                      </div>
                      <span className="font-black tracking-[0.15em] text-white text-sm uppercase">{coupon.code}</span>
                    </div>
                  </td>
                  <td className="p-5 font-black text-white text-sm">
                    {coupon.discount_type === 'Percentage' ? `${coupon.discount_value}%` : coupon.discount_type === 'Free Shipping' ? 'FREE' : `₹${coupon.discount_value}`}
                  </td>
                  <td className="p-5">
                    <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest">{coupon.discount_type}</span>
                  </td>
                  <td className="p-5">
                    <div className="flex flex-col gap-1">
                      <span className="text-white font-bold text-xs">{coupon.used_count || 0} / {coupon.usage_limit || '∞'}</span>
                      <div className="w-24 h-1 bg-dark-900 rounded-full overflow-hidden">
                        <div className="h-full bg-brand-cyan" style={{ width: `${Math.min(((coupon.used_count || 0) / (coupon.usage_limit || 1000)) * 100, 100)}%` }}></div>
                      </div>
                    </div>
                  </td>
                  <td className="p-5">
                    <span className="text-gray-400 text-xs font-medium">{coupon.expiry_date ? new Date(coupon.expiry_date).toLocaleDateString() : 'No Expiry'}</span>
                  </td>
                  <td className="p-5">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleCopy(coupon.code)}
                        className={`p-2 rounded-lg transition-all ${copySuccess === coupon.code ? 'text-green-400 bg-green-400/10' : 'text-gray-500 hover:text-white hover:bg-dark-900 border border-transparent hover:border-white/10'}`}
                      >
                        {copySuccess === coupon.code ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                      </button>
                      <button 
                        onClick={() => handleDelete(coupon.id)}
                        className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all border border-transparent hover:border-red-500/20"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {coupons.length === 0 && !loading && (
                <tr>
                  <td colSpan="6" className="p-20 text-center text-gray-600 font-black uppercase tracking-[0.3em] opacity-30">No Active Coupons</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CouponModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchCoupons}
      />
    </div>
  );
};

export default Coupons;
