import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../redux/store';
import { 
  dbFetchProducts, 
  dbCreateProduct, 
  dbUpdateProduct, 
  dbDeleteProduct 
} from '../../services/db';
import { setProducts, Product } from '../../redux/slices/productSlice';
import { toast } from 'react-hot-toast';
import { FiPlus, FiEdit, FiTrash2, FiX, FiCheck, FiInfo } from 'react-icons/fi';

export const AdminProducts: React.FC = () => {
  const dispatch = useDispatch();
  const { products } = useSelector((state: RootState) => state.products);

  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingProdId, setEditingProdId] = useState<string | null>(null);

  // Form details
  const [formData, setFormData] = useState({
    title: '',
    brand: '',
    category: '',
    price: 0,
    mrp: 0,
    discount: 0,
    images: [] as string[],
    description: '',
    highlights: [] as string[],
    specifications: {
      ram: '',
      storage: '',
      processor: '',
      screenSize: '',
      os: ''
    },
    stock: 10,
    warranty: '1 Year Brand Warranty',
    returnPolicy: '7 Days Replacement Policy',
    sellerInfo: 'TechHub Retailer'
  });

  const [newImageInput, setNewImageInput] = useState('');
  const [newHighlightInput, setNewHighlightInput] = useState('');

  const loadProducts = async () => {
    setLoading(true);
    try {
      const cat = await dbFetchProducts();
      dispatch(setProducts(cat));
    } catch (err) {
      toast.error("Failed to load catalog.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (prod: Product) => {
    setEditingProdId(prod.id);
    setFormData({
      title: prod.title || '',
      brand: prod.brand || '',
      category: prod.category || '',
      price: prod.price || 0,
      mrp: prod.mrp || 0,
      discount: prod.discount || 0,
      images: prod.images || [],
      description: prod.description || '',
      highlights: prod.highlights || [],
      specifications: {
        ram: prod.specifications?.ram || '',
        storage: prod.specifications?.storage || '',
        processor: prod.specifications?.processor || '',
        screenSize: prod.specifications?.screenSize || '',
        os: prod.specifications?.os || ''
      },
      stock: prod.stock || 0,
      warranty: prod.warranty || '1 Year Brand Warranty',
      returnPolicy: prod.returnPolicy || '7 Days Replacement Policy',
      sellerInfo: prod.sellerInfo || 'TechHub Retailer'
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    const confirm = window.confirm("Are you sure you want to delete this product from store catalog?");
    if (!confirm) return;

    try {
      await dbDeleteProduct(id);
      toast.success("Product deleted successfully!");
      loadProducts();
    } catch (err) {
      toast.error("Delete failed.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.brand || !formData.category || formData.images.length === 0) {
      toast.error("Please fill in required fields and add at least one image URL.");
      return;
    }

    // Calculate discount percentage automatically based on Price & MRP
    let discount = 0;
    if (formData.mrp > formData.price) {
      discount = Math.round(((formData.mrp - formData.price) / formData.mrp) * 100);
    }

    const payload = {
      ...formData,
      discount,
      inStock: formData.stock > 0,
      rating: editingProdId ? (products.find(p => p.id === editingProdId)?.rating || 5) : 5,
      reviewCount: editingProdId ? (products.find(p => p.id === editingProdId)?.reviewCount || 0) : 0
    };

    setLoading(true);
    try {
      if (editingProdId) {
        await dbUpdateProduct(editingProdId, payload);
        toast.success("Product updated successfully!");
      } else {
        await dbCreateProduct(payload);
        toast.success("New product created!");
      }
      setShowForm(false);
      setEditingProdId(null);
      loadProducts();
    } catch (err) {
      toast.error("Save operation failed.");
    } finally {
      setLoading(false);
    }
  };

  const addImageUrl = () => {
    if (newImageInput.trim()) {
      setFormData(prev => ({ ...prev, images: [...prev.images, newImageInput.trim()] }));
      setNewImageInput('');
    }
  };

  const removeImageUrl = (index: number) => {
    setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  const addHighlight = () => {
    if (newHighlightInput.trim()) {
      setFormData(prev => ({ ...prev, highlights: [...prev.highlights, newHighlightInput.trim()] }));
      setNewHighlightInput('');
    }
  };

  const removeHighlight = (index: number) => {
    setFormData(prev => ({ ...prev, highlights: prev.highlights.filter((_, i) => i !== index) }));
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-700 pb-4">
        <div>
          <h1 className="text-2xl font-black">Catalog Products Management</h1>
          <p className="text-sm text-slate-400">View inventories, edit specs sheets, adjust pricing, and delete items.</p>
        </div>
        <button
          onClick={() => {
            setEditingProdId(null);
            setFormData({
              title: '',
              brand: '',
              category: 'Mobiles',
              price: 0,
              mrp: 0,
              discount: 0,
              images: [],
              description: '',
              highlights: [],
              specifications: { ram: '', storage: '', processor: '', screenSize: '', os: '' },
              stock: 10,
              warranty: '1 Year Brand Warranty',
              returnPolicy: '7 Days Replacement Policy',
              sellerInfo: 'TechHub Retailer'
            });
            setShowForm(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow-md shadow-primary-light/10"
        >
          <FiPlus /> Create Product
        </button>
      </div>

      {/* Editor Drawer / Modal Overlay */}
      {showForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-6 border-b border-slate-105 dark:border-slate-700 flex items-center justify-between">
              <h3 className="text-lg font-bold">
                {editingProdId ? `Edit Product Spec: ${formData.title.slice(0, 30)}...` : 'Add New Gadget to Catalog'}
              </h3>
              <button 
                onClick={() => {
                  setShowForm(false);
                  setEditingProdId(null);
                }} 
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-750"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {/* Form Fields body */}
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-5 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-450 uppercase">Product Title (Required)</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full h-9 px-3 border border-slate-205 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-450 uppercase">Brand (Required)</label>
                  <input
                    type="text"
                    required
                    value={formData.brand}
                    onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value }))}
                    className="w-full h-9 px-3 border border-slate-205 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase">Category (Required)</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full h-9 px-3 border border-slate-205 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-lg text-xs"
                  >
                    <option value="Mobiles">Mobiles</option>
                    <option value="Laptops">Laptops</option>
                    <option value="Gaming">Gaming</option>
                    <option value="PC Components">PC Components</option>
                    <option value="Keyboard">Keyboard</option>
                    <option value="Mouse">Mouse</option>
                    <option value="SSD">SSD</option>
                    <option value="Monitor">Monitor</option>
                    <option value="Smart Watch">Smart Watch</option>
                    <option value="Tablet">Tablet</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase">Price ($) (Required)</label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                    className="w-full h-9 px-3 border border-slate-205 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-lg"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase">MRP ($) (Required)</label>
                  <input
                    type="number"
                    required
                    value={formData.mrp}
                    onChange={(e) => setFormData(prev => ({ ...prev, mrp: parseFloat(e.target.value) || 0 }))}
                    className="w-full h-9 px-3 border border-slate-205 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-lg"
                  />
                </div>
              </div>

              {/* Specifications Subform */}
              <div className="p-4 border border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/30 rounded-xl space-y-3.5">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Technical Specs</h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
                  <div className="space-y-0.5">
                    <label className="text-[9px] font-semibold text-slate-450 uppercase">RAM</label>
                    <input
                      type="text"
                      placeholder="e.g. 16 GB"
                      value={formData.specifications.ram}
                      onChange={(e) => setFormData(prev => ({ ...prev, specifications: { ...prev.specifications, ram: e.target.value } }))}
                      className="w-full h-8 px-2 border rounded text-xs bg-white dark:bg-slate-800"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[9px] font-semibold text-slate-455 uppercase">Storage</label>
                    <input
                      type="text"
                      placeholder="e.g. 512 GB SSD"
                      value={formData.specifications.storage}
                      onChange={(e) => setFormData(prev => ({ ...prev, specifications: { ...prev.specifications, storage: e.target.value } }))}
                      className="w-full h-8 px-2 border rounded text-xs bg-white dark:bg-slate-800"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[9px] font-semibold text-slate-455 uppercase">Processor</label>
                    <input
                      type="text"
                      placeholder="e.g. M3 Pro"
                      value={formData.specifications.processor}
                      onChange={(e) => setFormData(prev => ({ ...prev, specifications: { ...prev.specifications, processor: e.target.value } }))}
                      className="w-full h-8 px-2 border rounded text-xs bg-white dark:bg-slate-800"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[9px] font-semibold text-slate-455 uppercase">Screen Size</label>
                    <input
                      type="text"
                      placeholder="e.g. 15.6 in"
                      value={formData.specifications.screenSize}
                      onChange={(e) => setFormData(prev => ({ ...prev, specifications: { ...prev.specifications, screenSize: e.target.value } }))}
                      className="w-full h-8 px-2 border rounded text-xs bg-white dark:bg-slate-800"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[9px] font-semibold text-slate-455 uppercase">OS</label>
                    <input
                      type="text"
                      placeholder="e.g. Windows 11"
                      value={formData.specifications.os}
                      onChange={(e) => setFormData(prev => ({ ...prev, specifications: { ...prev.specifications, os: e.target.value } }))}
                      className="w-full h-8 px-2 border rounded text-xs bg-white dark:bg-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* Stock and Seller Details */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-450 uppercase">Stock Inventory Count</label>
                  <input
                    type="number"
                    required
                    value={formData.stock}
                    onChange={(e) => setFormData(prev => ({ ...prev, stock: parseInt(e.target.value) || 0 }))}
                    className="w-full h-9 px-3 border border-slate-205 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-450 uppercase">Warranty Details</label>
                  <input
                    type="text"
                    value={formData.warranty}
                    onChange={(e) => setFormData(prev => ({ ...prev, warranty: e.target.value }))}
                    className="w-full h-9 px-3 border border-slate-205 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-lg"
                  />
                </div>
              </div>

              {/* Images URL List Input */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-450 uppercase">Product Image URLs (Required)</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={newImageInput}
                    onChange={(e) => setNewImageInput(e.target.value)}
                    className="flex-1 h-9 px-3 border border-slate-205 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-lg text-xs"
                  />
                  <button type="button" onClick={addImageUrl} className="px-4 py-2 bg-slate-900 text-white font-bold rounded-lg text-xs">Add URL</button>
                </div>
                {/* List Images */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {formData.images.map((img, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-full text-xs font-semibold">
                      <span className="truncate max-w-[150px]">{img}</span>
                      <button type="button" onClick={() => removeImageUrl(idx)} className="text-red-500 hover:text-red-700"><FiX /></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Highlights Bullet points */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-450 uppercase">Bullet Highlights</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Strong aerospace titanium build"
                    value={newHighlightInput}
                    onChange={(e) => setNewHighlightInput(e.target.value)}
                    className="flex-1 h-9 px-3 border border-slate-205 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-lg text-xs"
                  />
                  <button type="button" onClick={addHighlight} className="px-4 py-2 bg-slate-900 text-white font-bold rounded-lg text-xs">Add Bullet</button>
                </div>
                {/* List Highlights */}
                <div className="space-y-1 pt-1">
                  {formData.highlights.map((hlt, idx) => (
                    <div key={idx} className="flex items-center justify-between px-3 py-1.5 bg-slate-50 dark:bg-slate-900 rounded-lg text-xs">
                      <span>• {hlt}</span>
                      <button type="button" onClick={() => removeHighlight(idx)} className="text-red-500"><FiTrash2 /></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-450 uppercase">Detailed Description</label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full p-3 border border-slate-205 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-xl"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-4 pt-3.5 border-t border-slate-105 dark:border-slate-700">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 h-11 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md"
                >
                  <FiCheck /> {editingProdId ? 'Save Updates' : 'Add Product'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingProdId(null);
                  }}
                  className="px-6 py-2.5 bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-white rounded-xl font-bold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Catalog Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-105 dark:border-slate-750/80 shadow-premium overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900 text-slate-400 font-bold border-b border-slate-105 dark:border-slate-700 text-xs">
                <th className="p-4">Item Details</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {products.map((prod) => (
                <tr key={prod.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img src={prod.images[0]} alt={prod.title} className="w-10 h-10 object-contain bg-slate-50 dark:bg-slate-900 p-1 rounded-lg border shrink-0" />
                      <div>
                        <p className="font-semibold line-clamp-1">{prod.title}</p>
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{prod.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-xs font-semibold">{prod.category}</td>
                  <td className="p-4 font-bold">${prod.price.toLocaleString()}</td>
                  <td className="p-4">
                    {prod.stock > 0 ? (
                      <span className="text-xs font-bold text-green-500 bg-green-50 dark:bg-green-950/30 px-2 py-0.5 rounded-full">{prod.stock} left</span>
                    ) : (
                      <span className="text-xs font-bold text-red-500 bg-red-50 dark:bg-red-950/30 px-2 py-0.5 rounded-full">Out of Stock</span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2.5">
                      <button
                        onClick={() => handleEdit(prod)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-650 text-slate-600 dark:text-slate-300 hover:text-primary-DEFAULT"
                      >
                        <FiEdit className="w-4.5 h-4.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(prod.id)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-650 text-red-500 hover:bg-red-50"
                      >
                        <FiTrash2 className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
export default AdminProducts;
