/**
 * Marketing for a Minimart Store — Firestore service layer
 * Project: shoroye-53ae0
 *
 * Collections:
 *   products  — store catalogue
 *   orders    — customer orders
 *   users     — customer profiles (name, email, address)
 *   feedback  — standalone reviews (mirrored from orders)
 */

import {
  collection, doc, getDoc, getDocs, addDoc, setDoc,
  updateDoc, deleteDoc, query, orderBy, onSnapshot,
  serverTimestamp, Timestamp, writeBatch,
  type Unsubscribe, type DocumentData,
} from 'firebase/firestore';
import { db } from './firebase';

// ─── Collection names ─────────────────────────────────────────────────────────
export const C = {
  PRODUCTS: 'products',
  ORDERS:   'orders',
  USERS:    'users',
  FEEDBACK: 'feedback',
} as const;

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DbProduct {
  id: string;
  name: string;
  price: number;
  image: string;       // full URL
  category: string;
  description: string;
  inStock: boolean;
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
  rating: number;      // 1–5
  comment: string;
  submittedAt: Timestamp | any;
}

export interface DbOrder {
  id: string;
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  userId?: string;
  items: DbOrderItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'out_for_delivery' | 'delivered' | 'completed';
  paymentMethod: 'pay_on_delivery' | 'pay_now';
  paymentStatus: 'unpaid' | 'paid';
  feedback?: DbFeedback;
  createdAt: Timestamp | any;
  updatedAt: Timestamp | any;
}

