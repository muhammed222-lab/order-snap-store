/**
 * Shoroye's Store. Firestore service layer
 *
 * Collections:
 *   products . store catalogue
 *   orders   . customer orders
 *   users    . signed-in customer profiles
 *   feedback . reviews linked to orders
 *   settings . store config (admin password hash, etc.)
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  type Unsubscribe,
  type DocumentData,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';

// ─── Collection refs ──────────────────────────────────────────────────────────
export const COLLECTIONS = {
  PRODUCTS: 'products',
  ORDERS:   'orders',
  USERS:    'users',
  FEEDBACK: 'feedback',
  SETTINGS: 'settings',
} as const;

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DbProduct {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  description: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface DbOrderItem {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  description: string;
  quantity: number;
}

export interface DbFeedback {
  rating: number;       // 1–5
  comment: string;
  submittedAt: Timestamp;
}

export interface DbOrder {
  id: string;
  customerName: string;
  customerEmail: string;
  userId?: string;      // set when customer is signed in
  items: DbOrderItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'out_for_delivery' | 'delivered' | 'completed';
  paymentMethod: 'pay_on_delivery' | 'pay_now';
  paymentStatus: 'unpaid' | 'paid';
  feedback?: DbFeedback;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface DbUser {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  createdAt?: Timestamp;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function stripId<T extends { id?: string }>(obj: T): Omit<T, 'id'> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, ...rest } = obj;
  return rest;
}

function docToProduct(id: string, data: DocumentData): DbProduct {
  return { id, ...data } as DbProduct;
}

function docToOrder(id: string, data: DocumentData): DbOrder {
  return { id, ...data } as DbOrder;
}

// ─── Products ─────────────────────────────────────────────────────────────────

export async function getProducts(): Promise<DbProduct[]> {
  const snap = await getDocs(
    query(collection(db, COLLECTIONS.PRODUCTS), orderBy('name'))
  );
  return snap.docs.map(d => docToProduct(d.id, d.data()));
}

export function subscribeProducts(cb: (products: DbProduct[]) => void): Unsubscribe {
  return onSnapshot(
    query(collection(db, COLLECTIONS.PRODUCTS), orderBy('name')),
    snap => cb(snap.docs.map(d => docToProduct(d.id, d.data())))
  );
}

export async function addProduct(data: Omit<DbProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const ref = await addDoc(collection(db, COLLECTIONS.PRODUCTS), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateProduct(id: string, data: Omit<DbProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.PRODUCTS, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteProduct(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.PRODUCTS, id));
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export async function createOrder(
  data: Omit<DbOrder, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const ref = await addDoc(collection(db, COLLECTIONS.ORDERS), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getOrder(id: string): Promise<DbOrder | null> {
  const snap = await getDoc(doc(db, COLLECTIONS.ORDERS, id));
  if (!snap.exists()) return null;
  return docToOrder(snap.id, snap.data());
}

export async function getAllOrders(): Promise<DbOrder[]> {
  const snap = await getDocs(
    query(collection(db, COLLECTIONS.ORDERS), orderBy('createdAt', 'desc'))
  );
  return snap.docs.map(d => docToOrder(d.id, d.data()));
}

export function subscribeOrders(cb: (orders: DbOrder[]) => void): Unsubscribe {
  return onSnapshot(
    query(collection(db, COLLECTIONS.ORDERS), orderBy('createdAt', 'desc')),
    snap => cb(snap.docs.map(d => docToOrder(d.id, d.data())))
  );
}

export async function updateOrderStatus(id: string, status: DbOrder['status']): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.ORDERS, id), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function updateOrderPayment(id: string, paymentStatus: 'paid' | 'unpaid'): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.ORDERS, id), {
    paymentStatus,
    updatedAt: serverTimestamp(),
  });
}

export async function addOrderFeedback(orderId: string, feedback: Omit<DbFeedback, 'submittedAt'>): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.ORDERS, orderId), {
    feedback: {
      ...feedback,
      submittedAt: serverTimestamp(),
    },
    updatedAt: serverTimestamp(),
  });

  // Also write to standalone feedback collection for easy querying
  await addDoc(collection(db, COLLECTIONS.FEEDBACK), {
    orderId,
    ...feedback,
    submittedAt: serverTimestamp(),
  });
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function upsertUser(user: DbUser): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.USERS, user.id), {
    ...stripId(user),
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

export async function getUser(id: string): Promise<DbUser | null> {
  const snap = await getDoc(doc(db, COLLECTIONS.USERS, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as DbUser;
}

// ─── Seed Data ────────────────────────────────────────────────────────────────

const SEED_PRODUCTS: Omit<DbProduct, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Engineering Notebook',
    price: 6500,
    image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400&h=400&fit=crop',
    category: 'Stationery',
    description: 'Professional engineering notebook with grid pages',
  },
  {
    name: 'Scientific Calculator',
    price: 45000,
    image: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400&h=400&fit=crop',
    category: 'Electronics',
    description: 'Advanced scientific calculator for complex calculations',
  },
  {
    name: 'Lab Safety Goggles',
    price: 8500,
    image: 'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=400&h=400&fit=crop',
    category: 'Safety Equipment',
    description: 'Professional safety goggles for laboratory work',
  },
  {
    name: 'Technical Drawing Kit',
    price: 25000,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop',
    category: 'Tools',
    description: 'Complete set of technical drawing instruments',
  },
  {
    name: 'USB Flash Drive 32GB',
    price: 12500,
    image: 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=400&h=400&fit=crop',
    category: 'Electronics',
    description: 'High-speed USB 3.0 flash drive for data storage',
  },
  {
    name: 'Student Handbook',
    price: 3500,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=400&fit=crop',
    category: 'Books & Learning Materials',
    description: 'Official polytechnic student handbook and guide',
  },
  {
    name: 'Energy Drink',
    price: 800,
    image: 'https://images.unsplash.com/photo-1622543925917-763c34d1a86e?w=400&h=400&fit=crop',
    category: 'Food & Snacks',
    description: 'Refreshing energy drink for late study sessions',
  },
  {
    name: 'Ballpoint Pens (Pack of 5)',
    price: 1500,
    image: 'https://images.unsplash.com/photo-1585336261022-680e295ce3fe?w=400&h=400&fit=crop',
    category: 'Stationery',
    description: 'High-quality ballpoint pens for everyday writing',
  },
  {
    name: 'Campus ID Lanyard',
    price: 2000,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop',
    category: 'Campus Accessories',
    description: 'Durable lanyard for your student ID and keys',
  },
  {
    name: 'A4 Printing Paper (500 sheets)',
    price: 5500,
    image: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=400&h=400&fit=crop',
    category: 'Stationery',
    description: 'Standard A4 paper ream for printing and writing',
  },
  {
    name: 'Highlighter Set (6 colours)',
    price: 2500,
    image: 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=400&h=400&fit=crop',
    category: 'Stationery',
    description: 'Bright fluorescent highlighters for studying',
  },
  {
    name: 'Instant Noodles (Pack of 10)',
    price: 3000,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=400&fit=crop',
    category: 'Food & Snacks',
    description: 'Quick and easy meals for busy student days',
  },
];

/**
 * Seeds the products collection if it is empty.
 * Safe to call on every app start. won't duplicate.
 */
export async function seedProductsIfEmpty(): Promise<void> {
  const snap = await getDocs(collection(db, COLLECTIONS.PRODUCTS));
  if (!snap.empty) return; // already seeded

  const batch = writeBatch(db);
  for (const product of SEED_PRODUCTS) {
    const ref = doc(collection(db, COLLECTIONS.PRODUCTS));
    batch.set(ref, {
      ...product,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  await batch.commit();
  console.log('[Shoroye DB] Products collection seeded with', SEED_PRODUCTS.length, 'items.');
}
