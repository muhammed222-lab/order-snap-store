/**
 * Marketing for a Minimart Store — REST seed script (no firebase-admin needed)
 * Uses Google OAuth2 + Firestore REST API directly with the service account.
 *
 * Usage:  node scripts/seed-rest.mjs
 */

import { createSign } from 'crypto';
import { request as httpsRequest } from 'https';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dir = dirname(fileURLToPath(import.meta.url));
const sa    = JSON.parse(readFileSync(join(__dir, '../shoroye-53ae0-firebase-adminsdk-fbsvc-f91002efde.json'), 'utf8'));
const PROJECT = sa.project_id; // shoroye-53ae0

const PRODUCTS = [
  { name: 'Engineering Notebook A4',      price: 6500,  category: 'Stationery',         inStock: true,  image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=600&h=600&fit=crop', description: 'Hardcover grid-ruled notebook for engineering students' },
  { name: 'Ballpoint Pens — Pack of 10',  price: 2500,  category: 'Stationery',         inStock: true,  image: 'https://images.unsplash.com/photo-1585336261022-680e295ce3fe?w=600&h=600&fit=crop', description: 'Smooth blue and black ballpoint pens' },
  { name: 'Highlighter Set — 6 Colours',  price: 3000,  category: 'Stationery',         inStock: true,  image: 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=600&h=600&fit=crop', description: 'Fluorescent highlighters for notes and textbooks' },
  { name: 'A4 Paper Ream — 500 Sheets',   price: 5500,  category: 'Stationery',         inStock: true,  image: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=600&h=600&fit=crop', description: 'Standard 80gsm white printing paper' },
  { name: 'Geometry Set',                 price: 4000,  category: 'Stationery',         inStock: true,  image: 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=600&h=600&fit=crop', description: 'Compass, ruler, protractor and set squares' },
  { name: 'Correction Pen',               price: 800,   category: 'Stationery',         inStock: true,  image: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=600&h=600&fit=crop', description: 'Quick-dry correction fluid pen' },
  { name: 'Scientific Calculator',        price: 45000, category: 'Electronics',        inStock: true,  image: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&h=600&fit=crop', description: 'Advanced calculator for maths, physics and engineering' },
  { name: 'USB Flash Drive 32GB',         price: 12500, category: 'Electronics',        inStock: true,  image: 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=600&h=600&fit=crop', description: 'USB 3.0 high-speed portable storage drive' },
  { name: 'USB-C Charging Cable 1m',      price: 3500,  category: 'Electronics',        inStock: true,  image: 'https://images.unsplash.com/photo-1625772452859-1c03d884dcd7?w=600&h=600&fit=crop', description: 'Braided fast-charge USB-C cable' },
  { name: 'Wired Earphones with Mic',     price: 8000,  category: 'Electronics',        inStock: true,  image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&h=600&fit=crop', description: 'Stereo in-ear headphones with inline microphone' },
  { name: 'Student Academic Planner',     price: 3500,  category: 'Books & Learning',   inStock: true,  image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&h=600&fit=crop', description: 'Weekly planner with timetable and goals sections' },
  { name: 'Basic Mathematics Textbook',   price: 9500,  category: 'Books & Learning',   inStock: true,  image: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&h=600&fit=crop', description: 'Covers algebra, calculus and statistics' },
  { name: 'Lab Safety Goggles',           price: 8500,  category: 'Safety Equipment',   inStock: true,  image: 'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=600&h=600&fit=crop', description: 'Anti-splash polycarbonate wrap-around goggles' },
  { name: 'Nitrile Gloves — Box of 50',   price: 6000,  category: 'Safety Equipment',   inStock: true,  image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&h=600&fit=crop', description: 'Powder-free nitrile examination gloves' },
  { name: 'White Lab Coat',               price: 18000, category: 'Safety Equipment',   inStock: true,  image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600&h=600&fit=crop', description: 'Standard cotton-poly blend lab coat' },
  { name: 'Technical Drawing Kit',        price: 25000, category: 'Tools',              inStock: true,  image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=600&fit=crop', description: 'Full set of drawing instruments in a zip case' },
  { name: 'Energy Drink Can',             price: 900,   category: 'Food & Snacks',      inStock: true,  image: 'https://images.unsplash.com/photo-1622543925917-763c34d1a86e?w=600&h=600&fit=crop', description: 'Refreshing boost for late study sessions' },
  { name: 'Instant Noodles — Pack of 5',  price: 2500,  category: 'Food & Snacks',      inStock: true,  image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&h=600&fit=crop', description: 'Quick-cook noodles in assorted flavours' },
  { name: 'Hand Sanitiser 500ml',         price: 2000,  category: 'Personal Care',      inStock: true,  image: 'https://images.unsplash.com/photo-1584744982491-665216d95f8b?w=600&h=600&fit=crop', description: '70% alcohol antibacterial hand sanitiser' },
  { name: 'Campus ID Lanyard',            price: 1500,  category: 'Campus Accessories', inStock: true,  image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=600&fit=crop', description: 'Durable woven lanyard with safety breakaway clip' },
];

// ── Build JWT & get access token ───────────────────────────────────────────────
function makeJwt() {
  const now = Math.floor(Date.now() / 1000);
  const header  = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/datastore',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })).toString('base64url');
  const sign = createSign('RSA-SHA256');
  sign.update(`${header}.${payload}`);
  return `${header}.${payload}.${sign.sign(sa.private_key, 'base64url')}`;
}

function post(hostname, path, data, token) {
  return new Promise((resolve, reject) => {
    // If data is a plain string it's a form-encoded body, otherwise JSON
    const isForm = typeof data === 'string';
    const body   = isForm ? data : JSON.stringify(data);
    const req    = httpsRequest({
      hostname, path, method: 'POST',
      headers: {
        'Content-Type': isForm ? 'application/x-www-form-urlencoded' : 'application/json',
        'Content-Length': Buffer.byteLength(body),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        try { resolve(JSON.parse(d)); }
        catch { resolve(d); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function get(hostname, path, token) {
  return new Promise((resolve, reject) => {
    const req = httpsRequest({
      hostname, path, method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => { try { resolve(JSON.parse(d)); } catch { resolve(d); } });
    });
    req.on('error', reject);
    req.end();
  });
}

// Convert JS object to Firestore REST value format
function toFirestoreValue(val) {
  if (typeof val === 'string')  return { stringValue: val };
  if (typeof val === 'number')  return { integerValue: String(val) };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (val === null)             return { nullValue: null };
  throw new Error(`Unsupported type: ${typeof val}`);
}

function toFirestoreFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    fields[k] = toFirestoreValue(v);
  }
  return fields;
}

async function seed() {
  console.log('Getting access token...');
  const jwt       = makeJwt();
  const tokenResp = await post('oauth2.googleapis.com', '/token',
    `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${jwt}`
  );

  if (!tokenResp.access_token) {
    console.error('Failed to get token:', JSON.stringify(tokenResp));
    process.exit(1);
  }

  const token = tokenResp.access_token;
  console.log('Access token obtained.');

  // Check if products collection already has docs
  const existing = await get(
    'firestore.googleapis.com',
    `/v1/projects/${PROJECT}/databases/(default)/documents/products?pageSize=1`,
    token
  );
  if (existing.documents && existing.documents.length > 0) {
    console.log('Products already seeded. Delete the collection first to reseed.');
    process.exit(0);
  }

  console.log(`Seeding ${PRODUCTS.length} products...`);
  let count = 0;
  for (const p of PRODUCTS) {
    const body = { fields: toFirestoreFields(p) };
    const resp = await post(
      'firestore.googleapis.com',
      `/v1/projects/${PROJECT}/databases/(default)/documents/products`,
      body,
      token
    );
    if (resp.name) {
      count++;
      process.stdout.write(`  [${count}/${PRODUCTS.length}] ${p.name}\n`);
    } else {
      console.error('  Failed:', JSON.stringify(resp));
    }
  }

  console.log(`\nDone. ${count} products seeded into ${PROJECT}/products`);
  process.exit(0);
}

seed().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