export interface DbUser {
  id: string;
  name: string;
  email: string;
  address: string;
  createdAt?: Timestamp | any;
  updatedAt?: Timestamp | any;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const toProduct = (id: string, d: DocumentData): DbProduct => ({ id, ...d } as DbProduct);
const toOrder   = (id: string, d: DocumentData): DbOrder   => ({ id, ...d } as DbOrder);

// ─── Products ─────────────────────────────────────────────────────────────────

export function subscribeProducts(cb: (p: DbProduct[]) => void): Unsubscribe {
  return onSnapshot(
    query(collection(db, C.PRODUCTS), orderBy('name')),
    snap => cb(snap.docs.map(d => toProduct(d.id, d.data())))
  );
}

export async function addProduct(data: Omit<DbProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const ref = await addDoc(collection(db, C.PRODUCTS), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateProduct(id: string, data: Omit<DbProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
  await updateDoc(doc(db, C.PRODUCTS, id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteProduct(id: string): Promise<void> {
  await deleteDoc(doc(db, C.PRODUCTS, id));
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export async function createOrder(data: Omit<DbOrder, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const ref = await addDoc(collection(db, C.ORDERS), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getOrder(id: string): Promise<DbOrder | null> {
  const snap = await getDoc(doc(db, C.ORDERS, id));
  return snap.exists() ? toOrder(snap.id, snap.data()) : null;
}

export function subscribeOrders(cb: (orders: DbOrder[]) => void): Unsubscribe {
  return onSnapshot(
    query(collection(db, C.ORDERS), orderBy('createdAt', 'desc')),
    snap => cb(snap.docs.map(d => toOrder(d.id, d.data())))
  );
}

export async function updateOrderStatus(id: string, status: DbOrder['status']): Promise<void> {
  await updateDoc(doc(db, C.ORDERS, id), { status, updatedAt: serverTimestamp() });
}

export async function updateOrderPayment(id: string, paymentStatus: 'paid' | 'unpaid'): Promise<void> {
  await updateDoc(doc(db, C.ORDERS, id), { paymentStatus, updatedAt: serverTimestamp() });
}

export async function addOrderFeedback(orderId: string, fb: { rating: number; comment: string }): Promise<void> {
  const feedback = { ...fb, submittedAt: serverTimestamp() };
  await updateDoc(doc(db, C.ORDERS, orderId), { feedback, updatedAt: serverTimestamp() });
  await addDoc(collection(db, C.FEEDBACK), { orderId, ...feedback });
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function upsertUser(user: DbUser): Promise<void> {
  const { id, ...rest } = user;
  await setDoc(doc(db, C.USERS, id), { ...rest, updatedAt: serverTimestamp() }, { merge: true });
}

export async function getUser(id: string): Promise<DbUser | null> {
  const snap = await getDoc(doc(db, C.USERS, id));
  return snap.exists() ? { id: snap.id, ...snap.data() } as DbUser : null;
}

// ─── Seed (20 products) ───────────────────────────────────────────────────────

const SEEDS: Omit<DbProduct, 'id' | 'createdAt' | 'updatedAt'>[] = [
  // Stationery
  { name: 'Engineering Notebook (A4)',       price: 6500,  category: 'Stationery',              inStock: true,  image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400&h=400&fit=crop', description: 'Grid-ruled hardcover notebook for engineering students' },
  { name: 'Ballpoint Pens — Pack of 10',     price: 2500,  category: 'Stationery',              inStock: true,  image: 'https://images.unsplash.com/photo-1585336261022-680e295ce3fe?w=400&h=400&fit=crop', description: 'Smooth-writing black and blue ballpoint pens' },
  { name: 'Highlighter Set — 6 Colours',     price: 3000,  category: 'Stationery',              inStock: true,  image: 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=400&h=400&fit=crop', description: 'Fluorescent highlighters for notes and textbooks' },
  { name: 'A4 Printing Paper (500 sheets)',  price: 5500,  category: 'Stationery',              inStock: true,  image: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=400&h=400&fit=crop', description: 'Standard 80gsm A4 paper ream' },
  { name: 'Geometry Set',                   price: 4000,  category: 'Stationery',              inStock: true,  image: 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=400&h=400&fit=crop', description: 'Compass, ruler, protractor and set squares' },
  // Electronics
  { name: 'Scientific Calculator',           price: 45000, category: 'Electronics',             inStock: true,  image: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400&h=400&fit=crop', description: 'Advanced calculator for maths and engineering' },
  { name: 'USB Flash Drive 32GB',            price: 12500, category: 'Electronics',             inStock: true,  image: 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=400&h=400&fit=crop', description: 'USB 3.0 high-speed portable storage' },
  { name: 'USB-C Charging Cable (1m)',       price: 3500,  category: 'Electronics',             inStock: true,  image: 'https://images.unsplash.com/photo-1625772452859-1c03d884dcd7?w=400&h=400&fit=crop', description: 'Fast-charge braided USB-C cable' },
  { name: 'Wired Earphones',                 price: 8000,  category: 'Electronics',             inStock: true,  image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400&h=400&fit=crop', description: 'Stereo sound in-ear headphones with mic' },
  // Books
  { name: 'Student Handbook & Planner',      price: 3500,  category: 'Books & Learning',        inStock: true,  image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=400&fit=crop', description: 'Academic planner with timetable and notes sections' },
  { name: 'Basic Mathematics Textbook',      price: 9500,  category: 'Books & Learning',        inStock: true,  image: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400&h=400&fit=crop', description: 'Covers algebra, calculus and statistics' },
  // Safety
  { name: 'Lab Safety Goggles',              price: 8500,  category: 'Safety Equipment',        inStock: true,  image: 'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=400&h=400&fit=crop', description: 'Anti-splash polycarbonate safety goggles' },
  { name: 'Nitrile Lab Gloves (Box of 50)',   price: 6000,  category: 'Safety Equipment',        inStock: true,  image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=400&fit=crop', description: 'Powder-free nitrile examination gloves' },
  { name: 'Lab Coat (White)',                price: 18000, category: 'Safety Equipment',        inStock: true,  image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400&h=400&fit=crop', description: 'Cotton-polyester blend standard lab coat' },
  // Tools
  { name: 'Technical Drawing Kit',           price: 25000, category: 'Tools',                   inStock: true,  image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop', description: 'Complete set of drawing instruments in a case' },
  // Food & Snacks
  { name: 'Energy Drink (Can)',              price: 900,   category: 'Food & Snacks',           inStock: true,  image: 'https://images.unsplash.com/photo-1622543925917-763c34d1a86e?w=400&h=400&fit=crop', description: 'Refreshing boost for late study sessions' },
  { name: 'Instant Noodles — Pack of 5',     price: 2500,  category: 'Food & Snacks',           inStock: true,  image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=400&fit=crop', description: 'Quick-cook noodles in assorted flavours' },
  { name: 'Granola Bars — Box of 6',         price: 4500,  category: 'Food & Snacks',           inStock: true,  image: 'https://images.unsplash.com/photo-1571748982800-fa51082c2224?w=400&h=400&fit=crop', description: 'Oat and honey bars for on-the-go energy' },
  // Personal Care
  { name: 'Hand Sanitiser 500ml',            price: 2000,  category: 'Personal Care',           inStock: true,  image: 'https://images.unsplash.com/photo-1584744982491-665216d95f8b?w=400&h=400&fit=crop', description: '70% alcohol antibacterial hand sanitiser' },
  // Accessories
  { name: 'Campus ID Lanyard',               price: 1500,  category: 'Campus Accessories',      inStock: true,  image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop', description: 'Durable woven lanyard with safety clip' },
];

export async function seedProductsIfEmpty(): Promise<void> {
  const snap = await getDocs(collection(db, C.PRODUCTS));
  if (!snap.empty) return;

  const batch = writeBatch(db);
  for (const product of SEEDS) {
    const ref = doc(collection(db, C.PRODUCTS));
    batch.set(ref, { ...product, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  }
  await batch.commit();
  console.log(`[Shoroye] Seeded ${SEEDS.length} products.`);
}
