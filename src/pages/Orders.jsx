import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Eye, CheckCircle, XCircle, Clock, Trash2, X, Download, Loader2 } from 'lucide-react';
import { supabase } from '../supabase';

const getStatusBadge = (status) => {
  switch(status) {
    case 'Delivered':
      return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-green-500/10 text-green-400 border border-green-500/20"><CheckCircle size={12} /> Delivered</span>;
    case 'Processing':
      return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"><Clock size={12} /> Processing</span>;
    case 'Shipped':
      return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20"><CheckCircle size={12} /> Shipped</span>;
    case 'Cancelled':
      return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-500/10 text-red-400 border border-red-500/20"><XCircle size={12} /> Cancelled</span>;
    case 'Pending':
      return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-gray-500/10 text-gray-400 border border-gray-500/20"><Clock size={12} /> Pending</span>;
    default:
      return <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/5 text-white/40">{status}</span>;
  }
};

const OrderModal = ({ isOpen, onClose, order, onUpdate }) => {
  const [updating, setUpdating] = useState(false);
  if (!isOpen || !order) return null;

  const handleStatusUpdate = async (newStatus) => {
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', order.id);
      if (error) throw error;
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="w-full max-w-2xl bg-dark-800 border border-brand-cyan/20 rounded-2xl shadow-2xl overflow-hidden"
        >
          <div className="p-6 border-b border-white/5 flex justify-between items-center bg-dark-900/50">
            <div>
              <h2 className="text-xl font-black text-white uppercase tracking-widest">Order Details</h2>
              <p className="text-xs text-gray-500 font-mono mt-1">ID: {order.id}</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
              <X size={24} />
            </button>
          </div>

          <div className="p-6 space-y-8 max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Customer Information</label>
                <div className="bg-dark-900/50 p-4 rounded-xl border border-white/5">
                  <p className="text-white font-bold text-lg">{order.customer_name}</p>
                  <p className="text-gray-400 text-sm mt-1">{order.customer_email}</p>
                  {(order.shipping_address || order.address || (order.items && order.items[0] && order.items[0]._fallback_address)) ? (
                    <div className="mt-3 pt-3 border-t border-white/5">
                      <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1">Shipping Address</label>
                      <p className="text-gray-300 text-sm">{order.shipping_address || order.address || order.items[0]._fallback_address}</p>
                    </div>
                  ) : (
                    <div className="mt-3 pt-3 border-t border-white/5">
                      <p className="text-gray-500 italic text-xs">No address provided.</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-4">
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Order Status</label>
                <div className="flex flex-wrap gap-2">
                  {['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((s) => (
                    <button
                      key={s}
                      disabled={updating}
                      onClick={() => handleStatusUpdate(s)}
                      className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                        order.status === s 
                        ? 'bg-brand-cyan text-black shadow-[0_0_15px_rgba(var(--accent-cyan-rgb),0.15)]' 
                        : 'bg-dark-900 text-gray-500 hover:text-white border border-white/5'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Items Ordered</label>
              <div className="space-y-3">
                {(order.items || []).map((item, idx) => (
                  <div key={idx} className="bg-dark-900/50 border border-white/5 p-4 rounded-xl flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-dark-800 rounded-lg overflow-hidden border border-white/10 flex items-center justify-center">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-gray-500 text-xs">Img</div>
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-white text-sm">{item.name || 'Product'}</p>
                        <p className="text-xs text-gray-400 mt-0.5">Size: {item.size || 'M'} | Qty: {item.quantity || 1}</p>
                      </div>
                    </div>
                    <div className="text-white font-bold text-sm">
                      ₹{Number((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                    </div>
                  </div>
                ))}
                {(!order.items || order.items.length === 0) && (
                  <p className="text-gray-500 italic text-sm p-4 bg-dark-900/50 rounded-xl border border-white/5 text-center">No items data available.</p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Payment Summary</label>
              <div className="bg-brand-cyan/5 border border-brand-cyan/20 p-6 rounded-2xl flex justify-between items-center">
                <span className="text-brand-cyan font-bold uppercase tracking-widest text-sm">Total Amount Paid</span>
                <span className="text-3xl font-black text-white">₹{parseFloat(order.total_amount).toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-white/5 bg-dark-900/50 flex gap-4">
            <button 
              onClick={onClose}
              className="flex-1 px-6 py-4 rounded-xl font-black uppercase tracking-widest text-xs bg-dark-800 text-white border border-white/5 hover:bg-white/5 transition-all"
            >
              Close Window
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const itemsPerPage = 10;

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      let query = supabase.from('orders').select('*', { count: 'exact' });

      if (statusFilter !== 'All Statuses') {
        query = query.eq('status', statusFilter);
      }
      if (searchQuery) {
        query = query.or(`customer_name.ilike.%${searchQuery}%,customer_email.ilike.%${searchQuery}%,id.ilike.%${searchQuery}%`);
      }

      const from = (currentPage - 1) * itemsPerPage;
      const to = from + itemsPerPage - 1;
      query = query.range(from, to).order('created_at', { ascending: false });

      const { data, error, count } = await query;
      if (error) throw error;
      setOrders(data || []);
      setTotalCount(count || 0);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery, currentPage]);

  useEffect(() => {
    fetchOrders();
    // Realtime subscription
    const channel = supabase
      .channel('orders_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchOrders]);

  const handleDelete = async (id) => {
    if (!window.confirm('Permanent deletion! Are you sure?')) return;
    try {
      const { error } = await supabase.from('orders').delete().eq('id', id);
      if (error) throw error;
      fetchOrders();
    } catch (error) {
      console.error('Error deleting order:', error);
      alert('Delete failed.');
    }
  };

  const exportCSV = () => {
    const headers = ['Order ID', 'Customer', 'Email', 'Total', 'Status', 'Date'];
    const rows = orders.map(o => [o.id, o.customer_name, o.customer_email, o.total_amount, o.status, o.created_at]);
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(r => r.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `AuraX_Orders_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white uppercase tracking-widest flex items-center gap-3">
            Orders
            {loading && <Loader2 className="animate-spin text-brand-cyan" size={24} />}
          </h1>
          <p className="text-gray-400 mt-1 font-medium">Track and process customer orders in real-time.</p>
        </div>
        <button 
          onClick={exportCSV}
          className="flex items-center gap-2 bg-dark-800 border border-white/10 text-white px-6 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-brand-cyan hover:text-black transition-all shadow-lg active:scale-95"
        >
          <Download size={16} />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="bg-dark-800 border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-white/5 flex flex-col md:flex-row gap-4 bg-dark-900/30">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search by ID, name or email..." 
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full bg-dark-900 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white focus:outline-none focus:border-brand-cyan transition-all text-sm font-medium"
            />
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            className="bg-dark-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-cyan transition-all cursor-pointer text-sm font-bold"
          >
            <option>All Statuses</option>
            <option>Pending</option>
            <option>Processing</option>
            <option>Shipped</option>
            <option>Delivered</option>
            <option>Cancelled</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-dark-900/50 border-b border-white/5">
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Order ID</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Customer</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Date</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Total</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Status</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {orders.map((order, idx) => (
                <motion.tr 
                  key={order.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="hover:bg-white/5 transition-all group cursor-pointer"
                  onClick={() => setSelectedOrder(order)}
                >
                  <td className="p-5">
                    <span className="font-mono text-xs text-brand-cyan group-hover:underline">#{order.id.slice(0,8)}</span>
                  </td>
                  <td className="p-5">
                    <div className="flex flex-col">
                      <span className="font-bold text-white text-sm">{order.customer_name}</span>
                      <span className="text-[10px] text-gray-500 font-medium">{order.customer_email}</span>
                    </div>
                  </td>
                  <td className="p-5">
                    <span className="text-gray-400 text-xs font-medium">{new Date(order.created_at).toLocaleDateString()}</span>
                  </td>
                  <td className="p-5">
                    <span className="font-black text-white text-sm">₹{parseFloat(order.total_amount).toFixed(2)}</span>
                  </td>
                  <td className="p-5">
                    {getStatusBadge(order.status)}
                  </td>
                  <td className="p-5" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => setSelectedOrder(order)}
                        className="p-2 text-gray-500 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(order.id)}
                        className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {orders.length === 0 && !loading && (
                <tr>
                  <td colSpan="6" className="p-20 text-center text-gray-500 font-black uppercase tracking-[0.3em] opacity-30">No Orders Processed</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        <div className="p-6 border-t border-white/5 flex items-center justify-between text-[10px] font-black text-gray-500 uppercase tracking-widest bg-dark-900/10">
          <span>{totalCount} Total Orders Recorded</span>
          <div className="flex gap-2">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => p - 1)}
              className="px-4 py-2 bg-dark-900 border border-white/10 rounded-lg hover:border-brand-cyan disabled:opacity-30 transition-all"
            >
              Prev
            </button>
            <button 
              disabled={currentPage * itemsPerPage >= totalCount}
              onClick={() => setCurrentPage(p => p + 1)}
              className="px-4 py-2 bg-dark-900 border border-white/10 rounded-lg hover:border-brand-cyan disabled:opacity-30 transition-all"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <OrderModal 
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        order={selectedOrder}
        onUpdate={fetchOrders}
      />
    </div>
  );
};

export default Orders;
