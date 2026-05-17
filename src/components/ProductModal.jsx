import React, { useState, useEffect } from 'react';
import { X, Upload, Loader2, Plus } from 'lucide-react';
import { supabase } from '../supabase';
import { motion, AnimatePresence } from 'framer-motion';

const ProductModal = ({ isOpen, onClose, onSuccess, productToEdit = null }) => {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    status: 'Active',
  });
  
  const [sizes, setSizes] = useState({ S: 0, M: 0, L: 0, XL: 0, XXL: 0 });
  const [images, setImages] = useState([]); // Array of { file: File|null, url: string, isNew: boolean }

  useEffect(() => {
    if (productToEdit) {
      setFormData({
        name: productToEdit.name || '',
        description: productToEdit.description || '',
        price: productToEdit.price || '',
        category: productToEdit.category || '',
        status: productToEdit.status || 'Active',
      });
      
      setSizes(productToEdit.sizes || { S: 0, M: 0, L: 0, XL: 0, XXL: 0 });
      
      const existingImages = Array.isArray(productToEdit.images) 
        ? productToEdit.images.map(url => ({ file: null, url, isNew: false }))
        : (productToEdit.image_url ? [{ file: null, url: productToEdit.image_url, isNew: false }] : []);
      
      setImages(existingImages);
    } else {
      setFormData({
        name: '',
        description: '',
        price: '',
        category: '',
        status: 'Active',
      });
      setSizes({ S: 0, M: 0, L: 0, XL: 0, XXL: 0 });
      setImages([]);
    }
  }, [productToEdit, isOpen]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const remainingSlots = 5 - images.length;
    const filesToAdd = files.slice(0, remainingSlots);

    const newImageObjs = filesToAdd.map(file => ({
      file,
      url: URL.createObjectURL(file),
      isNew: true
    }));

    setImages(prev => [...prev, ...newImageObjs]);
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const uploadImages = async () => {
    const finalUrls = [];
    setUploading(true);

    try {
      for (const img of images) {
        if (!img.isNew) {
          finalUrls.push(img.url);
        } else if (img.file) {
          const fileExt = img.file.name.split('.').pop();
          const fileName = `${Math.random()}.${fileExt}`;
          const filePath = `products/${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('product-images')
            .upload(filePath, img.file);

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('product-images')
            .getPublicUrl(filePath);

          finalUrls.push(publicUrl);
        }
      }
      return finalUrls;
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image. Make sure the "product-images" bucket exists and is public.');
      throw error;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const finalImageUrls = await uploadImages();
      
      // Calculate total stock for backward compatibility
      const totalStock = Object.values(sizes).reduce((sum, val) => sum + parseInt(val || 0), 0);

      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        stock: totalStock, // keep for backward compatibility
        image_url: finalImageUrls.length > 0 ? finalImageUrls[0] : null, // keep for backward compatibility
        images: finalImageUrls, // New JSONB/array column
        sizes: sizes // New JSONB column
      };

      if (productToEdit) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', productToEdit.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('products')
          .insert([productData]);
        if (error) throw error;
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error saving product:', error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSizeChange = (size, value) => {
    setSizes(prev => ({
      ...prev,
      [size]: parseInt(value) || 0
    }));
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="w-full max-w-4xl bg-dark-800 border border-brand-cyan/20 rounded-2xl shadow-[0_0_50px_rgba(0,243,255,0.1)] overflow-hidden max-h-[90vh] flex flex-col"
        >
          <div className="p-6 border-b border-white/5 flex justify-between items-center bg-dark-900/50">
            <h2 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-6 bg-brand-cyan rounded-full"></span>
              {productToEdit ? 'Edit Product' : 'Add New Product'}
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-8">
            {/* Top Section: Details & Sizes */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Col: Details */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Product Name</label>
                  <input 
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-dark-900 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-cyan transition-colors"
                    placeholder="e.g. AuraX Heavyweight Tee"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Category</label>
                    <select 
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      className="w-full bg-dark-900 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-cyan transition-colors"
                    >
                      <option value="">Select Category</option>
                      <option value="T-Shirts">T-Shirts</option>
                      <option value="Hoodies">Hoodies</option>
                      <option value="Jackets">Jackets</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Price (₹)</label>
                    <input 
                      required
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                      className="w-full bg-dark-900 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-cyan transition-colors"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Status</label>
                  <div className="flex gap-2">
                    {['Active', 'Draft', 'Out of Stock'].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setFormData({...formData, status: s})}
                        className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${
                          formData.status === s 
                          ? 'bg-brand-cyan text-black' 
                          : 'bg-dark-900 text-gray-500 border border-white/5 hover:border-white/20'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Col: Sizes & Description */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Stock by Size</label>
                  <div className="grid grid-cols-5 gap-2">
                    {['S', 'M', 'L', 'XL', 'XXL'].map((size) => (
                      <div key={size}>
                        <label className="block text-[10px] font-black text-brand-cyan text-center mb-1">{size}</label>
                        <input 
                          type="number"
                          min="0"
                          value={sizes[size]}
                          onChange={(e) => handleSizeChange(size, e.target.value)}
                          className="w-full bg-dark-900 border border-white/10 rounded-lg px-2 py-2 text-white text-center focus:outline-none focus:border-brand-cyan transition-colors"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Description</label>
                  <textarea 
                    rows="3"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full bg-dark-900 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-cyan transition-colors resize-none"
                    placeholder="Describe the product features and details..."
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Bottom Section: Multiple Images */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Product Images ({images.length}/5)
                </label>
                {images.length < 3 && (
                  <span className="text-red-400 text-[10px] font-bold uppercase tracking-wider animate-pulse">
                    ⚠️ At least 3 images required (Remaining: {3 - images.length})
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {images.map((img, index) => (
                  <div key={index} className="relative group aspect-square rounded-xl overflow-hidden border border-white/10">
                    <img src={img.url} alt={`Product ${index + 1}`} className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 p-1.5 bg-red-500/90 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                    >
                      <X size={14} />
                    </button>
                    {index === 0 && (
                      <span className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 backdrop-blur-sm rounded-md text-[8px] font-black uppercase tracking-widest text-brand-cyan">
                        Primary
                      </span>
                    )}
                  </div>
                ))}
                
                {images.length < 5 && (
                  <div className="relative aspect-square bg-dark-900 border-2 border-dashed border-white/10 hover:border-brand-cyan/50 rounded-xl flex flex-col items-center justify-center text-gray-500 transition-colors cursor-pointer">
                    <Plus size={24} className="mb-2" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Add Image</span>
                    <input 
                      type="file" 
                      accept="image/*"
                      multiple
                      onChange={handleImageChange}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-4 border-t border-white/5">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-4 rounded-xl font-black uppercase tracking-widest text-sm bg-dark-900 text-white border border-white/10 hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || uploading || images.length < 3}
                className="flex-[2] px-6 py-4 rounded-xl font-black uppercase tracking-widest text-sm bg-brand-cyan text-black hover:bg-[#00d0ff] transition-all shadow-[0_0_20px_rgba(0,243,255,0.2)] disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2"
              >
                {(loading || uploading) ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    <span>{uploading ? 'Uploading...' : 'Saving...'}</span>
                  </>
                ) : (
                  <span>{productToEdit ? 'Update Product' : 'Create Product'}</span>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ProductModal;
