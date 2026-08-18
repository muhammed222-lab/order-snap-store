import React, { useState } from 'react';
import { X, Link as LinkIcon, ImageOff } from 'lucide-react';
import { useProducts } from '../contexts/ProductContext';

interface Props {
  product?: any;
  onSubmit: (data: any) => Promise<void>;
  onClose: () => void;
  title: string;
}

const CATEGORIES = [
  'Stationery', 'Electronics', 'Books & Learning Materials',
  'Safety Equipment', 'Tools', 'Food & Snacks', 'Personal Care', 'Campus Accessories',
];

const ProductForm = ({ product, onSubmit, onClose, title }: Props) => {
  const [form, setForm] = useState({
    name:        product?.name        || '',
    price:       product?.price       || '',
    image:       product?.image       || '',
    category:    product?.category    || '',
    description: product?.description || '',
    inStock:     product?.inStock     ?? true,
  });
  const [saving, setSaving]  = useState(false);
  const [imgError, setImgError] = useState(false);

  const set = (k: string, v: any) => {
    setForm(f => ({ ...f, [k]: v }));
    if (k === 'image') setImgError(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category) return;
    setSaving(true);
    try {
      await onSubmit({ ...form, price: Number(form.price) });
    } finally {
      setSaving(false);
    }
  };

  const field = 'w-full h-10 px-3 rounded-xl border border-gray-200 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-gray-400';

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 py-5 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Product name *</label>
            <input className={field} value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Engineering Notebook" required />
          </div>

          {/* Price */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Price (₦) *</label>
            <input className={field} type="number" min="0" value={form.price} onChange={e => set('price', e.target.value)} placeholder="e.g. 6500" required />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Category *</label>
            <select className={field} value={form.category} onChange={e => set('category', e.target.value)} required>
              <option value="">Select category</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">
              Image URL
            </label>
            <div className="relative">
              <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
              <input
                className={`${field} pl-8`}
                value={form.image}
                onChange={e => set('image', e.target.value)}
                placeholder="https://images.unsplash.com/..."
              />
            </div>
            {/* Preview */}
            {form.image && (
              <div className="mt-2 w-full h-32 rounded-xl border border-gray-100 overflow-hidden bg-gray-50 flex items-center justify-center">
                {imgError ? (
                  <div className="flex flex-col items-center text-gray-400">
                    <ImageOff className="w-6 h-6 mb-1" />
                    <span className="text-xs">Invalid URL</span>
                  </div>
                ) : (
                  <img
                    src={form.image}
                    alt="preview"
                    className="w-full h-full object-cover"
                    onError={() => setImgError(true)}
                  />
                )}
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Description</label>
            <textarea
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 bg-white
                         focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
                         transition-all placeholder:text-gray-400 resize-none"
              rows={3}
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Short product description"
            />
          </div>

          {/* In stock */}
          <label className="flex items-center gap-3 cursor-pointer">
            <div
              onClick={() => set('inStock', !form.inStock)}
              className={`w-10 h-5 rounded-full transition-colors relative flex-shrink-0 ${form.inStock ? 'bg-blue-600' : 'bg-gray-200'}`}
            >
              <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.inStock ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
            <span className="text-sm text-gray-700">In stock</span>
          </label>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 h-10 rounded-full border border-gray-200 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 h-10 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {saving ? <span className="spinner" /> : null}
              {saving ? 'Saving...' : (product ? 'Update product' : 'Add product')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;
