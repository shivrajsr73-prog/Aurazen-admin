import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, CheckCircle, XCircle, Trash2, Loader2, MessageSquareX } from 'lucide-react';
import { supabase } from '../supabase';

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select(`
          *,
          products (name)
        `)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setReviews(data || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      const { error } = await supabase.from('reviews').update({ status }).eq('id', id);
      if (error) throw error;
      fetchReviews();
    } catch (error) { console.error(error); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete review?')) return;
    try {
      await supabase.from('reviews').delete().eq('id', id);
      fetchReviews();
    } catch (error) { console.error(error); }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-white uppercase tracking-widest flex items-center gap-3">
          Customer Reviews
          {loading && <Loader2 className="animate-spin text-brand-cyan" size={24} />}
        </h1>
        <p className="text-gray-400 mt-1 font-medium">Moderate and manage product feedback.</p>
      </div>

      <div className="bg-dark-800 border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-dark-900/50 border-b border-white/5">
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Customer</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Product</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Rating</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Comment</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Status</th>
                <th className="p-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {reviews.map((review, idx) => (
                <motion.tr 
                  key={review.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="hover:bg-white/5 transition-all"
                >
                  <td className="p-5">
                    <span className="font-bold text-white text-sm">{review.customer_name}</span>
                  </td>
                  <td className="p-5">
                    <span className="text-xs text-gray-400">{review.products?.name || 'Unknown Product'}</span>
                  </td>
                  <td className="p-5">
                    <div className="flex text-yellow-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={12} fill={i < review.rating ? 'currentColor' : 'none'} className={i < review.rating ? 'text-yellow-500' : 'text-gray-600'} />
                      ))}
                    </div>
                  </td>
                  <td className="p-5 max-w-xs">
                    <p className="text-gray-400 text-xs line-clamp-2 italic">"{review.comment}"</p>
                  </td>
                  <td className="p-5">
                    <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest border ${
                      review.status === 'Approved' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                      review.status === 'Rejected' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                      'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                    }`}>
                      {review.status}
                    </span>
                  </td>
                  <td className="p-5">
                    <div className="flex items-center justify-end gap-2">
                      {review.status !== 'Approved' && (
                        <button onClick={() => handleStatusUpdate(review.id, 'Approved')} className="p-2 text-gray-500 hover:text-green-400 transition-all" title="Approve">
                          <CheckCircle size={18} />
                        </button>
                      )}
                      {review.status !== 'Rejected' && (
                        <button onClick={() => handleStatusUpdate(review.id, 'Rejected')} className="p-2 text-gray-500 hover:text-red-400 transition-all" title="Reject">
                          <XCircle size={18} />
                        </button>
                      )}
                      <button onClick={() => handleDelete(review.id)} className="p-2 text-gray-500 hover:text-white transition-all">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {reviews.length === 0 && !loading && (
                <tr>
                  <td colSpan="6" className="p-20 text-center text-gray-600 font-black uppercase tracking-[0.3em] opacity-30">
                    <div className="flex flex-col items-center gap-4">
                      <MessageSquareX size={48} />
                      <span>No Reviews Found</span>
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

export default Reviews;
