import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  subscribeProducts,
  addProduct as dbAddProduct,
  updateProduct as dbUpdateProduct,
  deleteProduct as dbDeleteProduct,
  seedProductsIfEmpty,
  type DbProduct,
} from '../lib/db';

export type Product = DbProduct;

interface ProductContextType {
  products: Product[];
  loading: boolean;
  addProduct:    (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateProduct: (id: string, product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  categories: string[];
}

const categories = [
  'Stationery',
  'Electronics',
  'Books & Learning Materials',
  'Safety Equipment',
  'Tools',
  'Food & Snacks',
  'Personal Care',
  'Campus Accessories',
];

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const useProducts = () => {
  const ctx = useContext(ProductContext);
  if (!ctx) throw new Error('useProducts must be used within a ProductProvider');
  return ctx;
};

export const ProductProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    // Seed on first load (no-op if collection already has docs)
    seedProductsIfEmpty().catch(console.error);

    // Real-time listener
    const unsub = subscribeProducts(data => {
      setProducts(data);
      setLoading(false);
    });

    return unsub;
  }, []);

  const addProduct = async (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    await dbAddProduct(data);
  };

  const updateProduct = async (id: string, data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    await dbUpdateProduct(id, data);
  };

  const deleteProduct = async (id: string) => {
    await dbDeleteProduct(id);
  };

  return (
    <ProductContext.Provider value={{ products, loading, addProduct, updateProduct, deleteProduct, categories }}>
      {children}
    </ProductContext.Provider>
  );
};
