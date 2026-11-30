import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { slugify } from './format';
import { hashPassword } from './password';
import type {
  CartItem,
  Category,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ShippingAddress,
  StockLog,
  StoreDatabase,
  User,
} from './types';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'store.json');

let writeQueue: Promise<void> = Promise.resolve();

function createSeedDatabase(): StoreDatabase {
  const now = Date.now();
  const daysAgo = (d: number) => new Date(now - d * 86400_000).toISOString();

  const users: User[] = [
    {
      id: 'usr_admin_1',
      name: 'Nexora Admin',
      email: 'admin@nexora.com',
      passwordHash: hashPassword('admin123'),
      role: 'admin',
      createdAt: daysAgo(30),
    },
    {
      id: 'usr_customer_1',
      name: 'Aarav Sharma',
      email: 'user@nexora.com',
      passwordHash: hashPassword('user123'),
      role: 'customer',
      createdAt: daysAgo(14),
    },
  ];

  const categories: Category[] = [
    {
      id: 'cat_1',
      name: 'Electronics',
      slug: 'electronics',
      description: 'Wireless audio, smart wearables, and desk tech.',
      accent: 'from-indigo-600 to-cyan-500',
    },
    {
      id: 'cat_2',
      name: 'Fashion',
      slug: 'fashion',
      description: 'Streetwear essentials, outerwear, and everyday footwear.',
      accent: 'from-orange-500 to-rose-500',
    },
    {
      id: 'cat_3',
      name: 'Home & Living',
      slug: 'home-living',
      description: 'Ambient lighting and minimalist workspace upgrades.',
      accent: 'from-amber-500 to-yellow-500',
    },
    {
      id: 'cat_4',
      name: 'Accessories',
      slug: 'accessories',
      description: 'Commuter backpacks, polarized eyewear, and carry gear.',
      accent: 'from-emerald-600 to-teal-500',
    },
    {
      id: 'cat_5',
      name: 'Fitness & Gear',
      slug: 'fitness',
      description: 'Training mats, insulated hydration, and recovery tools.',
      accent: 'from-green-600 to-blue-500',
    },
  ];

  const products: Product[] = [
    {
      id: 'prod_1',
      name: 'Nexora Studio ANC Headphones',
      slug: 'nexora-studio-anc-headphones',
      description:
        '40mm custom acoustic drivers with hybrid active noise cancellation, 45-hour battery life, and ultra-soft memory foam ear cushions.',
      price: 4999,
      originalPrice: 6999,
      categorySlug: 'electronics',
      categoryName: 'Electronics',
      stock: 18,
      soldCount: 24,
      rating: 4.8,
      image: '/products/headphones.svg',
      featured: true,
      badge: 'Best Seller',
      createdAt: daysAgo(25),
    },
    {
      id: 'prod_2',
      name: 'Pulse Pro AMOLED Smartwatch',
      slug: 'pulse-pro-amoled-smartwatch',
      description:
        'Always-on AMOLED display, heart-rate and SpO2 tracking, 100+ workout modes, and 10-day battery endurance with IP68 water resistance.',
      price: 3499,
      originalPrice: 4499,
      categorySlug: 'electronics',
      categoryName: 'Electronics',
      stock: 14,
      soldCount: 19,
      rating: 4.7,
      image: '/products/smartwatch.svg',
      featured: true,
      badge: 'Trending',
      createdAt: daysAgo(22),
    },
    {
      id: 'prod_3',
      name: 'Tactile Mech 75% Keyboard',
      slug: 'tactile-mech-75-keyboard',
      description:
        'Hot-swappable mechanical switches, gasket-mounted aluminum frame, tri-mode wireless connectivity, and PBT double-shot keycaps.',
      price: 5499,
      originalPrice: 6499,
      categorySlug: 'electronics',
      categoryName: 'Electronics',
      stock: 9,
      soldCount: 12,
      rating: 4.9,
      image: '/products/keyboard.svg',
      featured: true,
      badge: 'Limited Stock',
      createdAt: daysAgo(18),
    },
    {
      id: 'prod_4',
      name: 'Urban Drift Bomber Jacket',
      slug: 'urban-drift-bomber-jacket',
      description:
        'Water-repellent matte shell with breathable quilted lining, ribbed cuffs, and utility sleeve pocket for all-season layering.',
      price: 2799,
      originalPrice: 3599,
      categorySlug: 'fashion',
      categoryName: 'Fashion',
      stock: 22,
      soldCount: 15,
      rating: 4.6,
      image: '/products/jacket.svg',
      featured: true,
      badge: 'New Drop',
      createdAt: daysAgo(16),
    },
    {
      id: 'prod_5',
      name: 'AeroStride Knit Sneakers',
      slug: 'aerostride-knit-sneakers',
      description:
        'Engineered 3D-knit upper with dual-density EVA midsole for cloud-like daily comfort and responsive grip.',
      price: 3199,
      originalPrice: 3999,
      categorySlug: 'fashion',
      categoryName: 'Fashion',
      stock: 11,
      soldCount: 21,
      rating: 4.7,
      image: '/products/sneakers.svg',
      featured: false,
      createdAt: daysAgo(14),
    },
    {
      id: 'prod_6',
      name: 'Halo Warm Desk Lamp',
      slug: 'halo-warm-desk-lamp',
      description:
        'Stepless dimming from 2700K warm ambient glow to 5500K crisp studio daylight with weighted anodized steel base.',
      price: 1899,
      originalPrice: 2499,
      categorySlug: 'home-living',
      categoryName: 'Home & Living',
      stock: 25,
      soldCount: 10,
      rating: 4.5,
      image: '/products/lamp.svg',
      featured: false,
      createdAt: daysAgo(12),
    },
    {
      id: 'prod_7',
      name: 'Nomad 24L Tech Backpack',
      slug: 'nomad-24l-tech-backpack',
      description:
        'Weatherproof ballistic nylon pack with padded 16-inch laptop sleeve, hidden passport pocket, and luggage pass-through.',
      price: 2299,
      originalPrice: 2999,
      categorySlug: 'accessories',
      categoryName: 'Accessories',
      stock: 16,
      soldCount: 17,
      rating: 4.8,
      image: '/products/backpack.svg',
      featured: true,
      badge: 'Top Rated',
      createdAt: daysAgo(10),
    },
    {
      id: 'prod_8',
      name: 'Prism Polarized Sunglasses',
      slug: 'prism-polarized-sunglasses',
      description:
        'Lightweight acetate frames with UV400 polarized lenses and anti-reflective coating for crystal-clear outdoor vision.',
      price: 1299,
      originalPrice: 1799,
      categorySlug: 'accessories',
      categoryName: 'Accessories',
      stock: 30,
      soldCount: 14,
      rating: 4.4,
      image: '/products/sunglasses.svg',
      featured: false,
      createdAt: daysAgo(9),
    },
    {
      id: 'prod_9',
      name: 'CoreGrip 6mm TPE Yoga Mat',
      slug: 'coregrip-6mm-tpe-yoga-mat',
      description:
        'Dual-textured non-slip eco-TPE cushioning with alignment lines and carry strap for studio and home workouts.',
      price: 1499,
      originalPrice: 1999,
      categorySlug: 'fitness',
      categoryName: 'Fitness & Gear',
      stock: 20,
      soldCount: 11,
      rating: 4.6,
      image: '/products/yogamat.svg',
      featured: false,
      createdAt: daysAgo(7),
    },
    {
      id: 'prod_10',
      name: 'ThermoSteel 1L Flask',
      slug: 'thermosteel-1l-flask',
      description:
        'Double-wall vacuum-insulated 18/8 stainless steel bottle keeping drinks icy for 24 hours or piping hot for 12 hours.',
      price: 899,
      originalPrice: 1199,
      categorySlug: 'fitness',
      categoryName: 'Fitness & Gear',
      stock: 4,
      soldCount: 28,
      rating: 4.9,
      image: '/products/bottle.svg',
      featured: false,
      badge: 'Low Stock',
      createdAt: daysAgo(5),
    },
  ];

  const orders: Order[] = [
    {
      id: 'ord_seed_1',
      orderNumber: 'NX-2026-1001',
      userId: 'usr_customer_1',
      customerName: 'Aarav Sharma',
      customerEmail: 'user@nexora.com',
      items: [
        {
          productId: 'prod_1',
          productName: 'Nexora Studio ANC Headphones',
          categoryName: 'Electronics',
          price: 4999,
          quantity: 1,
          image: '/products/headphones.svg',
        },
        {
          productId: 'prod_10',
          productName: 'ThermoSteel 1L Flask',
          categoryName: 'Fitness & Gear',
          price: 899,
          quantity: 1,
          image: '/products/bottle.svg',
        },
      ],
      subtotal: 5898,
      shippingFee: 0,
      totalAmount: 5898,
      status: 'delivered',
      paymentMethod: 'upi',
      paymentStatus: 'paid',
      shippingAddress: {
        fullName: 'Aarav Sharma',
        phone: '9876543210',
        street: '42 MG Road, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
      },
      createdAt: daysAgo(4),
      updatedAt: daysAgo(2),
      acceptedAt: daysAgo(4),
    },
    {
      id: 'ord_seed_2',
      orderNumber: 'NX-2026-1002',
      userId: 'usr_customer_1',
      customerName: 'Aarav Sharma',
      customerEmail: 'user@nexora.com',
      items: [
        {
          productId: 'prod_4',
          productName: 'Urban Drift Bomber Jacket',
          categoryName: 'Fashion',
          price: 2799,
          quantity: 1,
          image: '/products/jacket.svg',
        },
      ],
      subtotal: 2799,
      shippingFee: 0,
      totalAmount: 2799,
      status: 'accepted',
      paymentMethod: 'card',
      paymentStatus: 'paid',
      shippingAddress: {
        fullName: 'Aarav Sharma',
        phone: '9876543210',
        street: '42 MG Road, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
      },
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
      acceptedAt: daysAgo(1),
    },
    {
      id: 'ord_seed_3',
      orderNumber: 'NX-2026-1003',
      userId: 'usr_customer_1',
      customerName: 'Aarav Sharma',
      customerEmail: 'user@nexora.com',
      items: [
        {
          productId: 'prod_2',
          productName: 'Pulse Pro AMOLED Smartwatch',
          categoryName: 'Electronics',
          price: 3499,
          quantity: 1,
          image: '/products/smartwatch.svg',
        },
        {
          productId: 'prod_7',
          productName: 'Nomad 24L Tech Backpack',
          categoryName: 'Accessories',
          price: 2299,
          quantity: 1,
          image: '/products/backpack.svg',
        },
      ],
      subtotal: 5798,
      shippingFee: 0,
      totalAmount: 5798,
      status: 'pending',
      paymentMethod: 'upi',
      paymentStatus: 'paid',
      shippingAddress: {
        fullName: 'Aarav Sharma',
        phone: '9876543210',
        street: '42 MG Road, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
      },
      createdAt: daysAgo(0),
      updatedAt: daysAgo(0),
    },
  ];

  const stockLogs: StockLog[] = [
    {
      id: 'stk_seed_1',
      productId: 'prod_1',
      productName: 'Nexora Studio ANC Headphones',
      change: -1,
      previousStock: 19,
      newStock: 18,
      reason: 'Order Placed (NX-2026-1001)',
      createdAt: daysAgo(4),
    },
    {
      id: 'stk_seed_2',
      productId: 'prod_4',
      productName: 'Urban Drift Bomber Jacket',
      change: -1,
      previousStock: 23,
      newStock: 22,
      reason: 'Order Placed (NX-2026-1002)',
      createdAt: daysAgo(2),
    },
    {
      id: 'stk_seed_3',
      productId: 'prod_2',
      productName: 'Pulse Pro AMOLED Smartwatch',
      change: -1,
      previousStock: 15,
      newStock: 14,
      reason: 'Order Placed (NX-2026-1003)',
      createdAt: daysAgo(0),
    },
  ];

  return {
    users,
    categories,
    products,
    carts: {},
    orders,
    stockLogs,
  };
}

