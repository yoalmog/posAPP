
import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Product, Customer, Employee, Store, CartItem, SaleRecord, 
  ViewType, Variant, Modifier, TicketStatus, DiningOption, KitchenTicket,
  StockAdjustment, PurchaseOrder
} from '../types';
import { INITIAL_PRODUCTS, INITIAL_CUSTOMERS, INITIAL_EMPLOYEES, INITIAL_STORES, INITIAL_CATEGORIES } from '../constants';

interface AuthorizedTerminal {
  id: string;
  name: string;
  lastActive: string;
  type: 'Tablet' | 'Mobile' | 'Desktop';
}

interface BusinessSettings {
  isSetup: boolean;
  businessName: string;
  businessPhone: string;
  businessWebsite: string;
  industry: 'Retail' | 'Restaurant' | 'Service';
  taxRate: number;
  pointsPerDollar: number;
  currency: string;
  receiptHeader: string;
  receiptFooter: string;
  lowStockThreshold: number;
  kitchenPrinterEnabled: boolean;
  receiptPrinterEnabled: boolean;
  barcodeScannerEnabled: boolean;
  cashDrawerEnabled: boolean;
  kdsAlertSound: boolean;
  kdsLayout: 'grid' | 'column';
  syncInterval: number;
  autoBackup: boolean;
  lastBackupTime: string;
  terminalName: string;
  authorizedTerminals: AuthorizedTerminal[];
}

interface AppContextType {
  products: Product[];
  categories: string[];
  customers: Customer[];
  employees: Employee[];
  stores: Store[];
  currentStore: Store;
  activeEmployee: Employee | null;
  currentView: ViewType;
  cart: CartItem[];
  sales: SaleRecord[];
  tickets: KitchenTicket[];
  settings: BusinessSettings;
  isDarkMode: boolean;
  isOffline: boolean;
  // State variables for inventory and stock management
  adjustments: StockAdjustment[];
  purchaseOrders: PurchaseOrder[];
  
