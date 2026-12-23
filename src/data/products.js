// Base prices in INR (Indian Rupees) for India-first accuracy,
// with seamless multi-currency conversion for global patrons.
export const CURRENCIES = {
  INR: { symbol: '₹', rate: 1, code: 'INR', label: 'India (INR ₹)' },
  USD: { symbol: '$', rate: 1 / 84.5, code: 'USD', label: 'Global (USD $)' },
  GBP: { symbol: '£', rate: 0.79 / 84.5, code: 'GBP', label: 'UK (GBP £)' },
  EUR: { symbol: '€', rate: 0.92 / 84.5, code: 'EUR', label: 'Europe (EUR €)' },
  AED: { symbol: 'AED ', rate: 3.67 / 84.5, code: 'AED', label: 'UAE (AED)' },
};

export function formatPrice(inrAmount, currencyCode = 'INR') {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.INR;
  const converted = inrAmount * cur.rate;
  if (currencyCode === 'INR') {
    return `${cur.symbol}${Math.round(converted).toLocaleString('en-IN')}`;
  }
  return `${cur.symbol}${Math.round(converted).toLocaleString('en-US')}`;
}

export const FREE_SHIPPING_INR = 2999;
export const GIFT_THRESHOLD_INR = 9999;

export const CATEGORIES = [
  'All',
  'Outerwear',
  'Hoodies & Tees',
  'Knitwear',
  'Trousers',
  'Accessories',
];

export const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL'];

