/**
 * Marketing for a Minimart Store — Seed script
 * Runs with the Firebase Admin SDK (bypasses Firestore security rules)
 *
 * Usage:  node scripts/seed.mjs
 */

import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dir = dirname(fileURLToPath(import.meta.url));
const sa    = JSON.parse(readFileSync(join(__dir, '../shoroye-53ae0-firebase-adminsdk-fbsvc-f91002efde.json'), 'utf8'));

initializeApp({ credential: cert(sa) });
const db = getFirestore();

const PRODUCTS = [
  // ── Stationery ──
  { name: 'Engineering Notebook A4',      price: 6500,  category: 'Stationery',           inStock: true,  image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=600&h=600&fit=crop', description: 'Hardcover grid-ruled notebook for engineering students' },
  { name: 'Ballpoint Pens — Pack of 10',  price: 2500,  category: 'Stationery',           inStock: true,  image: 'https://images.unsplash.com/photo-1585336261022-680e295ce3fe?w=600&h=600&fit=crop', description: 'Smooth blue and black ballpoint pens' },
  { name: 'Highlighter Set — 6 Colours',  price: 3000,  category: 'Stationery',           inStock: true,  image: 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=600&h=600&fit=crop', description: 'Fluorescent highlighters for notes and textbooks' },
  { name: 'A4 Paper Ream — 500 Sheets',   price: 5500,  category: 'Stationery',           inStock: true,  image: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=600&h=600&fit=crop', description: 'Standard 80gsm white printing paper' },
  { name: 'Geometry Set',                 price: 4000,  category: 'Stationery',           inStock: true,  image: 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=600&h=600&fit=crop', description: 'Compass, ruler, protractor and set squares in a case' },
  { name: 'Correction Pen',               price: 800,   category: 'Stationery',           inStock: true,  image: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=600&h=600&fit=crop', description: 'Quick-dry correction fluid pen' },

  // ── Electronics ──
  { name: 'Scientific Calculator',        price: 45000, category: 'Electronics',          inStock: true,  image: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&h=600&fit=crop', description: 'Advanced calculator for maths, physics and engineering' },
  { name: 'USB Flash Drive 32GB',         price: 12500, category: 'Electronics',          inStock: true,  image: 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=600&h=600&fit=crop', description: 'USB 3.0 high-speed portable storage drive' },
  { name: 'USB-C Charging Cable 1m',      price: 3500,  category: 'Electronics',          inStock: true,  image: 'https://images.unsplash.com/photo-1625772452859-1c03d884dcd7?w=600&h=600&fit=crop', description: 'Braided fast-charge USB-C cable' },
  { name: 'Wired Earphones with Mic',     price: 8000,  category: 'Electronics',          inStock: true,  image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&h=600&fit=crop', description: 'Stereo in-ear headphones with inline microphone' },

  // ── Books ──
  { name: 'Student Academic Planner',     price: 3500,  category: 'Books & Learning',     inStock: true,  image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&h=600&fit=crop', description: 'Weekly planner with timetable and goals sections' },
  { name: 'Basic Mathematics Textbook',   price: 9500,  category: 'Books & Learning',     inStock: true,  image: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&h=600&fit=crop', description: 'Covers algebra, calculus and statistics' },

  // ── Safety ──
  { name: 'Lab Safety Goggles',           price: 8500,  category: 'Safety Equipment',     inStock: true,  image: 'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=600&h=600&fit=crop', description: 'Anti-splash polycarbonate wrap-around safety goggles' },
  { name: 'Nitrile Gloves — Box of 50',   price: 6000,  category: 'Safety Equipment',     inStock: true,  image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&h=600&fit=crop', description: 'Powder-free nitrile examination gloves, size M' },
  { name: 'White Lab Coat',               price: 18000, category: 'Safety Equipment',     inStock: true,  image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600&h=600&fit=crop', description: 'Standard cotton-poly blend lab coat' },

  // ── Tools ──
  { name: 'Technical Drawing Kit',        price: 25000, category: 'Tools',                inStock: true,  image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=600&fit=crop', description: 'Full set of drawing instruments in a zip case' },

  // ── Food ──
  { name: 'Energy Drink Can',             price: 900,   category: 'Food & Snacks',        inStock: true,  image: 'https://images.unsplash.com/photo-1622543925917-763c34d1a86e?w=600&h=600&fit=crop', description: 'Refreshing boost for late study sessions' },
  { name: 'Instant Noodles — Pack of 5',  price: 2500,  category: 'Food & Snacks',        inStock: true,  image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&h=600&fit=crop', description: 'Quick-cook noodles in assorted flavours' },

  // ── Personal Care ──
  { name: 'Hand Sanitiser 500ml',         price: 2000,  category: 'Personal Care',        inStock: true,  image: 'https://images.unsplash.com/photo-1584744982491-665216d95f8b?w=600&h=600&fit=crop', description: '70% alcohol antibacterial hand sanitiser' },

  // ── Accessories ──
  { name: 'Campus ID Lanyard',            price: 1500,  category: 'Campus Accessories',   inStock: true,  image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=600&fit=crop', description: 'Durable woven lanyard with safety breakaway clip' },
];

async function seed() {
  const col  = db.collection('products');
  const snap = await col.get();

  if (!snap.empty) {
    console.log(`Products collection already has ${snap.size} docs. Skipping seed.`);
    console.log('To reseed, delete the products collection in Firebase Console first.');
    process.exit(0);
  }

  const batch = db.batch();
  const now   = Timestamp.now();

  for (const p of PRODUCTS) {
    const ref = col.doc();
    batch.set(ref, { ...p, createdAt: now, updatedAt: now });
  }

  await batch.commit();
  console.log(`✓ Seeded ${PRODUCTS.length} products into shoroye-53ae0/products`);
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
