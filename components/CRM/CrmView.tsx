
import React, { useState } from 'react';
import { 
  Users, UserPlus, Search, Phone, Mail, Award, Edit2, 
  MapPin, Star, ChevronRight, X, Trash2, 
  ShoppingBag, Scan, CheckCircle2, AlertCircle, Info
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Customer } from '../../types';

const CrmView: React.FC = () => {
  const { customers, sales, addCustomer, removeCustomer } = useApp();
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  // New Customer State
  const [newCustomer, setNewCustomer] = useState<Partial<Customer>>({
    name: '', email: '', phone: '', address: '', notes: '', tier: 'Bronze', points: 0, history: [], joinedAt: new Date().toISOString()
  });

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.phone.includes(search) || 
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  const getCustomerSales = (customerId: string) => {
    return sales.filter(s => s.customerId === customerId);
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Platinum': return 'bg-indigo-600 text-white';
      case 'Gold': return 'bg-amber-500 text-white';
      case 'Silver': return 'bg-slate-400 text-white';
      default: return 'bg-orange-600 text-white';
    }
  };

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `CUST-${Date.now()}`;
    const customerToAdd: Customer = {
      ...newCustomer as Customer,
      id,
      joinedAt: new Date().toISOString(),
      history: []
    };
    addCustomer(customerToAdd);
    setIsAddingNew(false);
    setNewCustomer({ name: '', email: '', phone: '', address: '', notes: '', tier: 'Bronze', points: 0 });
  };

  const CustomerDetails = ({ customer }: { customer: Customer }) => {
    const customerSales = getCustomerSales(customer.id);
    const totalSpent = customerSales.reduce((acc, s) => acc + s.total, 0);

    return (
      <div className="fixed md:absolute inset-y-0 right-0 w-full md:w-[480px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col z-[100] animate-in slide-in-from-right duration-300">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-[1.25rem] bg-indigo-600 flex items-center justify-center text-white text-xl font-black shadow-lg">
              {customer.name[0]}
            </div>
            <div>
              <h2 className="text-lg font-black dark:text-white uppercase tracking-tighter">{customer.name}</h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ID: {customer.id}</p>
            </div>
          </div>
          <button onClick={() => setSelectedCustomer(null)} className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm text-slate-400 hover:text-red-500 transition-all">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-10 custom-scrollbar">
          {/* Points Card */}
          <div className={`p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group ${getTierColor(customer.tier)}`}>
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-150 transition-transform duration-1000">
              <Award size={140} />
            </div>
            <div className="relative z-10 flex flex-col justify-between h-44">
              <div className="flex justify-between items-start">
                <div className="px-4 py-1.5 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-md">
                  Since {new Date(customer.joinedAt).getFullYear()}
                </div>
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <Scan size={24} />
                </div>
              </div>
              <div>
                <p className="text-[10px] opacity-70 uppercase font-black tracking-widest mb-1">Available Points</p>
                <h3 className="text-5xl font-black tracking-tighter leading-none">{customer.points.toLocaleString()}</h3>
              </div>
              <p className="font-black text-sm uppercase tracking-[0.2em]">{customer.tier} LEVEL</p>
            </div>
          </div>

          <div className="space-y-4">
             <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] px-2 flex items-center gap-2">
               <Info size={14} /> Profile Intelligence
             </h4>
             <div className="grid grid-cols-1 gap-4">
               {[
                 { icon: Phone, label: 'Contact Line', value: customer.phone },
                 { icon: Mail, label: 'Email Endpoint', value: customer.email },
                 { icon: MapPin, label: 'Primary Location', value: customer.address || 'Unspecified' }
               ].map((item, i) => (
                 <div key={i} className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] flex items-center gap-4 group transition-all hover:bg-white dark:hover:bg-slate-800 border border-transparent hover:border-indigo-100 dark:hover:border-indigo-900/50">
                   <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center text-indigo-500 shadow-sm">
                     <item.icon size={22} />
                   </div>
                   <div className="min-w-0 flex-1">
                     <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{item.label}</p>
                     <p className="font-bold dark:text-white truncate">{item.value}</p>
                   </div>
                 </div>
               ))}
             </div>
          </div>

          {/* Spending Stats */}
          <div className="grid grid-cols-2 gap-4">
             <div className="p-8 bg-slate-950 text-white rounded-[2.5rem] shadow-xl">
               <p className="text-[8px] opacity-40 font-black uppercase tracking-widest mb-2">Lifetime Value</p>
               <h3 className="text-2xl font-black tracking-tighter">${totalSpent.toFixed(2)}</h3>
             </div>
             <div className="p-8 bg-indigo-600 text-white rounded-[2.5rem] shadow-xl">
               <p className="text-[8px] opacity-60 font-black uppercase tracking-widest mb-2">Total Visits</p>
               <h3 className="text-2xl font-black tracking-tighter">{customerSales.length} Orders</h3>
             </div>
          </div>

          {/* Purchase Log */}
          <div className="space-y-6">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] px-2">History Log</h4>
            <div className="space-y-4">
              {customerSales.length > 0 ? (
                customerSales.map((sale) => (
                  <div key={sale.id} className="p-6 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-[2rem] hover:shadow-xl transition-all group overflow-hidden">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600">
                          <ShoppingBag size={22} />
                        </div>
                        <div>
                          <p className="font-black dark:text-white uppercase text-sm tracking-tight">Order #{sale.id.slice(-6)}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">{new Date(sale.timestamp).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-xl text-emerald-500 tracking-tighter leading-none">${sale.total.toFixed(2)}</p>
                        <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest mt-1">{sale.paymentMethod}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-16 text-center bg-slate-50 dark:bg-slate-800/50 rounded-[3rem] border-4 border-dashed border-slate-100 dark:border-slate-800">
                  <AlertCircle size={48} className="mx-auto mb-4 text-slate-200 dark:text-slate-700" />
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">No Activity Recorded</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-8 bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 flex flex-col gap-4">
          <button className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-indigo-500/20 flex items-center justify-center gap-3 transition-all active:scale-95">
            <Edit2 size={18} /> Update Relationship
          </button>
          <button 
            onClick={() => setShowDeleteConfirm(customer.id)}
            className="w-full py-4 text-red-500 hover:text-red-600 font-black text-[10px] uppercase tracking-widest transition-colors"
          >
            Terminal Deletion
          </button>
        </div>

        {showDeleteConfirm && (
          <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-2xl z-[110] flex items-center justify-center p-8 text-center animate-in fade-in duration-500">
            <div className="max-w-xs space-y-8">
              <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mx-auto text-red-500 shadow-[0_0_50px_rgba(239,68,68,0.2)] border-2 border-red-500/20">
                <Trash2 size={48} />
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-black text-white uppercase tracking-tighter leading-none">Destroy Record?</h3>
                <p className="text-xs text-slate-400 font-bold leading-relaxed uppercase tracking-wide">Permanently remove <b>{customer.name}</b>? This protocol is irreversible.</p>
              </div>
              <div className="flex flex-col gap-4">
                <button 
                  onClick={() => {
                    removeCustomer(showDeleteConfirm);
                    setSelectedCustomer(null);
                    setShowDeleteConfirm(null);
                  }}
                  className="w-full py-6 bg-red-600 text-white font-black text-xs uppercase tracking-widest rounded-[1.5rem] shadow-2xl shadow-red-500/30 active:scale-95 transition-all"
                >
                  Initiate Deletion
                </button>
                <button 
                  onClick={() => setShowDeleteConfirm(null)}
                  className="w-full py-4 text-slate-500 hover:text-white font-black text-[10px] uppercase tracking-[0.2em] transition-all"
                >
                  Abort Protocol
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 flex flex-col h-full bg-slate-50 dark:bg-slate-950 transition-colors relative overflow-hidden pb-32 md:pb-8">
      {/* Header - Mobile Stacked */}
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-8 z-10 animate-in fade-in duration-700">
        <div>
          <h1 className="text-4xl md:text-5xl font-black dark:text-white tracking-tighter uppercase leading-none">CRM Hub</h1>
          <p className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase tracking-[0.3em] mt-2">Intelligence & Loyalty Matrix</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="flex bg-white dark:bg-slate-900 px-8 py-4 rounded-[1.5rem] border border-slate-100 dark:border-slate-800 shadow-xl items-center gap-8">
             <div className="text-center min-w-[80px]">
               <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Audience</p>
               <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400 leading-none">{customers.length}</p>
             </div>
             <div className="w-px h-10 bg-slate-100 dark:bg-slate-800" />
             <div className="text-center min-w-[80px]">
               <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">VIP Core</p>
               <p className="text-2xl font-black text-amber-500 leading-none">{customers.filter(c => c.tier === 'Platinum').length}</p>
             </div>
          </div>
          <button 
            onClick={() => setIsAddingNew(true)}
            className="flex items-center justify-center gap-3 px-10 py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-indigo-500/20 active:scale-95 group transition-all"
          >
            <UserPlus size={22} className="group-hover:rotate-12 transition-transform" />
            <span>Enroll Guest</span>
          </button>
        </div>
      </header>

      {/* Search - Mobile Optimized Padding */}
      <div className="relative animate-in slide-in-from-top-4 duration-1000 z-10">
        <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400">
          <Search size={24} />
        </div>
        <input 
          type="text" 
          placeholder="Filter by name, phone, or scan card..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-16 pr-8 py-5 md:py-6 bg-white dark:bg-slate-900 border-2 border-transparent focus:border-indigo-600 rounded-[1.5rem] md:rounded-[2rem] outline-none dark:text-white shadow-2xl shadow-slate-200/50 dark:shadow-none transition-all text-sm md:text-lg font-black placeholder:text-slate-400"
        />
        <div className="absolute right-6 top-1/2 -translate-y-1/2 hidden md:block">
           <button className="px-6 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-400 hover:text-indigo-600 transition-all flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
             <Scan size={18} />
             Scanner Active
           </button>
        </div>
      </div>

      {/* Database Container - Mobile Scrollable */}
      <div className="flex-1 bg-white dark:bg-slate-900 rounded-[2rem] md:rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col animate-in fade-in duration-500 z-10">
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {/* Desktop Table - Hidden on Mobile */}
          <table className="w-full text-left border-collapse hidden md:table">
            <thead className="sticky top-0 bg-slate-50/90 dark:bg-slate-950/90 backdrop-blur-xl z-20 text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="p-8">Identity Record</th>
                <th className="p-8">Matrix Coordinates</th>
                <th className="p-8">Loyalty Velocity</th>
                <th className="p-8 text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredCustomers.map(c => (
                <tr 
                  key={c.id} 
                  onClick={() => setSelectedCustomer(c)}
                  className="hover:bg-indigo-50/20 dark:hover:bg-indigo-900/10 transition-all cursor-pointer group"
                >
                  <td className="p-8">
                    <div className="flex items-center gap-6">
                      <div className="relative shrink-0">
                        <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-transparent group-hover:border-indigo-600 flex items-center justify-center text-indigo-600 text-2xl font-black shadow-sm group-hover:rotate-6 transition-all duration-500">
                          {c.name[0]}
                        </div>
                        <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-4 border-white dark:border-slate-900 ${getTierColor(c.tier)}`} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-black text-xl dark:text-white group-hover:text-indigo-600 transition-colors tracking-tighter truncate uppercase">{c.name}</p>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Ref: {c.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-8">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3 text-xs font-black text-slate-600 dark:text-slate-300">
                        <Phone size={14} className="text-indigo-500" />
                        {c.phone}
                      </div>
                      <div className="flex items-center gap-3 text-xs font-bold text-slate-400 truncate">
                        <Mail size={14} />
                        {c.email}
                      </div>
                    </div>
                  </td>
                  <td className="p-8">
                    <div className="flex items-center gap-8">
                      <div className="flex-1 max-w-[200px]">
                        <div className="flex justify-between text-[8px] font-black uppercase mb-2 tracking-widest">
                          <span className="text-slate-400">Accrued Capital</span>
                          <span className="text-indigo-600">{c.points.toLocaleString()} PTS</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
                          <div 
                            className="h-full bg-indigo-600 shadow-[0_0_12px_rgba(79,70,229,0.5)] transition-all duration-1000" 
                            style={{ width: `${Math.min(100, (c.points / 2000) * 100)}%` }}
                          />
                        </div>
                      </div>
                      <div className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shrink-0 ${getTierColor(c.tier)} shadow-lg`}>
                        {c.tier}
                      </div>
                    </div>
                  </td>
                  <td className="p-8 text-right">
                    <button className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400 group-hover:text-indigo-600 group-hover:scale-110 transition-all">
                      <ChevronRight size={24} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Mobile Card Layout - Visible on Phones */}
          <div className="md:hidden p-4 space-y-4">
            {filteredCustomers.map(c => (
              <button 
                key={c.id} 
                onClick={() => setSelectedCustomer(c)}
                className="w-full p-6 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-[2rem] text-left shadow-sm active:scale-[0.98] transition-all flex justify-between items-center"
              >
                <div className="flex items-center gap-4 min-w-0">
                   <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black shrink-0 ${getTierColor(c.tier)} shadow-xl`}>
                     {c.name[0]}
                   </div>
                   <div className="min-w-0">
                     <p className="font-black dark:text-white uppercase truncate tracking-tighter">{c.name}</p>
                     <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{c.tier} Member • {c.points} PTS</p>
                   </div>
                </div>
                <ChevronRight size={24} className="text-slate-300" />
              </button>
            ))}
          </div>

          {filteredCustomers.length === 0 && (
            <div className="flex flex-col items-center justify-center py-40 text-slate-200 dark:text-slate-800">
              <Users size={80} className="mb-6 opacity-20" />
              <h3 className="text-2xl font-black uppercase tracking-[0.2em]">Zero Results</h3>
              <p className="text-xs font-bold uppercase tracking-widest mt-2">Adjust your intelligence parameters</p>
            </div>
          )}
        </div>
      </div>

      {/* Overlay & Detail Logic */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-50 transition-all animate-in fade-in" onClick={() => setSelectedCustomer(null)} />
      )}
      {selectedCustomer && <CustomerDetails customer={selectedCustomer} />}
      
      {/* Modal - Add New Customer */}
      {isAddingNew && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-2xl z-[150] flex items-center justify-center p-4 md:p-6 overflow-y-auto animate-in zoom-in-95 duration-500">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col my-auto max-h-[95vh]">
            <div className="p-8 md:p-10 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50">
              <div>
                <h2 className="text-3xl font-black dark:text-white tracking-tighter uppercase leading-none">Enroll Guest</h2>
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.3em] mt-1">Expanding Audience Coverage</p>
              </div>
              <button onClick={() => setIsAddingNew(false)} className="p-4 bg-white dark:bg-slate-800 rounded-full text-slate-400 hover:text-red-500 transition-all shadow-sm">
                <X size={28} />
              </button>
            </div>
            
            <form onSubmit={handleAddCustomer} className="flex-1 overflow-y-auto p-8 md:p-10 space-y-8 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Identity Label</label>
                  <input 
                    required
                    type="text" 
                    placeholder="FULL NAME..."
                    value={newCustomer.name}
                    onChange={e => setNewCustomer({...newCustomer, name: e.target.value})}
                    className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-black transition-all shadow-inner"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Coordinate (Phone)</label>
                  <input 
                    required
                    type="tel" 
                    placeholder="+1 000-0000..."
                    value={newCustomer.phone}
                    onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})}
                    className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-black transition-all shadow-inner"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Matrix Endpoint (Email)</label>
                <input 
                  required
                  type="email" 
                  placeholder="GUEST@TERMINAL.COM..."
                  value={newCustomer.email}
                  onChange={e => setNewCustomer({...newCustomer, email: e.target.value})}
                  className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-black transition-all shadow-inner"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Residential Sector</label>
                <input 
                  type="text" 
                  placeholder="STREET, SECTOR, ZIP..."
                  value={newCustomer.address}
                  onChange={e => setNewCustomer({...newCustomer, address: e.target.value})}
                  className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-black transition-all shadow-inner"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Initial Classification</label>
                  <select 
                    value={newCustomer.tier}
                    onChange={e => setNewCustomer({...newCustomer, tier: e.target.value as any})}
                    className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-black uppercase text-xs tracking-widest appearance-none cursor-pointer shadow-inner"
                  >
                    <option value="Bronze">Bronze Clearance</option>
                    <option value="Silver">Silver Clearance</option>
                    <option value="Gold">Gold Clearance</option>
                    <option value="Platinum">Platinum Clearance</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Grant Credits (Points)</label>
                  <input 
                    type="number" 
                    value={newCustomer.points}
                    onChange={e => setNewCustomer({...newCustomer, points: parseInt(e.target.value)})}
                    className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-black transition-all shadow-inner"
                  />
                </div>
              </div>
            </form>

            <div className="p-8 md:p-10 bg-slate-50 dark:bg-slate-950/50 flex flex-col sm:flex-row gap-4 border-t border-slate-100 dark:border-slate-800">
              <button 
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="flex-1 py-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 font-black text-xs uppercase tracking-widest rounded-[1.5rem] transition-all hover:bg-slate-100"
              >
                Cancel Protocol
              </button>
              <button 
                onClick={handleAddCustomer}
                className="flex-[2] py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-indigo-500/20 flex items-center justify-center gap-3 transition-all active:scale-95"
              >
                <CheckCircle2 size={22} />
                Finalize Enrollment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CrmView;
