export type Role = 'customer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
}

export type PublicUser = Omit<User, 'passwordHash'>;

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  accent: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number;
  categorySlug: string;
  categoryName: string;
  stock: number;
  soldCount: number;
  rating: number;
  image: string;
  featured?: boolean;
  badge?: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'shipped'
  | 'delivered'
  | 'rejected'
  | 'return_requested'
  | 'returned';

export type PaymentMethod = 'card' | 'upi' | 'cod';
export type PaymentStatus = 'paid' | 'pending_cod' | 'refunded';

export interface OrderItem {
  productId: string;
  productName: string;
  categoryName: string;
  price: number;
  quantity: number;
  image: string;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  shippingAddress: ShippingAddress;
  returnReason?: string;
  createdAt: string;
  updatedAt: string;
  acceptedAt?: string;
  returnedAt?: string;
}

export interface StockLog {
  id: string;
  productId: string;
  productName: string;
  change: number;
  previousStock: number;
  newStock: number;
  reason: string;
  createdAt: string;
}

export interface StoreDatabase {
  users: User[];
  categories: Category[];
  products: Product[];
  carts: Record<string, CartItem[]>;
  orders: Order[];
  stockLogs: StockLog[];
}
