import React, { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
}

export interface OrderFeedback {
  rating: number; // 1-5
  comment: string;
  submittedAt: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  items: any[];
  total: number;
  timestamp: string;
  userAgent: string;
  isSignedIn: boolean;
  status: 'pending' | 'confirmed' | 'out_for_delivery' | 'delivered' | 'completed';
  paymentMethod: 'pay_on_delivery' | 'pay_now';
  paymentStatus: 'unpaid' | 'paid';
  feedback?: OrderFeedback;
}

interface AuthContextType {
  user: User | null;
  orders: Order[];
  login: (userData: Omit<User, 'id'>) => void;
  logout: () => void;
  addOrder: (order: Order) => void;
  updateOrder: (orderId: string, updates: Partial<Order>) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('shoroye-user');
    return saved ? JSON.parse(saved) : null;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('shoroye-user-orders');
    return saved ? JSON.parse(saved) : [];
  });

  const login = (userData: Omit<User, 'id'>) => {
    const newUser = {
      ...userData,
      id: Date.now().toString()
    };
    setUser(newUser);
    localStorage.setItem('shoroye-user', JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    setOrders([]);
    localStorage.removeItem('shoroye-user');
    localStorage.removeItem('shoroye-user-orders');
  };

  const addOrder = (order: Order) => {
    const updatedOrders = [...orders, order];
    setOrders(updatedOrders);
    localStorage.setItem('shoroye-user-orders', JSON.stringify(updatedOrders));
  };

  const updateOrder = (orderId: string, updates: Partial<Order>) => {
    const updatedOrders = orders.map(o =>
      o.id === orderId ? { ...o, ...updates } : o
    );
    setOrders(updatedOrders);
    localStorage.setItem('shoroye-user-orders', JSON.stringify(updatedOrders));
  };

  return (
    <AuthContext.Provider value={{
      user,
      orders,
      login,
      logout,
      addOrder,
      updateOrder,
      isAuthenticated: !!user
    }}>
      {children}
    </AuthContext.Provider>
  );
};
