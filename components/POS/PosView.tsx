
import React, { useState, useMemo } from 'react';
import { 
  Search, Camera, ChevronRight, ShoppingCart, LayoutGrid, List, X, Layers, 
  Plus, Scan, Wifi, WifiOff, Star, Settings2, ArrowDownAZ, ArrowDown01, 
  ArrowUp01, BarChart2 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product, Variant } from '../../types';
import Cart from './Cart';

type SortOption = 'name' | 'price-asc' | 'price-desc' | 'stock-low';

const PosView: React.FC = () => {
  const { products, categories, addToCart, cart, isOffline, settings, toggleFavorite } = useApp();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | 'All' | 'Favorites'>('All');
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeProductForVariant, setActiveProductForVariant] = useState<Product | null>(null);

  const displayCategories = useMemo(() => {
    const hasFavorites = products.some(p => p.isFavorite);
    return hasFavorites ? ['Favorites', 'All', ...categories] : ['All', ...categories];
  }, [products, categories]);

  const sortedAndFilteredProducts = useMemo(() => {
    let items = products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === 'All' 
        ? true 
        : selectedCategory === 'Favorites' 
          ? p.isFavorite 
          : p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });

    return items.sort((a, b) => {
      switch (sortBy) {
        case 'name': return a.name.localeCompare(b.name);
        case 'price-asc': return a.basePrice - b.basePrice;
        case 'price-desc': return b.basePrice - a.basePrice;
        case 'stock-low': return a.stock - b.stock;
        default: return 0;
      }
    });
  }, [products, search, selectedCategory, sortBy]);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleProductClick = (product: Product) => {
    if (product.variants && product.variants.length > 0) {
      setActiveProductForVariant(product);
    } else {
      addToCart(product);
    }
  };

  return (
    <div className="flex h-full overflow-hidden bg-slate-50 dark:bg-slate-950 relative">
      <div className="flex-1 flex flex-col p-4 md:p-6 lg:p-8 space-y-4 md:space-y-6 lg:space-y-8 overflow-hidden">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="animate-in fade-in slide-in-from-left-4">
            <h1 className="text-3xl font-black dark:text-white tracking-tight leading-none uppercase truncate max-w-[200px] md:max-w-none">
              {settings.terminalName}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span className={`w-2 h-2 rounded-full ${isOffline ? 'bg-red-500' : 'bg-emerald-500 animate-pulse'}`}></span>
              <p className="text-slate-500 dark:text-slate-400 font-bold text-[10px] uppercase tracking-widest flex items-center gap-1">
                {isOffline ? <WifiOff size={12} /> : <Wifi size={12} />}
                {isOffline ? 'Local Mode' : 'Online Sync'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64 lg:w-80 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
              <input 
                type="text" 
                placeholder="Find item or SKU..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-12 py-4 bg-white dark:bg-slate-900 border-2 border-transparent focus:border-indigo-600 rounded-[1.25rem] outline-none dark:text-white shadow-xl shadow-slate-200/50 dark:shadow-none transition-all text-sm font-bold"
              />
            </div>
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="p-3.5 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 text-slate-400 hover:text-indigo-600 transition-all active:scale-95"
            >
              <Settings2 size={24} />
            </button>
          </div>
        </header>

        {/* Categories Bar */}
        <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide snap-x">
          {displayCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat as any)}
              className={`px-8 py-4 rounded-[1.25rem] whitespace-nowrap text-[10px] font-black uppercase tracking-[0.2em] transition-all snap-start flex items-center gap-2 ${
                selectedCategory === cat 
                  ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/30 scale-105' 
                  : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800 hover:border-indigo-200 shadow-sm'
              }`}
            >
              {cat === 'Favorites' && <Star size={14} className={selectedCategory === 'Favorites' ? 'fill-white' : 'fill-amber-500 text-amber-500'} />}
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid/List Container */}
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar pb-24 md:pb-6">
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 lg:gap-8">
              {sortedAndFilteredProducts.map((product) => (
                <div key={product.id} className="group relative animate-in fade-in zoom-in-95 duration-500">
                  <button
                    onClick={() => handleProductClick(product)}
                    className="w-full h-full flex flex-col bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 overflow-hidden hover:shadow-2xl hover:shadow-indigo-500/20 hover:-translate-y-1 transition-all text-left"
                  >
                    <div className="aspect-square w-full overflow-hidden relative">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute top-3 right-3">
                        <div className="px-2 py-1 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md rounded-xl text-[10px] font-black text-indigo-600 dark:text-indigo-400 shadow-xl uppercase tracking-widest">
                          ${product.basePrice.toFixed(2)}
                        </div>
                      </div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-tight">
                          {product.name}
                        </h3>
                        <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-1">{product.sku}</p>
                      </div>
                    </div>
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(product.id);
                    }}
                    className={`absolute top-2 left-2 p-2 rounded-xl backdrop-blur-md transition-all z-10 ${
                      product.isFavorite 
                        ? 'bg-amber-500 text-white shadow-lg' 
                        : 'bg-black/20 text-white opacity-0 group-hover:opacity-100 hover:bg-black/40'
                    }`}
                  >
                    <Star size={16} fill={product.isFavorite ? 'currentColor' : 'none'} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {sortedAndFilteredProducts.map((product) => (
                <div key={product.id} className="relative group flex items-center gap-2">
                   <button 
                    onClick={() => toggleFavorite(product.id)}
                    className={`p-2 rounded-xl transition-all ${
                      product.isFavorite ? 'text-amber-500' : 'text-slate-300 hover:text-amber-400'
                    }`}
                  >
                    <Star size={20} fill={product.isFavorite ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    onClick={() => handleProductClick(product)}
                    className="flex-1 group flex items-center bg-white dark:bg-slate-900 p-3 rounded-[1.25rem] border border-slate-100 dark:border-slate-800 hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-500/10 transition-all text-left"
                  >
                    <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="ml-4 flex-1">
                      <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 truncate">{product.name}</h3>
                      <p className="text-[8px] text-slate-400 font-bold uppercase">{product.sku}</p>
                    </div>
                    <p className="text-lg font-black dark:text-white ml-4">${product.basePrice.toFixed(2)}</p>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* POS Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-[150] flex items-end sm:items-center justify-center p-0 sm:p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-md" onClick={() => setIsSettingsOpen(false)} />
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-lg rounded-t-[2rem] sm:rounded-[2rem] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-950/50">
               <h3 className="text-xl font-black dark:text-white uppercase tracking-tighter">POS Interface Config</h3>
               <button onClick={() => setIsSettingsOpen(false)} className="p-2 text-slate-400"><X size={24} /></button>
            </div>
            <div className="p-8 space-y-8">
               <div className="space-y-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Layout Logic</p>
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => setViewMode('grid')}
                      className={`flex flex-col items-center gap-3 p-6 rounded-3xl border-2 transition-all ${viewMode === 'grid' ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600' : 'border-slate-100 dark:border-slate-800 text-slate-400'}`}
                    >
                      <LayoutGrid size={28} />
                      <span className="text-xs font-black uppercase">Standard Grid</span>
                    </button>
                    <button 
                      onClick={() => setViewMode('list')}
                      className={`flex flex-col items-center gap-3 p-6 rounded-3xl border-2 transition-all ${viewMode === 'list' ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600' : 'border-slate-100 dark:border-slate-800 text-slate-400'}`}
                    >
                      <List size={28} />
                      <span className="text-xs font-black uppercase">Compact List</span>
                    </button>
                  </div>
               </div>

               <div className="space-y-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sorting Sequence</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'name', label: 'Alphabetical', icon: ArrowDownAZ },
                      { id: 'price-asc', label: 'Price (Low-High)', icon: ArrowDown01 },
                      { id: 'price-desc', label: 'Price (High-Low)', icon: ArrowUp01 },
                      { id: 'stock-low', label: 'Stock Critical', icon: BarChart2 },
                    ].map((opt) => (
                      <button 
                        key={opt.id}
                        onClick={() => setSortBy(opt.id as SortOption)}
                        className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all text-left ${sortBy === opt.id ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600' : 'border-slate-100 dark:border-slate-800 text-slate-400'}`}
                      >
                        <opt.icon size={18} />
                        <span className="text-[10px] font-black uppercase">{opt.label}</span>
                      </button>
                    ))}
                  </div>
               </div>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800">
               <button onClick={() => setIsSettingsOpen(false)} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest">Apply Configuration</button>
            </div>
          </div>
        </div>
      )}

      {/* Variant Selection Modal */}
      {activeProductForVariant && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2rem] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
             <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <h3 className="text-xl font-black dark:text-white uppercase">{activeProductForVariant.name} Options</h3>
                <button onClick={() => setActiveProductForVariant(null)} className="p-2 text-slate-400 hover:text-red-500"><X size={24} /></button>
             </div>
             <div className="p-6 space-y-3">
                {activeProductForVariant.variants?.map((v) => (
                  <button 
                    key={v.id}
                    onClick={() => {
                      addToCart(activeProductForVariant, v);
                      setActiveProductForVariant(null);
                    }}
                    className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950/50 border-2 border-transparent hover:border-indigo-600 rounded-2xl transition-all disabled:opacity-30"
                    disabled={v.stock <= 0}
                  >
                    <span className="font-black text-sm uppercase dark:text-white">{v.name}</span>
                    <span className="text-lg font-black dark:text-white">${v.price.toFixed(2)}</span>
                  </button>
                ))}
             </div>
          </div>
        </div>
      )}

      {/* Side Cart (Desktop) / FAB (Mobile) */}
      <div className="hidden lg:block w-[400px]">
        <Cart />
      </div>

      <button 
        onClick={() => setIsMobileCartOpen(true)}
        className="lg:hidden fixed bottom-6 right-6 w-16 h-16 bg-indigo-600 text-white rounded-full shadow-2xl flex items-center justify-center z-50 group"
      >
        <ShoppingCart size={28} />
        {cartCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center border-4 border-slate-50 dark:border-slate-950">
            {cartCount}
          </span>
        )}
      </button>

      {/* Mobile Cart Overlay */}
      {isMobileCartOpen && (
        <div className="lg:hidden fixed inset-0 z-[70] animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsMobileCartOpen(false)} />
          <div className="absolute inset-y-0 right-0 w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl animate-in slide-in-from-right duration-500 flex flex-col">
               <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-950/50">
                  <h2 className="font-black text-xl dark:text-white uppercase tracking-tighter">Review Order</h2>
                  <button onClick={() => setIsMobileCartOpen(false)} className="p-3 text-slate-400"><X size={24} /></button>
               </div>
               <div className="flex-1 overflow-hidden">
                 <Cart />
               </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PosView;
