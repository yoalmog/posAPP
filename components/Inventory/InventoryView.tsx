
import React, { useState } from 'react';
import { 
  Package, Plus, Search, ArrowUpRight, 
  History, Truck, MoreVertical, 
  ChevronRight, BarChart3, Filter,
  HardDrive, DollarSign, Trash2, Edit2,
  Image as ImageIcon, Tag, X, XCircle, CheckCircle2, Layers
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product, StockAdjustment, Variant } from '../../types';

type InventoryTab = 'stock' | 'adjustments' | 'shipments' | 'categories';

const InventoryView: React.FC = () => {
  const { 
    products, categories, updateStock, addProduct, deleteProduct, updateProduct, 
    addCategory, deleteCategory, adjustments, purchaseOrders, receivePurchaseOrder 
  } = useApp();
  
  const [activeTab, setActiveTab] = useState<InventoryTab>('stock');
  const [search, setSearch] = useState('');
  const [isAdjusting, setIsAdjusting] = useState<{ productId: string; variantId?: string } | null>(null);
  const [adjAmount, setAdjAmount] = useState(0);
  const [adjReason, setAdjReason] = useState<StockAdjustment['reason']>('Correction');

  // Product Form State
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState<Partial<Product>>({
    name: '', sku: '', category: '', basePrice: 0, stock: 0, image: '', variants: []
  });

  // Category Form State
  const [newCatName, setNewCatName] = useState('');

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const totalValue = products.reduce((acc, p) => {
    if (p.variants && p.variants.length > 0) {
      const vVal = p.variants.reduce((vAcc, v) => vAcc + (v.stock * v.price), 0);
      return acc + vVal;
    }
    return acc + (p.stock * p.basePrice);
  }, 0);

  const lowStockCount = products.filter(p => {
    if (p.variants && p.variants.length > 0) {
      return p.variants.some(v => v.stock < 10);
    }
    return p.stock < 20;
  }).length;

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      updateProduct({ ...editingProduct, ...productForm } as Product);
    } else {
      const id = `PROD-${Date.now()}`;
      addProduct({ ...productForm, id } as Product);
    }
    setIsAddingProduct(false);
    setEditingProduct(null);
    setProductForm({ name: '', sku: '', category: '', basePrice: 0, stock: 0, image: '', variants: [] });
  };

  const handleManualAdjustment = () => {
    if (isAdjusting) {
      updateStock(isAdjusting.productId, adjAmount, adjReason, isAdjusting.variantId);
      setIsAdjusting(null);
      setAdjAmount(0);
    }
  };

  const addVariantToForm = () => {
    const newVariant: Variant = {
      id: `VAR-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      name: '',
      price: productForm.basePrice || 0,
      stock: 0,
      sku: ''
    };
    setProductForm(prev => ({
      ...prev,
      variants: [...(prev.variants || []), newVariant]
    }));
  };

  const removeVariantFromForm = (id: string) => {
    setProductForm(prev => ({
      ...prev,
      variants: (prev.variants || []).filter(v => v.id !== id)
    }));
  };

  const updateVariantInForm = (id: string, updates: Partial<Variant>) => {
    setProductForm(prev => ({
      ...prev,
      variants: (prev.variants || []).map(v => v.id === id ? { ...v, ...updates } : v)
    }));
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setProductForm({ ...p });
    setIsAddingProduct(true);
  };

  const renderStockList = () => (
    <div className="bg-white dark:bg-slate-900 rounded-[2rem] md:rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="p-4 md:p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row gap-4 md:gap-6">
        <div className="relative flex-1 group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search items or Scan SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-14 pr-6 py-4 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white shadow-inner transition-all text-sm font-bold"
          />
        </div>
      </div>
      
      <div className="overflow-x-auto flex-1 custom-scrollbar">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead className="sticky top-0 bg-slate-50/90 dark:bg-slate-950/90 backdrop-blur-xl text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] border-b border-slate-100 dark:border-slate-800 z-10">
            <tr>
              <th className="p-6">Product Details</th>
              <th className="p-6">Identification</th>
              <th className="p-6 text-center">Availability</th>
              <th className="p-6">Unit Value</th>
              <th className="p-6 text-right">Terminal Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredProducts.map(p => (
              <React.Fragment key={p.id}>
                <tr className="hover:bg-indigo-50/30 dark:hover:bg-indigo-950/30 transition-colors group">
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-sm shrink-0 border border-slate-100 dark:border-slate-800">
                        <img src={p.image || 'https://via.placeholder.com/150'} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-500" alt="" />
                      </div>
                      <div>
                        <span className="font-black text-lg dark:text-white leading-tight">{p.name}</span>
                        {p.variants && p.variants.length > 0 && (
                          <div className="flex items-center gap-1 text-[10px] text-indigo-500 font-black uppercase mt-1">
                            <Layers size={12} /> {p.variants.length} Variants
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-6 text-slate-500 dark:text-slate-400 font-bold text-sm tracking-tight">
                    {p.sku}
                  </td>
                  <td className="p-6">
                    {(!p.variants || p.variants.length === 0) ? (
                      <div className="flex flex-col items-center gap-2">
                        <span className={`px-5 py-1.5 rounded-full text-xs font-black shadow-sm ${
                          p.stock < 10 ? 'bg-red-500 text-white animate-pulse' : 
                          p.stock < 25 ? 'bg-amber-100 text-amber-600' : 
                          'bg-emerald-100 text-emerald-600'
                        }`}>
                          {p.stock} Units
                        </span>
                      </div>
                    ) : (
                      <div className="text-center">
                        <span className="text-xs font-bold text-slate-400">Managed per Variant</span>
                      </div>
                    )}
                  </td>
                  <td className="p-6 dark:text-slate-300 font-black text-xl tracking-tighter">
                    ${p.basePrice.toFixed(2)}
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex justify-end gap-2">
                      {(!p.variants || p.variants.length === 0) && (
                        <button 
                          onClick={() => setIsAdjusting({ productId: p.id })}
                          className="p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-indigo-600 hover:bg-indigo-600 hover:text-white shadow-sm transition-all"
                        >
                          <Plus size={20} />
                        </button>
                      )}
                      <button 
                        onClick={() => openEditModal(p)}
                        className="p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-slate-400 hover:text-indigo-600 shadow-sm transition-all"
                      >
                        <Edit2 size={20} />
                      </button>
                      <button 
                        onClick={() => deleteProduct(p.id)}
                        className="p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-slate-400 hover:text-red-500 shadow-sm transition-all"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </td>
                </tr>
                {/* Variant rows */}
                {p.variants?.map(v => (
                  <tr key={v.id} className="bg-slate-50/30 dark:bg-slate-900/50 border-l-4 border-indigo-500 transition-colors">
                    <td className="p-4 pl-12">
                      <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                        <span className="text-sm font-bold text-slate-600 dark:text-slate-300">{v.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-xs text-slate-400 font-medium">
                      {v.sku || 'No Variant SKU'}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black ${
                        v.stock < 5 ? 'bg-red-100 text-red-600' : 'bg-indigo-50 text-indigo-600'
                      }`}>
                        {v.stock} in stock
                      </span>
                    </td>
                    <td className="p-4 font-black text-sm text-slate-500 dark:text-slate-400">
                      ${v.price.toFixed(2)}
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => setIsAdjusting({ productId: p.id, variantId: v.id })}
                        className="p-2 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg text-indigo-400 hover:text-indigo-600 shadow-sm transition-all"
                      >
                        <Plus size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 flex flex-col h-full overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors relative custom-scrollbar pb-32 md:pb-8">
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 animate-in fade-in duration-500">
        <div>
          <h1 className="text-4xl md:text-5xl font-black dark:text-white tracking-tight leading-none uppercase">Inventory</h1>
          <p className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase tracking-[0.3em] mt-2">Stock & Supply Chain Audit</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
           <div className="flex bg-white dark:bg-slate-900 p-1.5 rounded-[1.25rem] border border-slate-200 dark:border-slate-800 shadow-xl overflow-x-auto scrollbar-hide">
            {[
              { id: 'stock', label: 'In Stock', icon: Package },
              { id: 'categories', label: 'Types', icon: Tag },
              { id: 'adjustments', label: 'Log', icon: History },
              { id: 'shipments', label: 'Cargo', icon: Truck },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                  activeTab === tab.id 
                    ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/30' 
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </div>

          <button 
            onClick={() => {
              setEditingProduct(null);
              setProductForm({ name: '', sku: '', category: categories[0] || '', basePrice: 0, stock: 0, image: '', variants: [] });
              setIsAddingProduct(true);
            }}
            className="flex items-center justify-center gap-3 px-8 py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[1.5rem] font-black text-sm uppercase tracking-widest transition-all shadow-2xl shadow-indigo-500/20 active:scale-95 group"
          >
            <Plus size={22} className="group-hover:rotate-90 transition-transform" />
            <span>New SKU</span>
          </button>
        </div>
      </header>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 animate-in slide-in-from-top-4 duration-500">
        {[
          { label: 'Total Value', value: `$${totalValue.toLocaleString()}`, icon: DollarSign, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/30' },
          { label: 'Low Stock SKU', value: lowStockCount, icon: Package, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/30' },
          { label: 'Base Catalog', value: products.length, icon: HardDrive, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/30' },
          { label: 'Categories', value: categories.length, icon: Tag, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/30' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left hover:shadow-xl transition-all">
            <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center shrink-0`}>
               <stat.icon size={28} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5 truncate">{stat.label}</p>
              <p className="text-xl md:text-2xl font-black dark:text-white leading-none truncate">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex-1">
        {activeTab === 'stock' && renderStockList()}
        {activeTab === 'categories' && (
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-xl border border-slate-100 dark:border-slate-800 animate-in fade-in slide-in-from-right-4">
             <h2 className="text-2xl font-black dark:text-white uppercase mb-8">Classification</h2>
             <div className="flex flex-wrap gap-4">
               {categories.map(c => (
                 <div key={c} className="px-6 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center gap-4 group">
                    <span className="font-black text-xs uppercase tracking-widest dark:text-white">{c}</span>
                    <button onClick={() => deleteCategory(c)} className="text-slate-400 hover:text-red-500 transition-colors">
                      <X size={16} />
                    </button>
                 </div>
               ))}
               <div className="flex gap-2">
                 <input 
                  type="text" 
                  placeholder="New Category..." 
                  className="px-4 py-3 bg-slate-100 dark:bg-slate-950 rounded-xl outline-none dark:text-white text-xs font-bold"
                  value={newCatName}
                  onChange={e => setNewCatName(e.target.value)}
                 />
                 <button onClick={() => { if(newCatName) {addCategory(newCatName); setNewCatName('');} }} className="p-3 bg-indigo-600 text-white rounded-xl">
                   <Plus size={20} />
                 </button>
               </div>
             </div>
          </div>
        )}
        {activeTab === 'adjustments' && (
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-x-auto custom-scrollbar">
             <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                   <tr className="bg-slate-50 dark:bg-slate-950 text-slate-500 text-[10px] font-black uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">
                      <th className="p-6">Timestamp</th>
                      <th className="p-6">Product</th>
                      <th className="p-6">Variant</th>
                      <th className="p-6">Reason</th>
                      <th className="p-6 text-right">Delta</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                   {adjustments.map(adj => (
                      <tr key={adj.id} className="hover:bg-slate-50 dark:hover:bg-indigo-950/20 transition-colors">
                         <td className="p-6 text-xs text-slate-500">{new Date(adj.timestamp).toLocaleString()}</td>
                         <td className="p-6 font-bold dark:text-white">{adj.productName}</td>
                         <td className="p-6 text-xs text-slate-400 font-bold uppercase">{adj.variantName || '-'}</td>
                         <td className="p-6 uppercase text-[10px] font-black text-indigo-500">{adj.reason}</td>
                         <td className={`p-6 text-right font-black ${adj.change > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                            {adj.change > 0 ? '+' : ''}{adj.change}
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
          </div>
        )}
      </div>

      {/* Stock Adjustment Modal */}
      {isAdjusting && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
           <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[3rem] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="p-10 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start bg-slate-50/50 dark:bg-slate-950/50">
                 <div>
                    <h3 className="text-2xl font-black dark:text-white leading-none mb-1 uppercase tracking-tighter">Update Stock</h3>
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">
                      {isAdjusting.variantId ? 'Adjusting Variant' : 'Adjusting Base Item'}
                    </p>
                 </div>
                 <button onClick={() => setIsAdjusting(null)} className="p-4 bg-white dark:bg-slate-800 rounded-full text-slate-400 hover:text-red-500 shadow-sm transition-all">
                    <XCircle size={28} />
                 </button>
              </div>
              <div className="p-10 space-y-8">
                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Quantity Adjustment</label>
                    <div className="flex items-center gap-4">
                       <button onClick={() => setAdjAmount(prev => prev - 1)} className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center text-slate-600 dark:text-white text-4xl font-black hover:bg-red-500 hover:text-white transition-all shadow-sm active:scale-90">-</button>
                       <input type="number" value={adjAmount} onChange={e => setAdjAmount(parseInt(e.target.value) || 0)} className="flex-1 h-20 bg-slate-50 dark:bg-slate-950 border-4 border-transparent focus:border-indigo-600 rounded-3xl outline-none dark:text-white text-center text-5xl font-black transition-all shadow-inner" />
                       <button onClick={() => setAdjAmount(prev => prev + 1)} className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center text-slate-600 dark:text-white text-4xl font-black hover:bg-emerald-500 hover:text-white transition-all shadow-sm active:scale-90">+</button>
                    </div>
                 </div>
                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Contextual Reason</label>
                    <select value={adjReason} onChange={e => setAdjReason(e.target.value as any)} className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-black uppercase text-xs tracking-widest transition-all appearance-none cursor-pointer">
                      <option value="Correction">Data Correction</option>
                      <option value="Damage">Damage / Spoilage</option>
                      <option value="Restock">Supply Intake</option>
                      <option value="Return">Guest Return</option>
                    </select>
                 </div>
              </div>
              <div className="p-10 bg-slate-50 dark:bg-slate-950/50 flex flex-col gap-4 border-t border-slate-100 dark:border-slate-800">
                <button onClick={handleManualAdjustment} className="w-full py-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[1.5rem] font-black text-sm uppercase tracking-widest shadow-2xl shadow-indigo-500/30 transition-all active:scale-95">Commit Level Change</button>
              </div>
           </div>
        </div>
      )}

      {/* Product Add/Edit Modal */}
      {isAddingProduct && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-2xl z-[100] flex items-center justify-center p-4 animate-in fade-in duration-500 overflow-y-auto">
           <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-[3rem] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col my-auto max-h-[95vh]">
              <div className="p-8 md:p-10 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-950/50">
                 <div>
                    <h2 className="text-3xl font-black dark:text-white tracking-tighter uppercase">
                       {editingProduct ? 'Update Entry' : 'New Listing'}
                    </h2>
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.3em] mt-1">Catalog Management System</p>
                 </div>
                 <button onClick={() => setIsAddingProduct(false)} className="p-4 bg-white dark:bg-slate-800 rounded-full text-slate-400 hover:text-red-500 shadow-sm transition-all">
                    <X size={28} />
                 </button>
              </div>
              
              <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-8 md:p-10 space-y-10 custom-scrollbar">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-8">
                       <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Identity Label</label>
                          <input required type="text" value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-bold transition-all shadow-inner" />
                       </div>
                       <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category Classification</label>
                          <select required value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-black uppercase text-xs tracking-widest appearance-none cursor-pointer shadow-inner">
                             <option value="">Select Level</option>
                             {categories.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                       </div>
                       <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-3">
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Base SKU</label>
                             <input required type="text" value={productForm.sku} onChange={e => setProductForm({...productForm, sku: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-bold transition-all shadow-inner" />
                          </div>
                          <div className="space-y-3">
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Base Price ($)</label>
                             <input required type="number" step="0.01" value={productForm.basePrice} onChange={e => setProductForm({...productForm, basePrice: parseFloat(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-black text-xl tracking-tighter transition-all shadow-inner" />
                          </div>
                       </div>
                       <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Image URL</label>
                          <div className="flex gap-4">
                             <div className="w-20 h-20 bg-slate-100 dark:bg-slate-950 rounded-[1.25rem] border-2 border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                                {productForm.image ? <img src={productForm.image} className="w-full h-full object-cover" /> : <ImageIcon size={32} className="text-slate-300" />}
                             </div>
                             <input type="url" value={productForm.image} onChange={e => setProductForm({...productForm, image: e.target.value})} className="flex-1 px-6 py-4 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-medium text-sm transition-all shadow-inner" placeholder="https://..." />
                          </div>
                       </div>
                       {(!productForm.variants || productForm.variants.length === 0) && (
                         <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Opening Stock (Base Item)</label>
                            <input required type="number" value={productForm.stock} onChange={e => setProductForm({...productForm, stock: parseInt(e.target.value)})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-black text-xl transition-all shadow-inner" />
                         </div>
                       )}
                    </div>

                    <div className="space-y-6">
                       <div className="flex items-center justify-between">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Product Variants</label>
                          <button type="button" onClick={addVariantToForm} className="flex items-center gap-2 text-xs font-black text-indigo-600 uppercase hover:underline">
                             <Plus size={14} /> Add Variant
                          </button>
                       </div>
                       
                       <div className="space-y-4">
                          {(productForm.variants || []).length === 0 ? (
                            <div className="p-12 text-center border-4 border-dashed border-slate-100 dark:border-slate-800 rounded-[2.5rem]">
                               <Layers className="mx-auto mb-4 text-slate-200" size={48} />
                               <p className="text-xs font-black text-slate-400 uppercase">Single Item Mode</p>
                               <p className="text-[10px] text-slate-300 mt-1 uppercase">Add variants for sizes, colors, etc.</p>
                            </div>
                          ) : (
                            (productForm.variants || []).map((v, idx) => (
                              <div key={v.id} className="p-6 bg-slate-50 dark:bg-slate-950/50 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-4 relative animate-in slide-in-from-right-2">
                                 <button type="button" onClick={() => removeVariantFromForm(v.id)} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-red-500 transition-colors">
                                    <Trash2 size={16} />
                                 </button>
                                 <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                       <label className="text-[8px] font-black text-slate-400 uppercase">Variant Name</label>
                                       <input required type="text" value={v.name} onChange={e => updateVariantInForm(v.id, { name: e.target.value })} className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold dark:text-white" placeholder="Large, Blue, etc." />
                                    </div>
                                    <div className="space-y-2">
                                       <label className="text-[8px] font-black text-slate-400 uppercase">Price ($)</label>
                                       <input required type="number" step="0.01" value={v.price} onChange={e => updateVariantInForm(v.id, { price: parseFloat(e.target.value) })} className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold dark:text-white" />
                                    </div>
                                 </div>
                                 <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                       <label className="text-[8px] font-black text-slate-400 uppercase">Initial Stock</label>
                                       <input required type="number" value={v.stock} onChange={e => updateVariantInForm(v.id, { stock: parseInt(e.target.value) })} className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold dark:text-white" />
                                    </div>
                                    <div className="space-y-2">
                                       <label className="text-[8px] font-black text-slate-400 uppercase">Variant SKU</label>
                                       <input type="text" value={v.sku} onChange={e => updateVariantInForm(v.id, { sku: e.target.value })} className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold dark:text-white" placeholder="Optional" />
                                    </div>
                                 </div>
                              </div>
                            ))
                          )}
                       </div>
                    </div>
                 </div>
              </form>
              
              <div className="p-8 md:p-10 bg-slate-50 dark:bg-slate-950/50 flex flex-col sm:flex-row gap-4 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setIsAddingProduct(false)} className="flex-1 py-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 font-black text-xs uppercase tracking-widest rounded-[1.5rem] transition-all shadow-sm">Discard</button>
                <button onClick={handleSaveProduct} className="flex-[2] py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-indigo-500/20 flex items-center justify-center gap-3 active:scale-95 transition-all">
                  <CheckCircle2 size={22} /> {editingProduct ? 'Commit Listing Update' : 'Finalize Catalog Entry'}
                </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default InventoryView;