export const INITIAL_PRODUCTS = [
  {
    id: 'devo-009',
    sku: 'DV-AT-001',
    name: 'Tobacco Suede Atelier Blouson',
    category: 'Outerwear',
    price: 22999,
    compareAt: 26500,
    badge: 'Atelier Reserve',
    badgeTone: 'accent',
    rating: 5.0,
    reviews: 34,
    stock: 6,
    vibe: ['Evening Minimal', 'Travel Utility'],
    silhouette: 'Tailored Relaxed',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Espresso Tobacco', hex: '#4B3222' },
      { name: 'Midnight Noir', hex: '#18181A' },
    ],
    image: './images/suede-jacket.jpg',
    fabric: 'Full-Grain Drum-Dyed Calf Suede • Silk-Cupro Lining',
    fit: 'Cropped waist with structured shoulder and concealed horn placket.',
    description:
      'Cut from velvet-nap suede with hand-finished edges, concealed horn buttons, and silk-cupro lining engineered for effortless evening layering.',
  },
  {
    id: 'devo-001',
    sku: 'DV-OW-041',
    name: 'Monolith Double-Breasted Wool Coat',
    category: 'Outerwear',
    price: 14999,
    compareAt: 17999,
    badge: 'Signature',
    badgeTone: 'dark',
    rating: 4.9,
    reviews: 86,
    stock: 9,
    vibe: ['Evening Minimal', 'Monsoon & Layering'],
    silhouette: 'Tailored Relaxed',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Obsidian Charcoal', hex: '#232327' },
      { name: 'Warm Camel', hex: '#9E7B56' },
    ],
    image: './images/overcoat.jpg',
    fabric: '620gsm Brushed Virgin Wool & Cashmere • Cupro Lining',
    fit: 'Architectural shoulder with fluid drape — tailored over knitwear.',
    description:
      'Individually numbered atelier coat with carved horn buttons, storm-tab collar, and deep welt pockets for crisp evenings in New Delhi or London.',
  },
  {
    id: 'devo-002',
    sku: 'DV-HD-018',
    name: 'Enzyme-Washed 520gsm Boxy Hoodie',
    category: 'Hoodies & Tees',
    price: 4999,
    compareAt: 5999,
    badge: 'Archive Favorite',
    badgeTone: 'accent',
    rating: 4.9,
    reviews: 248,
    stock: 26,
    vibe: ['Street Everyday', 'Travel Utility'],
    silhouette: 'Boxy Oversized',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Sun-Faded Slate', hex: '#34363A' },
      { name: 'Bone Chalk', hex: '#DDD8CE' },
      { name: 'Burnished Clay', hex: '#8F6B4E' },
    ],
    image: './images/hoodie.jpg',
    fabric: '520gsm Combed Indian Organic Loopback French Terry',
    fit: 'Dropped shoulder, boxy cropped hem, structured double-lined hood.',
    description:
      'Milled in Tiruppur from dense long-staple organic cotton and enzyme-washed for a velvety matte patina.',
  },
  {
    id: 'devo-004',
    sku: 'DV-TR-009',
    name: 'Atelier Double-Pleated Wide Trousers',
    category: 'Trousers',
    price: 6499,
    compareAt: null,
    badge: 'New Season',
    badgeTone: 'dark',
    rating: 4.8,
    reviews: 112,
    stock: 18,
    vibe: ['Evening Minimal', 'Street Everyday'],
    silhouette: 'Tailored Relaxed',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Espresso Bark', hex: '#3E2F29' },
      { name: 'Slate Ash', hex: '#4B4E54' },
    ],
    image: './images/trousers.jpg',
    fabric: '310gsm Breathable Merino Tropical Gabardine',
    fit: 'High-rise wide leg with deep front pleats and fluid break.',
    description:
      'Tailored for warm Indian afternoons and sharp evening proportions, featuring an internal drawcord waist and crisp permanent crease.',
  },
  {
    id: 'devo-005',
    sku: 'DV-KN-024',
    name: 'Ribbed Merino Johnny-Collar Knit',
    category: 'Knitwear',
    price: 5799,
    compareAt: 6999,
    badge: 'Small Batch',
    badgeTone: 'accent',
    rating: 4.9,
    reviews: 73,
    stock: 11,
    vibe: ['Evening Minimal', 'Street Everyday'],
    silhouette: 'Tailored Relaxed',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Natural Oat', hex: '#DDD5C4' },
      { name: 'Charcoal Ink', hex: '#1F2024' },
    ],
    image: './images/knit-polo.jpg',
    fabric: '100% Extra-Fine 5-Gauge Combed Merino & Silk Blend',
    fit: 'Relaxed torso with structured open Johnny collar.',
    description:
      'Fisherman-rib knitwear with linked shoulder seams that transitions seamlessly from studio afternoons to formal evenings.',
  },
  {
    id: 'devo-003',
    sku: 'DV-OW-052',
    name: 'Monsoon 3L Technical Field Shell',
    category: 'Outerwear',
    price: 11499,
    compareAt: 13499,
    badge: 'All-Weather',
    badgeTone: 'dark',
    rating: 4.8,
    reviews: 54,
    stock: 7,
    vibe: ['Monsoon & Layering', 'Travel Utility'],
    silhouette: 'Boxy Oversized',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Matte Moss Charcoal', hex: '#3F443A' },
      { name: 'Stealth Black', hex: '#141416' },
    ],
    image: './images/shell-jacket.jpg',
    fabric: '3-Layer Seam-Sealed Ripstop Membrane (20,000mm)',
    fit: 'Articulated sleeves, underarm ventilation, concealed hem cinch.',
    description:
      'Built for Mumbai monsoons and transcontinental travel with magnetic storm placket and AquaGuard hardware.',
  },
  {
    id: 'devo-006',
    sku: 'DV-OW-033',
    name: '14oz Raw Selvedge Cropped Trucker',
    category: 'Outerwear',
    price: 9499,
    compareAt: null,
    badge: 'Numbered Run',
    badgeTone: 'dark',
    rating: 4.8,
    reviews: 67,
    stock: 8,
    vibe: ['Street Everyday', 'Monsoon & Layering'],
    silhouette: 'Boxy Oversized',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Raw Indigo', hex: '#1E2A44' },
      { name: 'Washed Graphite', hex: '#393B40' },
    ],
    image: './images/denim-jacket.jpg',
    fabric: '14oz Rope-Dyed Red-Line Selvedge Denim',
    fit: 'Cropped waist, generous chest and sculpted sleeve volume.',
    description:
      'Shuttle-loomed selvedge denim finished with oxidized copper shanks and contrast tobacco stitching.',
  },
  {
    id: 'devo-007',
    sku: 'DV-AC-004',
    name: 'Sculpted Full-Grain Leather Carry',
    category: 'Accessories',
    price: 8999,
    compareAt: 10999,
    badge: 'Atelier Carry',
    badgeTone: 'dark',
    rating: 5.0,
    reviews: 41,
    stock: 13,
    vibe: ['Travel Utility', 'Evening Minimal'],
    silhouette: 'Tailored Relaxed',
    sizes: ['M'],
    colors: [
      { name: 'Matte Pitch Black', hex: '#121214' },
      { name: 'Dark Saddle', hex: '#543525' },
    ],
    image: './images/leather-bag.jpg',
    fabric: 'Vegetable-Tanned Pebbled Calfskin • Brushed Steel',
    fit: 'Adjustable wide strap • Fits 14" laptop and travel documents.',
    description:
      'Minimalist architectural messenger crafted with a concealed magnetic gusset and suede-lined interior.',
  },
  {
    id: 'devo-008',
    sku: 'DV-HD-007',
    name: '320gsm Mock-Neck Heavyweight Tee',
    category: 'Hoodies & Tees',
    price: 2499,
    compareAt: 2999,
    badge: 'Core Essential',
    badgeTone: 'dark',
    rating: 4.9,
    reviews: 342,
    stock: 44,
    vibe: ['Street Everyday', 'Travel Utility'],
    silhouette: 'Boxy Oversized',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Alabaster Ivory', hex: '#EAE6DD' },
      { name: 'Washed Onyx', hex: '#1E1E20' },
      { name: 'Sage Mist', hex: '#7F8B7C' },
    ],
    image: './images/heavy-tee.jpg',
    fabric: '320gsm Combed Ring-Spun Indian Cotton Jersey',
    fit: 'Relaxed boxy drape with elevated 3cm ribbed mock collar.',
    description:
      'Engineered to stay breathable in Indian summers while holding architectural shoulder structure.',
  },
];

