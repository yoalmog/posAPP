
import { Product, Customer, Employee, Store, EmployeeShift, TimeLog } from './types';

export const INITIAL_CATEGORIES = ['Food', 'Beverage', 'Retail', 'Dessert'];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Espresso',
    category: 'Beverage',
    basePrice: 3.50,
    image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?q=80&w=200&h=200&auto=format&fit=crop',
    stock: 100,
    sku: 'BEV-001',
    variants: [
      { id: 'v1', name: 'Single', price: 3.50, stock: 100 },
      { id: 'v2', name: 'Double', price: 4.50, stock: 100 }
    ],
    modifiers: [
      { id: 'm1', name: 'Extra Sugar', price: 0 },
      { id: 'm2', name: 'Oat Milk', price: 0.75 }
    ]
  },
  {
    id: '2',
    name: 'Croissant',
    category: 'Food',
    basePrice: 4.25,
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=200&h=200&auto=format&fit=crop',
    stock: 24,
    sku: 'FOD-001'
  },
  {
    id: '3',
    name: 'Avocado Toast',
    category: 'Food',
    basePrice: 12.00,
    image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=200&h=200&auto=format&fit=crop',
    stock: 15,
    sku: 'FOD-002',
    modifiers: [
      { id: 'm3', name: 'Add Egg', price: 2.00 },
      { id: 'm4', name: 'Gluten Free Bread', price: 1.50 }
    ]
  },
  {
    id: '4',
    name: 'Craft Beer',
    category: 'Beverage',
    basePrice: 7.00,
    image: 'https://images.unsplash.com/photo-1535958636474-b021ee887b13?q=80&w=200&h=200&auto=format&fit=crop',
    stock: 48,
    sku: 'BEV-002'
  },
  {
    id: '5',
    name: 'Premium T-Shirt',
    category: 'Retail',
    basePrice: 25.00,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=200&h=200&auto=format&fit=crop',
    stock: 50,
    sku: 'RET-001',
    variants: [
      { id: 'vs', name: 'S', price: 25.00, stock: 15 },
      { id: 'vm', name: 'M', price: 25.00, stock: 20 },
      { id: 'vl', name: 'L', price: 25.00, stock: 15 }
    ]
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  { 
    id: 'c1', 
    name: 'John Doe', 
    email: 'john@example.com', 
    phone: '123-456-7890', 
    points: 450, 
    history: [], 
    address: '123 Apple St, San Jose, CA',
    notes: 'Likes extra hot espresso. Prefers morning visits.',
    preferences: ['Extra Hot', 'Morning Bird'],
    joinedAt: '2023-01-15T10:00:00Z',
    tier: 'Gold'
  },
  { 
    id: 'c2', 
    name: 'Jane Smith', 
    email: 'jane@example.com', 
    phone: '987-654-3210', 
    points: 120, 
    history: [], 
    address: '456 Orange Ave, Palo Alto, CA',
    notes: 'Allergic to nuts. Loves retail merch.',
    preferences: ['No Nuts', 'Merch Lover'],
    joinedAt: '2023-05-20T14:30:00Z',
    tier: 'Silver'
  },
  { 
    id: 'c3', 
    name: 'Robert Brown', 
    email: 'robert@example.com', 
    phone: '555-010-9988', 
    points: 1250, 
    history: [], 
    address: '789 Walnut Way, Mountain View, CA',
    notes: 'Top tier VIP. Prefers window seating.',
    preferences: ['Window Seat', 'VIP'],
    joinedAt: '2022-11-02T09:00:00Z',
    tier: 'Platinum'
  }
];

export const INITIAL_EMPLOYEES: Employee[] = [
  { id: 'e1', name: 'Admin User', email: 'admin@omnipos.elite', role: 'admin', pin: '1234', clockedIn: false, salesTotal: 4520.50 },
  { id: 'e2', name: 'Sarah Cashier', email: 'sarah.c@omnipos.elite', role: 'cashier', pin: '0000', clockedIn: false, salesTotal: 2840.00 },
  { id: 'e3', name: 'Michael Manager', email: 'm.manager@omnipos.elite', role: 'manager', pin: '1111', clockedIn: true, clockInTime: new Date(Date.now() - 14400000).toISOString(), salesTotal: 1200.00 }
];

export const MOCK_SHIFTS: EmployeeShift[] = [
  { id: 's1', employeeId: 'e2', day: 'Monday', startTime: '08:00', endTime: '16:00' },
  { id: 's2', employeeId: 'e2', day: 'Tuesday', startTime: '08:00', endTime: '16:00' },
  { id: 's3', employeeId: 'e3', day: 'Monday', startTime: '12:00', endTime: '20:00' },
  { id: 's4', employeeId: 'e1', day: 'Wednesday', startTime: '09:00', endTime: '17:00' },
];

export const MOCK_TIME_LOGS: TimeLog[] = [
  { id: 'l1', employeeId: 'e2', clockIn: '2023-10-23T08:00:00Z', clockOut: '2023-10-23T16:05:00Z', totalHours: 8.08 },
  { id: 'l2', employeeId: 'e3', clockIn: '2023-10-23T12:00:00Z', clockOut: '2023-10-23T20:00:00Z', totalHours: 8.00 },
];

export const INITIAL_STORES: Store[] = [
  { id: 's1', name: 'Downtown Hub', location: '123 Main St' },
  { id: 's2', name: 'Westside Branch', location: '456 West Blvd' }
];
