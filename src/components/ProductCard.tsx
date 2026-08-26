import React from 'react';
import { ShoppingCart, Plus } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import type { DbProduct } from '../lib/db';
import { toast } from '@/hooks/use-toast';

interface Props { product: DbProduct; }

const ProductCard = ({ product }: Props) => {
  const { addToCart, cartItems } = useCart();
  const inCart = cartItems.find(i => i.id === product.id);

  const handleAdd = () => {
    addToCart(product);
    toast({ title: `${product.name} added to cart` });
  };

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all overflow-hidden">
      {/* Image */}
      <div className="aspect-square overflow-hidden bg-gray-50">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={e => { (e.target as HTMLImageElement).src = '/image.png'; }}
        />
      </div>

      {/* Info */}
      <div className="p-4">
        <p className="text-[11px] text-gray-400 uppercase tracking-wide mb-1">{product.category}</p>
        <h3 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-1">{product.name}</h3>
        <p className="text-xs text-gray-500 line-clamp-2 mb-3">{product.description}</p>

        <div className="flex items-center justify-between">
          <span className="text-base font-bold text-gray-900">₦{product.price.toLocaleString()}</span>
          <button
            onClick={handleAdd}
            className={`flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium transition-all ${
              inCart
                ? 'bg-green-50 text-green-700 border border-green-200 hover:bg-green-100'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {inCart
              ? <><ShoppingCart className="w-3.5 h-3.5" /> In cart</>
              : <><Plus className="w-3.5 h-3.5" /> Add</>
            }
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