async function ensureDbFile(): Promise<StoreDatabase> {
  await fs.mkdir(DB_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(raw) as StoreDatabase;
  } catch {
    const seed = createSeedDatabase();
    await fs.writeFile(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
}

export async function readDb(): Promise<StoreDatabase> {
  await writeQueue;
  return ensureDbFile();
}

export async function mutateDb<T>(mutator: (db: StoreDatabase) => T | Promise<T>): Promise<T> {
  let result!: T;
  const run = writeQueue.then(async () => {
    const db = await ensureDbFile();
    result = await mutator(db);
    const tmpPath = `${DB_PATH}.${randomUUID()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
    await fs.rename(tmpPath, DB_PATH);
  });
  writeQueue = run.catch(() => {});
  await run;
  return result;
}

// ---------- User Queries ----------

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const db = await readDb();
  const normalized = email.trim().toLowerCase();
  return db.users.find((u) => u.email.toLowerCase() === normalized);
}

export async function getUserById(id: string): Promise<User | undefined> {
  const db = await readDb();
  return db.users.find((u) => u.id === id);
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<User> {
  return mutateDb((db) => {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      throw new Error('An account with this email already exists.');
    }
    const user: User = {
      id: `usr_${randomUUID().slice(0, 8)}`,
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(input.password),
      role: 'customer',
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    return user;
  });
}

// ---------- Categories & Products ----------

export async function listCategories(): Promise<Category[]> {
  const db = await readDb();
  return db.categories;
}

export async function listProducts(filter?: {
  category?: string;
  search?: string;
  featured?: boolean;
}): Promise<Product[]> {
  const db = await readDb();
  let items = [...db.products];
  if (filter?.category && filter.category !== 'all') {
    items = items.filter((p) => p.categorySlug === filter.category);
  }
  if (filter?.featured) {
    items = items.filter((p) => p.featured);
  }
  if (filter?.search) {
    const q = filter.search.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q)
    );
  }
  return items;
}

export async function getProductById(id: string): Promise<Product | undefined> {
  const db = await readDb();
  return db.products.find((p) => p.id === id || p.slug === id);
}

export async function createProduct(input: {
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  categorySlug: string;
  stock: number;
  image?: string;
  featured?: boolean;
  badge?: string;
}): Promise<Product> {
  return mutateDb((db) => {
    const category = db.categories.find((c) => c.slug === input.categorySlug);
    if (!category) {
      throw new Error('Invalid category selected.');
    }
    const product: Product = {
      id: `prod_${randomUUID().slice(0, 8)}`,
      name: input.name.trim(),
      slug: `${slugify(input.name)}-${randomUUID().slice(0, 4)}`,
      description: input.description.trim(),
      price: Math.max(1, Math.round(input.price)),
      originalPrice:
        input.originalPrice && input.originalPrice > input.price
          ? Math.round(input.originalPrice)
          : undefined,
      categorySlug: category.slug,
      categoryName: category.name,
      stock: Math.max(0, Math.round(input.stock)),
      soldCount: 0,
      rating: 4.6,
      image: input.image || '/products/headphones.svg',
      featured: Boolean(input.featured),
      badge: input.badge?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    db.products.unshift(product);
    db.stockLogs.unshift({
      id: `stk_${randomUUID().slice(0, 8)}`,
      productId: product.id,
      productName: product.name,
      change: product.stock,
      previousStock: 0,
      newStock: product.stock,
      reason: 'Admin Created Product',
      createdAt: new Date().toISOString(),
    });
    return product;
  });
}

export async function updateProduct(
  id: string,
  updates: Partial<{
    name: string;
    description: string;
    price: number;
    originalPrice: number | undefined;
    categorySlug: string;
    stock: number;
    image: string;
    featured: boolean;
    badge: string;
  }>
): Promise<Product> {
  return mutateDb((db) => {
    const product = db.products.find((p) => p.id === id);
    if (!product) {
      throw new Error('Product not found.');
    }
    if (updates.categorySlug && updates.categorySlug !== product.categorySlug) {
      const cat = db.categories.find((c) => c.slug === updates.categorySlug);
      if (!cat) throw new Error('Invalid category.');
      product.categorySlug = cat.slug;
      product.categoryName = cat.name;
    }
    if (typeof updates.name === 'string' && updates.name.trim()) {
      product.name = updates.name.trim();
    }
    if (typeof updates.description === 'string') {
      product.description = updates.description.trim();
    }
    if (typeof updates.price === 'number' && updates.price > 0) {
      product.price = Math.round(updates.price);
    }
    if ('originalPrice' in updates) {
      product.originalPrice =
        updates.originalPrice && updates.originalPrice > product.price
          ? Math.round(updates.originalPrice)
          : undefined;
    }
    if (typeof updates.stock === 'number') {
      const nextStock = Math.max(0, Math.round(updates.stock));
      const diff = nextStock - product.stock;
      if (diff !== 0) {
        db.stockLogs.unshift({
          id: `stk_${randomUUID().slice(0, 8)}`,
          productId: product.id,
          productName: product.name,
          change: diff,
          previousStock: product.stock,
          newStock: nextStock,
          reason: 'Admin Stock Adjustment',
          createdAt: new Date().toISOString(),
        });
        product.stock = nextStock;
      }
    }
    if (typeof updates.image === 'string' && updates.image) {
      product.image = updates.image;
    }
    if (typeof updates.featured === 'boolean') {
      product.featured = updates.featured;
    }
    if ('badge' in updates) {
      product.badge = updates.badge?.trim() || undefined;
    }
    return product;
  });
}

export async function deleteProduct(id: string): Promise<void> {
  return mutateDb((db) => {
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Product not found.');
    db.products.splice(idx, 1);
    for (const userId of Object.keys(db.carts)) {
      db.carts[userId] = db.carts[userId].filter((item) => item.productId !== id);
    }
  });
}

// ---------- Database Cart (Authenticated Users) ----------

export async function getUserCart(userId: string): Promise<CartItem[]> {
  const db = await readDb();
  return db.carts[userId] ?? [];
}

export async function syncGuestCartToUser(
  userId: string,
  guestItems: CartItem[]
): Promise<CartItem[]> {
  return mutateDb((db) => {
    const current = db.carts[userId] ?? [];
    const merged = new Map<string, number>();

    for (const item of current) {
      merged.set(item.productId, item.quantity);
    }
    for (const item of guestItems) {
      if (!item || typeof item.productId !== 'string' || item.quantity <= 0) continue;
      const existingQty = merged.get(item.productId) ?? 0;
      merged.set(item.productId, existingQty + Math.round(item.quantity));
    }

    const sanitized: CartItem[] = [];
    for (const [productId, rawQty] of merged.entries()) {
      const product = db.products.find((p) => p.id === productId);
      if (!product || product.stock <= 0) continue;
      sanitized.push({
        productId,
        quantity: Math.min(rawQty, product.stock),
      });
    }

    db.carts[userId] = sanitized;
    return sanitized;
  });
}

export async function setUserCartItem(
  userId: string,
  productId: string,
  quantity: number
): Promise<CartItem[]> {
  return mutateDb((db) => {
    const product = db.products.find((p) => p.id === productId);
    if (!product) {
      throw new Error('Product not found.');
    }
    const cart = db.carts[userId] ?? [];
    const idx = cart.findIndex((c) => c.productId === productId);

    if (quantity <= 0) {
      if (idx !== -1) cart.splice(idx, 1);
      db.carts[userId] = cart;
      return cart;
    }

    if (product.stock <= 0) {
      throw new Error(`${product.name} is currently out of stock.`);
    }

    const clamped = Math.min(Math.round(quantity), product.stock);
    if (idx !== -1) {
      cart[idx].quantity = clamped;
    } else {
      cart.push({ productId, quantity: clamped });
    }
    db.carts[userId] = cart;
    return cart;
  });
}

export async function clearUserCart(userId: string): Promise<void> {
  return mutateDb((db) => {
    db.carts[userId] = [];
  });
}

// ---------- Orders, Acceptance, Revenue & Returns ----------

export async function createOrderFromUserCart(input: {
  userId: string;
  paymentMethod: PaymentMethod;
  shippingAddress: ShippingAddress;
  itemsOverride?: CartItem[];
}): Promise<Order> {
  return mutateDb((db) => {
    const user = db.users.find((u) => u.id === input.userId);
    if (!user) throw new Error('User not found.');

    const sourceItems =
      input.itemsOverride && input.itemsOverride.length > 0
        ? input.itemsOverride
        : db.carts[input.userId] ?? [];

    if (sourceItems.length === 0) {
      throw new Error('Your cart is empty.');
    }

    const orderItems = sourceItems.map((entry) => {
      const product = db.products.find((p) => p.id === entry.productId);
      if (!product) {
        throw new Error('One or more products in your cart no longer exist.');
      }
      const qty = Math.round(entry.quantity);
      if (qty <= 0) {
        throw new Error(`Invalid quantity for ${product.name}.`);
      }
      if (product.stock < qty) {
        throw new Error(
          `Insufficient stock for ${product.name}. Available: ${product.stock}.`
        );
      }
      return { product, qty };
    });

    const orderNumber = `NX-2026-${1001 + db.orders.length}`;
    const nowIso = new Date().toISOString();

    for (const { product, qty } of orderItems) {
      const prev = product.stock;
      product.stock -= qty;
      product.soldCount += qty;
      db.stockLogs.unshift({
        id: `stk_${randomUUID().slice(0, 8)}`,
        productId: product.id,
        productName: product.name,
        change: -qty,
        previousStock: prev,
        newStock: product.stock,
        reason: `Order Placed (${orderNumber})`,
        createdAt: nowIso,
      });
    }

    const subtotal = orderItems.reduce(
      (sum, { product, qty }) => sum + product.price * qty,
      0
    );
    const shippingFee = subtotal >= 999 ? 0 : 79;
    const totalAmount = subtotal + shippingFee;

    const order: Order = {
      id: `ord_${randomUUID().slice(0, 8)}`,
      orderNumber,
      userId: user.id,
      customerName: user.name,
      customerEmail: user.email,
      items: orderItems.map(({ product, qty }) => ({
        productId: product.id,
        productName: product.name,
        categoryName: product.categoryName,
        price: product.price,
        quantity: qty,
        image: product.image,
      })),
      subtotal,
      shippingFee,
      totalAmount,
      status: 'pending',
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentMethod === 'cod' ? 'pending_cod' : 'paid',
      shippingAddress: input.shippingAddress,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.orders.unshift(order);
    if (!input.itemsOverride) {
      db.carts[input.userId] = [];
    }
    return order;
  });
}

export async function listOrdersForUser(userId: string): Promise<Order[]> {
  const db = await readDb();
  return db.orders.filter((o) => o.userId === userId);
}

export async function listAllOrders(): Promise<Order[]> {
  const db = await readDb();
  return db.orders;
}

export async function getOrderById(id: string): Promise<Order | undefined> {
  const db = await readDb();
  return db.orders.find((o) => o.id === id || o.orderNumber === id);
}

function restoreOrderStock(db: StoreDatabase, order: Order, reasonPrefix: string, nowIso: string) {
  for (const item of order.items) {
    const product = db.products.find((p) => p.id === item.productId);
    if (!product) continue;
    const prev = product.stock;
    product.stock += item.quantity;
    product.soldCount = Math.max(0, product.soldCount - item.quantity);
    db.stockLogs.unshift({
      id: `stk_${randomUUID().slice(0, 8)}`,
      productId: product.id,
      productName: product.name,
      change: item.quantity,
      previousStock: prev,
      newStock: product.stock,
      reason: `${reasonPrefix} (${order.orderNumber})`,
      createdAt: nowIso,
    });
  }
}

export async function adminUpdateOrderStatus(
  orderId: string,
  action: 'accept' | 'reject' | 'ship' | 'deliver' | 'approve_return'
): Promise<Order> {
  return mutateDb((db) => {
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) throw new Error('Order not found.');
    const nowIso = new Date().toISOString();

    if (action === 'accept') {
      if (order.status !== 'pending') {
        throw new Error('Only pending orders can be accepted.');
      }
      order.status = 'accepted';
      order.acceptedAt = nowIso;
      order.updatedAt = nowIso;
      return order;
    }

    if (action === 'reject') {
      if (order.status !== 'pending') {
        throw new Error('Only pending orders can be rejected.');
      }
      order.status = 'rejected';
      order.paymentStatus = order.paymentStatus === 'paid' ? 'refunded' : order.paymentStatus;
      order.updatedAt = nowIso;
      restoreOrderStock(db, order, 'Order Rejected', nowIso);
      return order;
    }

    if (action === 'ship') {
      if (order.status !== 'accepted') {
        throw new Error('Order must be accepted before shipping.');
      }
      order.status = 'shipped';
      order.updatedAt = nowIso;
      return order;
    }

    if (action === 'deliver') {
      if (order.status !== 'shipped' && order.status !== 'accepted') {
        throw new Error('Order must be accepted or shipped before delivery.');
      }
      order.status = 'delivered';
      if (order.paymentMethod === 'cod') {
        order.paymentStatus = 'paid';
      }
      order.updatedAt = nowIso;
      return order;
    }

    if (action === 'approve_return') {
      if (
        order.status !== 'return_requested' &&
        order.status !== 'accepted' &&
        order.status !== 'shipped' &&
        order.status !== 'delivered'
      ) {
        throw new Error('This order cannot be returned in its current state.');
      }
      order.status = 'returned';
      order.paymentStatus = 'refunded';
      order.returnedAt = nowIso;
      order.updatedAt = nowIso;
      restoreOrderStock(db, order, 'Order Returned', nowIso);
      return order;
    }

    throw new Error('Unsupported order action.');
  });
}

export async function requestOrderReturn(
  orderId: string,
  userId: string,
  reason: string
): Promise<Order> {
  return mutateDb((db) => {
    const order = db.orders.find((o) => o.id === orderId && o.userId === userId);
    if (!order) throw new Error('Order not found.');
    if (order.status !== 'accepted' && order.status !== 'shipped' && order.status !== 'delivered') {
      throw new Error('Only accepted, shipped, or delivered orders can be returned.');
    }
    order.status = 'return_requested';
    order.returnReason = reason.trim() || 'Customer requested return';
    order.updatedAt = new Date().toISOString();
    return order;
  });
}

// ---------- Admin Full Analytics ----------

const REVENUE_STATUSES: OrderStatus[] = ['accepted', 'shipped', 'delivered'];

export async function getAdminAnalytics() {
  const db = await readDb();

  let confirmedRevenue = 0;
  let returnedValue = 0;
  let pendingOrderValue = 0;

  const statusCounts: Record<OrderStatus, number> = {
    pending: 0,
    accepted: 0,
    shipped: 0,
    delivered: 0,
    rejected: 0,
    return_requested: 0,
    returned: 0,
  };

  const categoryMap = new Map<
    string,
    { categoryName: string; revenue: number; unitsSold: number; orders: number }
  >();

  for (const cat of db.categories) {
    categoryMap.set(cat.name, {
      categoryName: cat.name,
      revenue: 0,
      unitsSold: 0,
      orders: 0,
    });
  }

  for (const order of db.orders) {
    statusCounts[order.status] = (statusCounts[order.status] ?? 0) + 1;

    if (REVENUE_STATUSES.includes(order.status)) {
      confirmedRevenue += order.totalAmount;
      const seenCategories = new Set<string>();
      for (const item of order.items) {
        const entry = categoryMap.get(item.categoryName) ?? {
          categoryName: item.categoryName,
          revenue: 0,
          unitsSold: 0,
          orders: 0,
        };
        entry.revenue += item.price * item.quantity;
        entry.unitsSold += item.quantity;
        if (!seenCategories.has(item.categoryName)) {
          entry.orders += 1;
          seenCategories.add(item.categoryName);
        }
        categoryMap.set(item.categoryName, entry);
      }
    } else if (order.status === 'pending') {
      pendingOrderValue += order.totalAmount;
    } else if (order.status === 'returned') {
      returnedValue += order.totalAmount;
    }
  }

  const grossAcceptedRevenue = confirmedRevenue + returnedValue;
  const totalOrders = db.orders.length;
  const acceptedOrdersCount =
    statusCounts.accepted + statusCounts.shipped + statusCounts.delivered;
  const averageOrderValue =
    acceptedOrdersCount > 0 ? Math.round(confirmedRevenue / acceptedOrdersCount) : 0;

  // Daily revenue (last 7 days)
  const dayBuckets: { dateKey: string; label: string; revenue: number; orders: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400_000);
    const dateKey = d.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
    }).format(d);
    dayBuckets.push({ dateKey, label, revenue: 0, orders: 0 });
  }

  for (const order of db.orders) {
    if (!REVENUE_STATUSES.includes(order.status)) continue;
    const key = (order.acceptedAt || order.createdAt).slice(0, 10);
    const bucket = dayBuckets.find((b) => b.dateKey === key);
    if (bucket) {
      bucket.revenue += order.totalAmount;
      bucket.orders += 1;
    }
  }

  const totalStockUnits = db.products.reduce((s, p) => s + p.stock, 0);
  const lowStockProducts = db.products.filter((p) => p.stock > 0 && p.stock <= 8);
  const outOfStockProducts = db.products.filter((p) => p.stock === 0);

  const topProducts = [...db.products]
    .sort((a, b) => b.soldCount * b.price - a.soldCount * a.price)
    .slice(0, 6);

  const customerCount = db.users.filter((u) => u.role === 'customer').length;

  return {
    confirmedRevenue,
    grossAcceptedRevenue,
    returnedValue,
    pendingOrderValue,
    averageOrderValue,
    totalOrders,
    acceptedOrdersCount,
    statusCounts,
    customerCount,
    totalProducts: db.products.length,
    totalStockUnits,
    lowStockProducts,
    outOfStockProducts,
    categoryAnalytics: Array.from(categoryMap.values()).sort(
      (a, b) => b.revenue - a.revenue
    ),
    dailyRevenue: dayBuckets,
    topProducts,
    recentStockLogs: db.stockLogs.slice(0, 20),
    recentOrders: db.orders.slice(0, 8),
  };
}