  // Actions
  setView: (view: ViewType) => void;
  setStore: (store: Store) => void;
  login: (pin: string) => boolean;
  logout: () => void;
  addToCart: (product: Product, variant?: Variant, modifiers?: Modifier[]) => void;
  updateCartQty: (itemId: string, delta: number) => void;
  updateCartItemDiscount: (itemId: string, discount: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  completeSale: (paymentMethod: SaleRecord['paymentMethod'], diningOption: DiningOption, tableNumber?: string, customerId?: string, discount?: number) => void;
  toggleTheme: () => void;
  toggleFavorite: (productId: string) => void;
  updateStock: (productId: string, amount: number, reason?: StockAdjustment['reason'], variantId?: string) => void;
  addProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  updateProduct: (product: Product) => void;
  addCategory: (category: string) => void;
  deleteCategory: (category: string) => void;
  addCustomer: (customer: Customer) => void;
  removeCustomer: (customerId: string) => void;
  updateSettings: (newSettings: Partial<BusinessSettings>) => void;
  initializeBusiness: (config: any) => void;
  triggerHaptic: (pattern?: number | number[]) => void;
  // Missing actions required by components
  receivePurchaseOrder: (orderId: string) => void;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => void;
  clockInOut: (employeeId: string) => void;
  addEmployee: (employee: Employee) => void;
  addStore: (store: Store) => void;
  updateStore: (store: Store) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Persistence Keys
const STORAGE_KEYS = {
  PRODUCTS: 'omnipos_products',
  CUSTOMERS: 'omnipos_customers',
  SALES: 'omnipos_sales',
  TICKETS: 'omnipos_tickets',
  SETTINGS: 'omnipos_settings',
  CATEGORIES: 'omnipos_categories',
  STORES: 'omnipos_stores',
  EMPLOYEES: 'omnipos_employees',
  ADJUSTMENTS: 'omnipos_adjustments',
  PURCHASE_ORDERS: 'omnipos_purchase_orders'
};

const load = <T,>(key: string, fallback: T): T => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : fallback;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize from LocalStorage
  const [products, setProducts] = useState<Product[]>(() => load(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS));
  const [categories, setCategories] = useState<string[]>(() => load(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES));
  const [customers, setCustomers] = useState<Customer[]>(() => load(STORAGE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS));
  const [employees, setEmployees] = useState<Employee[]>(() => load(STORAGE_KEYS.EMPLOYEES, INITIAL_EMPLOYEES));
  const [stores, setStores] = useState<Store[]>(() => load(STORAGE_KEYS.STORES, INITIAL_STORES));
  const [currentStore, setCurrentStore] = useState<Store>(stores[0] || INITIAL_STORES[0]);
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>(() => load(STORAGE_KEYS.ADJUSTMENTS, []));
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(() => load(STORAGE_KEYS.PURCHASE_ORDERS, []));
  const [settings, setSettings] = useState<BusinessSettings>(() => load(STORAGE_KEYS.SETTINGS, {
    isSetup: false,
    businessName: 'OmniPOS Elite',
    businessPhone: '',
    businessWebsite: '',
    industry: 'Retail',
    taxRate: 0.08,
    pointsPerDollar: 1,
    currency: 'USD',
    receiptHeader: 'OmniPOS Elite',
    receiptFooter: 'Thank you!',
    lowStockThreshold: 20,
    kitchenPrinterEnabled: true,
    receiptPrinterEnabled: true,
    barcodeScannerEnabled: false,
    cashDrawerEnabled: true,
    kdsAlertSound: true,
    kdsLayout: 'column',
    syncInterval: 5,
    autoBackup: true,
    lastBackupTime: new Date().toISOString(),
    terminalName: 'Register 01',
    authorizedTerminals: []
  }));

  const [activeEmployee, setActiveEmployee] = useState<Employee | null>(null);
  const [currentView, setCurrentView] = useState<ViewType>('pos');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [sales, setSales] = useState<SaleRecord[]>(() => load(STORAGE_KEYS.SALES, []));
  const [tickets, setTickets] = useState<KitchenTicket[]>(() => load(STORAGE_KEYS.TICKETS, []));
  const [isDarkMode, setIsDarkMode] = useState(() => document.documentElement.classList.contains('dark'));
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  // Sync state to LocalStorage
  useEffect(() => localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories)), [categories]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers)), [customers]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees)), [employees]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.STORES, JSON.stringify(stores)), [stores]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales)), [sales]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets)), [tickets]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings)), [settings]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.ADJUSTMENTS, JSON.stringify(adjustments)), [adjustments]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.PURCHASE_ORDERS, JSON.stringify(purchaseOrders)), [purchaseOrders]);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const triggerHaptic = (pattern: number | number[] = 10) => {
    if (navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  };

  const login = (pin: string) => {
    const emp = employees.find(e => e.pin === pin);
    if (emp) {
      setActiveEmployee(emp);
      triggerHaptic([10, 50, 10]);
      return true;
    }
    triggerHaptic(50);
    return false;
  };

  const logout = () => {
    setActiveEmployee(null);
    triggerHaptic(10);
  };

  const addToCart = (product: Product, variant?: Variant, modifiers: Modifier[] = []) => {
    const price = variant ? variant.price : product.basePrice;
    const modifierTotal = modifiers.reduce((acc, m) => acc + m.price, 0);
    const finalPrice = price + modifierTotal;

    const newItem: CartItem = {
      id: Math.random().toString(36).substr(2, 9),
      productId: product.id,
      name: product.name,
      variant,
      selectedModifiers: modifiers,
      quantity: 1,
      price: finalPrice,
      discount: 0
    };
    setCart(prev => [...prev, newItem]);
    triggerHaptic(5);
  };

  const updateCartQty = (itemId: string, delta: number) => {
    setCart(prev => prev.map(item => 
      item.id === itemId ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
    ).filter(item => item.quantity > 0));
    triggerHaptic(2);
  };

  const updateCartItemDiscount = (itemId: string, discount: number) => {
    setCart(prev => prev.map(item => 
      item.id === itemId ? { ...item, discount: Math.max(0, discount) } : item
    ));
    triggerHaptic(10);
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(item => item.id !== itemId));
    triggerHaptic(20);
  };

  const clearCart = () => {
    setCart([]);
    triggerHaptic(30);
  };

  const completeSale = (paymentMethod: SaleRecord['paymentMethod'], diningOption: DiningOption, tableNumber?: string, customerId?: string, discount = 0) => {
    if (!activeEmployee) return;

    const subtotal = cart.reduce((acc, item) => acc + ((item.price - (item.discount || 0)) * item.quantity), 0);
    const tax = subtotal * settings.taxRate;
    const finalTotal = subtotal + tax - discount;

    const sale: SaleRecord = {
      id: `SALE-${Date.now()}`,
      timestamp: new Date().toISOString(),
      items: [...cart],
      total: finalTotal,
      tax,
      paymentMethod,
      customerId,
      employeeId: activeEmployee.id,
      storeId: currentStore.id,
      diningOption,
      tableNumber
    };

    setSales(prev => [sale, ...prev]);
    if (cart.some(item => products.find(p => p.id === item.productId)?.category === 'Food')) {
      setTickets(prev => [...prev, { ...sale, status: TicketStatus.PENDING }]);
    }

    // Record stock adjustments for sale
    cart.forEach(ci => {
      const product = products.find(p => p.id === ci.productId);
      if (product) {
        const adj: StockAdjustment = {
          id: `ADJ-SALE-${Date.now()}-${Math.random()}`,
          productId: product.id,
          productName: product.name,
          variantId: ci.variant?.id,
          variantName: ci.variant?.name,
          change: -ci.quantity,
          reason: 'Sale',
          timestamp: new Date().toISOString(),
          employeeId: activeEmployee.id
        };
        setAdjustments(prev => [adj, ...prev]);
      }
    });

    // Update product stocks
    setProducts(prev => prev.map(p => {
      const cartItemsForProduct = cart.filter(ci => ci.productId === p.id);
      if (cartItemsForProduct.length === 0) return p;

      let newP = { ...p };
      cartItemsForProduct.forEach(ci => {
        if (ci.variant && newP.variants) {
          newP.variants = newP.variants.map(v => v.id === ci.variant!.id ? { ...v, stock: Math.max(0, v.stock - ci.quantity) } : v);
        } else {
          newP.stock = Math.max(0, newP.stock - ci.quantity);
        }
      });
      return newP;
    }));

    clearCart();
    triggerHaptic([10, 50, 10]);
  };

  const toggleTheme = () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    document.documentElement.classList.toggle('dark', next);
    triggerHaptic(5);
  };

  const toggleFavorite = (productId: string) => {
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, isFavorite: !p.isFavorite } : p));
    triggerHaptic(10);
  };

  // Fixed updateStock to record adjustments correctly and use correct type for reason
  const updateStock = (productId: string, amount: number, reason: StockAdjustment['reason'] = 'Correction', variantId?: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    setProducts(prev => prev.map(p => {
      if (p.id !== productId) return p;
      if (variantId && p.variants) {
        return {
          ...p,
          variants: p.variants.map(v => v.id === variantId ? { ...v, stock: Math.max(0, v.stock + amount) } : v)
        };
      }
      return { ...p, stock: Math.max(0, p.stock + amount) };
    }));

    // Record adjustment
    const variant = variantId ? product.variants?.find(v => v.id === variantId) : undefined;
    const adjustment: StockAdjustment = {
      id: `ADJ-${Date.now()}`,
      productId,
      productName: product.name,
      variantId,
      variantName: variant?.name,
      change: amount,
      reason,
      timestamp: new Date().toISOString(),
      employeeId: activeEmployee?.id || 'SYSTEM'
    };
    setAdjustments(prev => [adjustment, ...prev]);

    triggerHaptic(10);
  };

  const addProduct = (p: Product) => { setProducts(prev => [...prev, p]); triggerHaptic(15); };
  const deleteProduct = (id: string) => { setProducts(prev => prev.filter(p => p.id !== id)); triggerHaptic(30); };
  const updateProduct = (p: Product) => { setProducts(prev => prev.map(prod => prod.id === p.id ? p : prod)); triggerHaptic(10); };
  const addCategory = (category: string) => { setCategories(prev => [...prev, category]); triggerHaptic(10); };
  const deleteCategory = (category: string) => { setCategories(prev => prev.filter(cat => cat !== category)); triggerHaptic(20); };
  const addCustomer = (customer: Customer) => { setCustomers(prev => [customer, ...prev]); triggerHaptic(15); };
  const removeCustomer = (id: string) => { setCustomers(prev => prev.filter(c => c.id !== id)); triggerHaptic(30); };
  const updateSettings = (newSettings: Partial<BusinessSettings>) => { setSettings(prev => ({ ...prev, ...newSettings })); triggerHaptic(10); };
  const initializeBusiness = (config: any) => { setSettings(prev => ({ ...prev, ...config, isSetup: true })); triggerHaptic([20, 100, 20]); };

  // New action implementations
  const receivePurchaseOrder = (orderId: string) => {
    setPurchaseOrders(prev => prev.map(po => {
      if (po.id !== orderId) return po;
      po.items.forEach(item => {
        updateStock(item.productId, item.quantity, 'Restock', item.variantId);
      });
      return { ...po, status: 'Received', receivedAt: new Date().toISOString() };
    }));
    triggerHaptic(20);
  };

  const updateTicketStatus = (ticketId: string, status: TicketStatus) => {
    setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status } : t));
    triggerHaptic(10);
  };

  const clockInOut = (employeeId: string) => {
    setEmployees(prev => prev.map(emp => {
      if (emp.id !== employeeId) return emp;
      const isClockingIn = !emp.clockedIn;
      return {
        ...emp,
        clockedIn: isClockingIn,
        clockInTime: isClockingIn ? new Date().toISOString() : emp.clockInTime
      };
    }));
    triggerHaptic(10);
  };

  const addEmployee = (employee: Employee) => { setEmployees(prev => [...prev, employee]); triggerHaptic(15); };
  const addStore = (store: Store) => { setStores(prev => [...prev, store]); triggerHaptic(15); };
  const updateStore = (store: Store) => { setStores(prev => prev.map(st => st.id === store.id ? store : st)); triggerHaptic(10); };

  const value = {
    products, categories, customers, employees, stores, currentStore, activeEmployee,
    currentView, cart, sales, tickets, settings, isDarkMode, isOffline,
    adjustments, purchaseOrders,
    setView: (v: ViewType) => { setCurrentView(v); triggerHaptic(5); },
    setStore: setCurrentStore,
    login, logout, addToCart, updateCartQty, updateCartItemDiscount, removeFromCart, clearCart,
    completeSale, toggleTheme, toggleFavorite, updateStock, 
    addProduct, deleteProduct, updateProduct, addCategory, deleteCategory,
    addCustomer, removeCustomer, updateSettings, initializeBusiness, triggerHaptic,
    receivePurchaseOrder, updateTicketStatus, clockInOut, addEmployee, addStore, updateStore
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
