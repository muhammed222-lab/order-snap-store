import React, { useState } from 'react';
import { useProducts } from '../contexts/ProductContext';
import ProductCard from './ProductCard';
import { Package } from 'lucide-react';

interface Props { searchQuery?: string; }

const ProductGrid = ({ searchQuery = '' }: Props) => {
  const { products, categories, loading } = useProducts();
  const [cat, setCat] = useState('All');

  const filtered = products.filter(p => {
    const matchCat  = cat === 'All' || p.category === cat;
    const matchSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="rounded-2xl bg-gray-100 animate-pulse aspect-[3/4]" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Category pills */}
      <div className="flex gap-2 flex-wrap">
        {['All', ...categories].map(c => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`h-8 px-4 rounded-full text-xs font-medium border transition-all ${
              cat === c
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mb-3">
            <Package className="w-5 h-5 text-gray-400" />
          </div>
          <p className="text-sm font-medium text-gray-700">No products found</p>
          <p className="text-xs text-gray-400 mt-1">Try a different category or search term</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
};

export default ProductGrid;