export const INITIAL_ORDERS = [
  {
    id: 'DV-9042',
    customer: 'Kabir Sharma',
    email: 'kabir.sharma@example.in',
    city: 'Mumbai, MH',
    paymentMethod: 'UPI (GPay • @okicici)',
    items: [
      { name: 'Tobacco Suede Atelier Blouson', size: 'L', qty: 1, price: 22999 },
      { name: '320gsm Mock-Neck Heavyweight Tee', size: 'L', qty: 2, price: 2499 },
    ],
    total: 27997,
    status: 'Shipped',
    date: '2026-12-22',
  },
  {
    id: 'DV-9047',
    customer: 'Ananya Iyer',
    email: 'ananya.iyer@example.in',
    city: 'Bengaluru, KA',
    paymentMethod: 'RuPay Card • No-Cost EMI',
    items: [
      { name: 'Ribbed Merino Johnny-Collar Knit', size: 'M', qty: 1, price: 5799 },
      { name: 'Atelier Double-Pleated Wide Trousers', size: 'M', qty: 1, price: 6499 },
    ],
    total: 12298,
    status: 'Processing',
    date: '2026-12-23',
  },
  {
    id: 'DV-9049',
    customer: 'Marcus Sterling',
    email: 'marcus.s@example.co.uk',
    city: 'London, UK',
    paymentMethod: 'Apple Pay / Visa Global',
    items: [
      { name: 'Monolith Double-Breasted Wool Coat', size: 'L', qty: 1, price: 14999 },
    ],
    total: 14999,
    status: 'Packed',
    date: '2026-12-23',
  },
];

export const LOOKBOOK_HOTSPOTS = [
  { id: 'devo-001', num: '01', x: '42%', y: '56%', label: 'Long Coat' },
  { id: 'devo-005', num: '02', x: '52%', y: '38%', label: 'Inner Knit' },
  { id: 'devo-007', num: '03', x: '58%', y: '46%', label: 'Leather Trim' },
  { id: 'devo-004', num: '04', x: '50%', y: '68%', label: 'Tailored Drape' },
];

export const COMMUNITY_REVIEWS = [
  {
    id: 'rev-1',
    name: 'Rohan Malhotra',
    location: 'New Delhi, IN',
    verifiedItem: 'Tobacco Suede Atelier Blouson',
    rating: 5,
    fitNote: 'Tailored Fit',
    quote:
      'The suede nap and horn buttons feel genuinely bespoke. Checked out via UPI with instant privilege and received next-day courier delivery in South Delhi.',
  },
  {
    id: 'rev-2',
    name: 'Meera Nair',
    location: 'Mumbai, IN',
    verifiedItem: 'Atelier Double-Pleated Wide Trousers',
    rating: 5,
    fitNote: 'Effortless Drape',
    quote:
      'Light enough for Mumbai humidity while keeping sharp architectural pleats. Used 3-month No-Cost EMI seamlessly at checkout.',
  },
  {
    id: 'rev-3',
    name: 'Daniel Brooks',
    location: 'London, UK',
    verifiedItem: 'Monolith Double-Breasted Wool Coat',
    rating: 5,
    fitNote: 'Structured Shoulder',
    quote:
      'Ordered from London in GBP—DHL Express arrived in four days. The cupro lining and wool weight rival heritage European houses.',
  },
];
