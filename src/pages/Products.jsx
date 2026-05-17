import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, MoreVertical, Edit2, Trash2, 
  Loader2, PackageX, Copy, CheckCircle2, AlertCircle, XCircle, ChevronLeft, ChevronRight 
} from 'lucide-react';
import { supabase } from '../supabase';
import ProductModal from '../components/ProductModal';

// Action Menu Component with Fixed Positioning to avoid clipping
const ProductActionMenu = ({ product, onEdit, onDelete, onDuplicate, onStatusChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  const updateCoords = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setCoords({
        top: rect.bottom + window.scrollY + 8,
        left: rect.right - 192 + window.scrollX // 192 is menu width (w-48)
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      updateCoords();
      window.addEventListener('scroll', updateCoords);
      window.addEventListener('resize', updateCoords);
    }
    return () => {
      window.removeEventListener('scroll', updateCoords);
      window.removeEventListener('resize', updateCoords);
    };
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target) && 
          buttonRef.current && !buttonRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  if (!product) return null;

  const actions = [
    { label: 'Edit Product', icon: Edit2, onClick: () => onEdit(product) },
    { label: 'Duplicate', icon: Copy, onClick: () => onDuplicate(product) },
    { label: 'Set as Active', icon: CheckCircle2, onClick: () => onStatusChange(product.id, 'Active'), show: product.status !== 'Active' },
    { label: 'Set as Draft', icon: AlertCircle, onClick: () => onStatusChange(product.id, 'Draft'), show: product.status !== 'Draft' },
    { label: 'Out of Stock', icon: PackageX, onClick: () => onStatusChange(product.id, 'Out of Stock'), show: product.status !== 'Out of Stock' },
    { label: 'Delete', icon: Trash2, onClick: () => onDelete(product), variant: 'danger' },
  ];

  return (
    <>
      <button 
        ref={buttonRef}
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        className={`p-2 rounded-lg transition-all ${isOpen ? 'bg-brand-cyan text-black shadow-[0_0_15px_rgba(0,243,255,0.4)]' : 'text-gray-400 hover:text-white hover:bg-dark-900'}`}
      >
        <MoreVertical size={18} />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100]" onClick={() => setIsOpen(false)}>
          <motion.div 
            ref={menuRef}
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            style={{ 
              position: 'fixed',
              top: coords.top - window.scrollY,
              left: coords.left - window.scrollX,
              zIndex: 9999
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-48 bg-dark-800 border border-brand-cyan/20 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] py-2 overflow-hidden"
          >
            <div className="px-4 py-2 border-b border-white/5 mb-1">
              <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Product Actions</p>
            </div>
            {actions.filter(a => a.show !== false).map((action, i) => (
              <button
                key={i}
                onClick={(e) => { e.stopPropagation(); action.onClick(); setIsOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 text-[10px] font-black uppercase tracking-wider transition-all ${
                  action.variant === 'danger' ? 'text-red-400 hover:bg-red-400/10' : 'text-gray-300 hover:bg-brand-cyan/10 hover:text-brand-cyan'
                }`}
              >
                <action.icon size={14} />
                {action.label}
              </button>
            ))}
          </motion.div>
        </div>
      )}
    </>
  );
};

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 8;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase.from('products').select('*', { count: 'exact' });

      if (categoryFilter !== 'All Categories') {
        query = query.eq('category', categoryFilter);
      }
      if (searchQuery) {
        query = query.ilike('name', `%${searchQuery}%`);
      }

      const from = (currentPage - 1) * itemsPerPage;
      const to = from + itemsPerPage - 1;
      query = query.range(from, to).order('created_at', { ascending: false });

      const { data, error: fetchErr, count } = await query;
      if (fetchErr) throw fetchErr;
      setProducts(data || []);
      setTotalCount(count || 0);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, searchQuery, currentPage]);

  useEffect(() => {
    fetchProducts();
    const channel = supabase.channel('products_sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => fetchProducts())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [fetchProducts]);

  const handleDelete = async (product) => {
    if (!product || !window.confirm(`Permanently delete "${product.name}"? This will also remove its image.`)) return;

    setDeletingId(product.id);
    try {
      // Collect all image URLs (new schema `images` array and old schema `image_url`)
      const urlsToDelete = [];
      if (Array.isArray(product.images)) {
        urlsToDelete.push(...product.images);
      } else if (product.image_url) {
        urlsToDelete.push(product.image_url);
      }

      // Delete all images from storage
      for (const url of urlsToDelete) {
        try {
          const urlParts = url.split('/');
          const fileName = urlParts[urlParts.length - 1];
          if (fileName) {
            await supabase.storage.from('product-images').remove([`products/${fileName}`]);
          }
        } catch (storageErr) {
          console.warn('Storage delete failed for URL:', url, storageErr);
        }
      }

      const { error: delErr } = await supabase.from('products').delete().eq('id', product.id);
      if (delErr) throw delErr;
      
      fetchProducts();
    } catch (err) {
      console.error('Delete error:', err);
      alert('Security Block! You may not have permission to delete products. Please check RLS policies.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDuplicate = async (product) => {
    if (!product) return;
    try {
      const newProduct = {
        name: `${product.name} (Copy)`,
        description: product.description || '',
        price: product.price || 0,
        category: product.category || 'T-Shirts',
        stock: product.stock || 0,
        image_url: product.image_url || null,
        images: product.images || [],
        sizes: product.sizes || { S: 0, M: 0, L: 0, XL: 0, XXL: 0 },
        status: 'Draft'
      };
      
      const { error: dupErr } = await supabase.from('products').insert([newProduct]);
      if (dupErr) throw dupErr;
      fetchProducts();
    } catch (err) {
      console.error('Duplicate failed:', err);
      alert('Security Block! Duplicate failed.');
    }
  };

  const handleStatusChange = async (id, status) => {
    if (!id) return;
    try {
      const { error: upErr } = await supabase.from('products').update({ status }).eq('id', id);
      if (upErr) throw upErr;
      fetchProducts();
    } catch (err) {
      console.error('Status update failed:', err);
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / itemsPerPage));

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-20 bg-dark-800 rounded-3xl border border-red-500/20 text-center space-y-6">
        <XCircle size={64} className="text-red-400" />
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white uppercase">System Error</h2>
          <p className="text-gray-400 max-w-md mx-auto">{error}</p>
        </div>
        <button onClick={() => fetchProducts()} className="px-8 py-3 bg-red-400 text-black font-black uppercase tracking-widest rounded-xl hover:bg-red-500 transition-all">Retry Link</button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-32">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white uppercase tracking-widest flex items-center gap-3">
            Inventory
            {loading && <Loader2 className="animate-spin text-brand-cyan" size={24} />}
          </h1>
          <p className="text-gray-400 mt-1 font-medium italic">Manage your premium product lineup.</p>
        </div>
        <button 
          onClick={() => { setSelectedProduct(null); setIsModalOpen(true); }}
          className="flex items-center gap-2 bg-brand-cyan text-black px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-[#00d0ff] transition-all shadow-[0_0_25px_rgba(0,243,255,0.3)] active:scale-95"
        >
          <Plus size={18} />
          <span>Add Product</span>
        </button>
      </div>

      <div className="bg-dark-800 border border-white/5 rounded-[2.5rem] shadow-2xl overflow-visible">
        <div className="p-6 border-b border-white/5 flex flex-col md:flex-row gap-4 bg-dark-900/30 rounded-t-[2.5rem]">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search by name..." 
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full bg-dark-900 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white focus:outline-none focus:border-brand-cyan transition-all font-medium"
            />
          </div>
          <select 
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
            className="bg-dark-900 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-brand-cyan transition-all cursor-pointer font-black uppercase text-[10px] tracking-widest"
          >
            <option>All Categories</option>
            <option>T-Shirts</option>
            <option>Hoodies</option>
            <option>Jackets</option>
          </select>
        </div>

        <div className="overflow-x-auto overflow-y-visible">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-dark-900/50 border-b border-white/5">
                <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Product Details</th>
                <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Category</th>
                <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Retail Price</th>
                <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Stock Unit</th>
                <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Status</th>
                <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {products.map((product, idx) => (
                <motion.tr 
                  key={product?.id || idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`hover:bg-white/5 transition-all group ${deletingId === product?.id ? 'opacity-30' : ''}`}
                >
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-dark-900 rounded-2xl border border-white/10 flex items-center justify-center overflow-hidden flex-shrink-0 group-hover:border-brand-cyan/30 transition-all">
                        {(Array.isArray(product?.images) && product.images.length > 0) ? (
                          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                        ) : product?.image_url ? (
                          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          <PackageX size={20} className="text-gray-700" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-black text-white text-sm tracking-tight group-hover:text-brand-cyan transition-colors">{product?.name || 'Unknown Product'}</span>
                        <span className="text-[9px] text-gray-600 font-mono mt-1">UUID: {product?.id?.slice(0, 18) || 'N/A'}...</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <span className="text-[10px] px-3 py-1 bg-white/5 rounded-full text-gray-400 border border-white/5 uppercase font-black tracking-tighter">{product?.category || 'General'}</span>
                  </td>
                  <td className="p-6 font-black text-white text-lg">₹{parseFloat(product?.price || 0).toFixed(0)}</td>
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${(product?.stock || 0) > 10 ? 'bg-green-500' : (product?.stock || 0) > 0 ? 'bg-yellow-500' : 'bg-red-500 animate-pulse'}`}></div>
                      <div className="flex flex-col">
                        <span className="text-gray-300 font-bold font-mono">{(product?.stock || 0).toString().padStart(2, '0')}</span>
                        {product?.sizes && (
                          <span className="text-[8px] text-gray-500 uppercase tracking-widest mt-1">S:{product.sizes.S || 0} M:{product.sizes.M || 0} L:{product.sizes.L || 0}</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <span className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all ${
                      product?.status === 'Active' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                      product?.status === 'Draft' ? 'bg-gray-500/10 text-gray-400 border-gray-500/20' :
                      'bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]'
                    }`}>
                      {product?.status || 'Unknown'}
                    </span>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => { setSelectedProduct(product); setIsModalOpen(true); }}
                        className="p-2.5 text-gray-500 hover:text-white hover:bg-dark-900 rounded-xl transition-all border border-transparent hover:border-white/10"
                      >
                        <Edit2 size={18} />
                      </button>
                      <ProductActionMenu 
                        product={product}
                        onEdit={(p) => { setSelectedProduct(p); setIsModalOpen(true); }}
                        onDelete={handleDelete}
                        onDuplicate={handleDuplicate}
                        onStatusChange={handleStatusChange}
                      />
                    </div>
                  </td>
                </motion.tr>
              ))}
              {products.length === 0 && !loading && (
                <tr>
                  <td colSpan="6" className="p-32 text-center">
                    <div className="flex flex-col items-center gap-6 text-gray-600">
                      <div className="p-8 bg-dark-900 rounded-[3rem] border border-white/5 opacity-20">
                        <PackageX size={64} />
                      </div>
                      <div className="space-y-2">
                        <p className="text-xl font-black uppercase tracking-[0.4em]">Empty Vault</p>
                        <p className="text-sm font-medium opacity-50 uppercase tracking-widest">No products detected in sector</p>
                      </div>
                      <button onClick={() => { setSelectedProduct(null); setIsModalOpen(true); }} className="text-brand-cyan text-xs font-black uppercase tracking-widest hover:underline hover:scale-105 transition-all">Initialize First Product</button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        <div className="p-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] bg-dark-900/10 rounded-b-[2.5rem]">
          <span>
            Displaying <span className="text-white">{Math.min((currentPage - 1) * itemsPerPage + 1, totalCount)}</span> — <span className="text-white">{Math.min(currentPage * itemsPerPage, totalCount)}</span> of <span className="text-white">{totalCount}</span> artifacts
          </span>
          <div className="flex gap-3">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => prev - 1)}
              className="p-3 bg-dark-900 border border-white/10 rounded-xl hover:border-brand-cyan disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft size={16} />
            </button>
            <button 
              disabled={currentPage === totalPages || totalPages === 0}
              onClick={() => setCurrentPage(prev => prev + 1)}
              className="p-3 bg-dark-900 border border-white/10 rounded-xl hover:border-brand-cyan disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <ProductModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => fetchProducts()}
        productToEdit={selectedProduct}
      />
    </div>
  );
};

export default Products;
