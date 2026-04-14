// ─── Catalogue ───────────────────────────────────────────────────────────────

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number; // if set, product is "on sale"
  images: string[];
  category: string; // category slug
  brand: string;
  specs: Record<string, string>;
  stock: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
  isNew: boolean;
  createdAt: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
  productCount: number;
}

// ─── Cart ─────────────────────────────────────────────────────────────────────

export interface CartItem {
  _id: string;
  userId: string;
  productId: string;
  product: Product;
  quantity: number;
  addedAt: string;
}

// ─── Wishlist ─────────────────────────────────────────────────────────────────

export interface WishlistItem {
  _id: string;
  userId: string;
  productId: string;
  product: Product;
  addedAt: string;
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export interface ShippingAddress {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered";

export interface Order {
  _id: string;
  userId: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  shippingAddress: ShippingAddress;
  createdAt: string;
}
