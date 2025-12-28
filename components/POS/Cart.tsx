
import React, { useState } from 'react';
import { Trash2, Plus, Minus, CreditCard, Banknote, ShoppingBag, Utensils, Truck, Tag, X, Star, Users, Percent } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DiningOption } from '../../types';

const Cart: React.FC = () => {
  const { cart, updateCartQty, updateCartItemDiscount, removeFromCart, clearCart, completeSale, customers, settings } = useApp();
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | undefined>();
  const [diningOption, setDiningOption] = useState<DiningOption>(DiningOption.DINE_IN);
  const [orderDiscount, setOrderDiscount] = useState(0);
  const [activeDiscountItem, setActiveDiscountItem] = useState<{ id: string; current: number } | null>(null);

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

  const subtotal = cart.reduce((sum, item) => {
    const effectivePrice = Math.max(0, item.price - (item.discount || 0));
    return sum + (effectivePrice * item.quantity);
  }, 0);
  
  const tax = subtotal * settings.taxRate;
  const total = Math.max(0, subtotal + tax - orderDiscount);

  const applyItemDiscount = (amount: number) => {
    if (activeDiscountItem) {
      updateCartItemDiscount(activeDiscountItem.id, amount);
      setActiveDiscountItem(null);
    }
  };

  return (
    <div className="w-full flex flex-col h-full bg-white dark:bg-slate-900 lg:border-l lg:border-slate-200 lg:dark:border-slate-800 shadow-2xl z-20">
      <div className="hidden lg:flex p-6 border-b border-slate-100 dark:border-slate-800 items-center justify-between bg-slate-50/30 dark:bg-slate-950/30">
        <h2 className="text-xl font-black dark:text-white flex items-center gap-2 uppercase tracking-tight">
          Current Cart
          <span className="text-[10px] px-2.5 py-1 bg-indigo-600 text-white font-black rounded-full shadow-lg shadow-indigo-500/20">
            {cart.length}
          </span>
        </h2>
        <button onClick={clearCart} className="p-3 text-slate-400 hover:text-red-500 transition-all">
          <Trash2 size={20} />
        </button>
      </div>

      <div className="p-4 bg-slate-50/50 dark:bg-slate-950/30 border-b border-slate-100 dark:border-slate-800">
        <div className="flex bg-white dark:bg-slate-900 rounded-[1.25rem] p-1.5 border border-slate-100 dark:border-slate-800 shadow-sm">
          {[
            { id: DiningOption.DINE_IN, icon: Utensils },
            { id: DiningOption.TAKEAWAY, icon: ShoppingBag },
            { id: DiningOption.DELIVERY, icon: Truck },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setDiningOption(opt.id)}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 rounded-xl transition-all ${
                diningOption === opt.id
                  ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/30 scale-[1.02]'
                  : 'text-slate-400 hover:text-indigo-600 dark:hover:text-slate-200'
              }`}
            >
              <opt.icon size={18} />
              <span className="text-[8px] font-black uppercase tracking-widest">{opt.id}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-700 space-y-4 text-center">
            <ShoppingBag size={48} className="animate-pulse" />
            <p className="text-xs font-black uppercase tracking-[0.3em]">Empty Matrix</p>
          </div>
        ) : (
          cart.map((item) => {
            const effectivePrice = Math.max(0, item.price - (item.discount || 0));
            return (
              <div key={item.id} className="flex gap-4 group animate-in slide-in-from-right-4">
                <div className="flex-1 min-w-0">
                  <h4 className="font-black text-slate-800 dark:text-slate-100 truncate uppercase text-sm">{item.name}</h4>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {item.variant && <span className="text-[8px] font-black uppercase bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-500">{item.variant.name}</span>}
                    {item.discount && item.discount > 0 && (
                      <span className="text-[8px] font-black uppercase bg-emerald-100 text-emerald-600 px-1.5 py-0.5 rounded">-${item.discount.toFixed(2)} Off</span>
                    )}
                  </div>
                  <div className="mt-2">
                    {item.discount && item.discount > 0 ? (
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-black text-emerald-500">${(effectivePrice * item.quantity).toFixed(2)}</span>
                        <span className="text-[10px] text-slate-400 line-through">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ) : (
                      <p className="text-lg font-black text-indigo-600 dark:text-indigo-400">${(item.price * item.quantity).toFixed(2)}</p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                    <button onClick={() => updateCartQty(item.id, -1)} className="w-8 h-8 bg-white dark:bg-slate-700 rounded-lg flex items-center justify-center text-slate-400 active:scale-90"><Minus size={12} strokeWidth={3} /></button>
                    <span className="w-6 text-center text-xs font-black dark:text-white">{item.quantity}</span>
                    <button onClick={() => updateCartQty(item.id, 1)} className="w-8 h-8 bg-white dark:bg-slate-700 rounded-lg flex items-center justify-center text-slate-400 active:scale-90"><Plus size={12} strokeWidth={3} /></button>
                  </div>
                  <div className="flex gap-1">
                    <button 
                      onClick={() => setActiveDiscountItem({ id: item.id, current: item.discount || 0 })}
                      className={`p-2 rounded-xl transition-all ${item.discount && item.discount > 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-50 dark:bg-slate-800 text-slate-400'}`}
                    >
                      <Tag size={16} />
                    </button>
                    <button onClick={() => removeFromCart(item.id)} className="p-2 text-slate-400 hover:text-red-500 transition-all">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Item-Specific Discount Interface */}
      {activeDiscountItem && (
        <div className="absolute inset-0 z-50 bg-slate-950/40 backdrop-blur-sm flex items-end justify-center animate-in slide-in-from-bottom-full">
           <div className="bg-white dark:bg-slate-900 w-full p-6 rounded-t-[2.5rem] border-t border-slate-100 dark:border-slate-800 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-black text-lg dark:text-white uppercase">Item Discount</h3>
                <button onClick={() => setActiveDiscountItem(null)} className="p-2 text-slate-400"><X size={24} /></button>
              </div>
              <div className="grid grid-cols-4 gap-3 mb-6">
                {[0.5, 1, 2, 5].map(amt => (
                  <button 
                    key={amt} 
                    onClick={() => applyItemDiscount(amt)}
                    className="py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl font-black text-xs uppercase hover:bg-indigo-600 hover:text-white transition-all"
                  >
                    ${amt}
                  </button>
                ))}
              </div>
              <div className="relative group mb-6">
                <Tag size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="number" 
                  step="0.01"
                  placeholder="Custom Markdown..." 
                  defaultValue={activeDiscountItem.current || ''}
                  onKeyDown={e => { if(e.key === 'Enter') applyItemDiscount(parseFloat((e.target as HTMLInputElement).value) || 0) }}
                  className="w-full pl-12 pr-4 py-4 bg-slate-100 dark:bg-slate-950 rounded-2xl outline-none font-black text-sm"
                />
              </div>
              <button onClick={() => applyItemDiscount(0)} className="w-full py-4 text-red-500 font-black text-[10px] uppercase tracking-widest">Clear Markdown</button>
           </div>
        </div>
      )}

      <div className="p-6 md:p-8 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 space-y-6">
        <div className="space-y-3">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
            <span>Subtotal</span>
            <span className="text-slate-800 dark:text-slate-100">${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
            <span>Sales Tax ({(settings.taxRate * 100).toFixed(0)}%)</span>
            <span className="text-slate-800 dark:text-slate-100">${tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-end pt-4 border-t-2 border-slate-100 dark:border-slate-800">
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Grand Total</span>
            <span className="text-4xl font-black dark:text-white tracking-tighter">${total.toFixed(2)}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button 
            disabled={cart.length === 0}
            onClick={() => completeSale('cash', diningOption)}
            className="group flex flex-col items-center gap-2 p-4 bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-[1.5rem] hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-all disabled:opacity-30 active:scale-95"
          >
            <Banknote size={28} className="text-emerald-500" />
            <span className="text-[10px] font-black text-slate-500 uppercase">Cash</span>
          </button>
          <button 
            disabled={cart.length === 0}
            onClick={() => completeSale('card', diningOption)}
            className="group flex flex-col items-center gap-2 p-4 bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-[1.5rem] hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-all disabled:opacity-30 active:scale-95"
          >
            <CreditCard size={28} className="text-indigo-500" />
            <span className="text-[10px] font-black text-slate-500 uppercase">Card</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
