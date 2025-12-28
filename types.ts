

export enum TicketStatus {
  PENDING = 'Pending',
  PREPARING = 'Preparing',
  READY = 'Ready',
  COMPLETED = 'Completed'
}

export enum DiningOption {
  DINE_IN = 'Dine-in',
  TAKEAWAY = 'Takeaway',
  DELIVERY = 'Delivery'
}

export interface Variant {
  id: string;
  name: string;
  price: number;
  stock: number;
  sku?: string;
}

export interface Modifier {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  basePrice: number;
  image: string;
  variants?: Variant[];
  modifiers?: Modifier[];
  stock: number;
  sku: string;
  barcode?: string;
  isFavorite?: boolean;
}

export interface StockAdjustment {
  id: string;
  productId: string;
  productName: string;
  variantId?: string;
  variantName?: string;
  change: number;
  reason: 'Correction' | 'Damage' | 'Restock' | 'Sale' | 'Return';
  timestamp: string;
  employeeId: string;
}

export interface PurchaseOrder {
  id: string;
  supplier: string;
  status: 'Draft' | 'Sent' | 'Received' | 'Cancelled';
  items: { productId: string; productName: string; variantId?: string; quantity: number; cost: number }[];
  totalCost: number;
  createdAt: string;
  receivedAt?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  variant?: Variant;
  selectedModifiers: Modifier[];
  quantity: number;
  price: number;
  discount?: number; // Per-item discount amount
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  points: number;
  history: string[]; // Sale IDs
  address?: string;
  notes?: string;
  preferences?: string[];
  joinedAt: string;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'cashier';
  pin: string;
  clockedIn: boolean;
  clockInTime?: string;
  salesTotal?: number;
}

export interface Store {
  id: string;
  name: string;
  location: string;
}

export interface SaleRecord {
  id: string;
  timestamp: string;
  items: CartItem[];
  total: number;
  tax: number;
  paymentMethod: 'cash' | 'card' | 'points';
  customerId?: string;
  employeeId: string;
  storeId: string;
  diningOption: DiningOption;
  tableNumber?: string;
}

export interface KitchenTicket extends SaleRecord {
  status: TicketStatus;
}

export type ViewType = 'pos' | 'inventory' | 'analytics' | 'crm' | 'employees' | 'kds' | 'settings';

// Missing types required by constants.tsx
export interface EmployeeShift {
  id: string;
  employeeId: string;
  day: string;
  startTime: string;
  endTime: string;
}

export interface TimeLog {
  id: string;
  employeeId: string;
  clockIn: string;
  clockOut: string;
  totalHours: number;
}
