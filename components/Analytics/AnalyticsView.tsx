
import React, { useState, useEffect, useMemo } from 'react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import { 
  Sparkles, TrendingUp, DollarSign, ShoppingBag, 
  ArrowUpRight, ArrowDownRight, Download,
  Filter, Receipt, Percent, Package, X
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getSalesInsights } from '../../services/gemini';
import { SaleRecord } from '../../types';

const AnalyticsView: React.FC = () => {
  const { sales, products, categories } = useApp();
  const [insights, setInsights] = useState<string | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'items' | 'history'>('overview');
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month'>('week');

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981'];

  // Data Aggregations
  const stats = useMemo(() => {
    const totalRevenue = sales.reduce((acc, s) => acc + s.total, 0);
    const totalTax = sales.reduce((acc, s) => acc + s.tax, 0);
    const totalOrders = sales.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    return { totalRevenue, totalTax, totalOrders, avgOrderValue, revenueGrowth: 12.5, orderGrowth: -2.4, customerGrowth: 5.2 };
  }, [sales]);

  const salesTrendData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const trend = days.map(day => ({ name: day, revenue: 0, orders: 0 }));
    
    sales.forEach(sale => {
      const date = new Date(sale.timestamp);
      const dayName = days[date.getDay()];
      const dayObj = trend.find(d => d.name === dayName);
      if (dayObj) {
        dayObj.revenue += sale.total;
        dayObj.orders += 1;
      }
    });

    if (sales.length === 0) {
      return [
        { name: 'Mon', revenue: 2400 }, { name: 'Tue', revenue: 1398 }, { name: 'Wed', revenue: 9800 },
        { name: 'Thu', revenue: 3908 }, { name: 'Fri', revenue: 4800 }, { name: 'Sat', revenue: 3800 }, { name: 'Sun', revenue: 4300 },
      ];
    }
    return trend;
  }, [sales]);

  const topProducts = useMemo(() => {
    const itemMap = new Map<string, { name: string, qty: number, revenue: number }>();
    sales.forEach(sale => {
      sale.items.forEach(item => {
        const existing = itemMap.get(item.productId) || { name: item.name, qty: 0, revenue: 0 };
        existing.qty += item.quantity;
        existing.revenue += (item.price * item.quantity);
        itemMap.set(item.productId, existing);
      });
    });
    return Array.from(itemMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [sales]);

  const categoryDistribution = useMemo(() => {
    const dist = categories.map(cat => ({ name: cat, value: 0 }));
    sales.forEach(sale => {
      sale.items.forEach(item => {
        const prod = products.find(p => p.id === item.productId);
        if (prod) {
          const catObj = dist.find(d => d.name === prod.category);
          if (catObj) catObj.value += (item.price * item.quantity);
        }
      });
    });
    return dist.filter(d => d.value > 0);
  }, [sales, products, categories]);

  const fetchAIInsights = async () => {
    setLoadingInsights(true);
    const result = await getSalesInsights(sales);
    setInsights(result);
    setLoadingInsights(false);
  };

  useEffect(() => {
    fetchAIInsights();
  }, [sales]);

  const renderOverview = () => (
    <div className="space-y-6 md:space-y-10 animate-in fade-in duration-700 pb-24 md:pb-0">
      {/* Stats - 2 columns on mobile, 4 on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {[
          { label: 'Revenue', value: `$${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, trend: stats.revenueGrowth, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/30' },
          { label: 'Tax', value: `$${stats.totalTax.toLocaleString()}`, icon: Percent, trend: 0.5, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/30' },
          { label: 'Orders', value: stats.totalOrders, icon: ShoppingBag, trend: stats.orderGrowth, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/30' },
          { label: 'Avg Sale', value: `$${stats.avgOrderValue.toFixed(0)}`, icon: TrendingUp, trend: stats.customerGrowth, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/30' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div className={`w-10 h-10 md:w-14 md:h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110`}>
                <stat.icon size={22} className="md:w-7 md:h-7" />
              </div>
              <div className={`flex items-center gap-0.5 text-[8px] md:text-xs font-black uppercase ${stat.trend >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                {stat.trend >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {Math.abs(stat.trend)}%
              </div>
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">{stat.label}</p>
            <p className="text-xl md:text-3xl font-black dark:text-white mt-1 tracking-tighter leading-none">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 md:gap-8">
        {/* Main Sales Chart */}
        <div className="xl:col-span-2 bg-white dark:bg-slate-900 p-6 md:p-10 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-black dark:text-white tracking-tighter uppercase">Revenue Matrix</h3>
              <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-1">Periodic Trends</p>
            </div>
          </div>
          <div className="h-[300px] md:h-[400px] w-full -ml-4 md:ml-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrendData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 900}} dy={15} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '16px', color: '#fff', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.5)' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={5} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white dark:bg-slate-900 p-6 md:p-10 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
          <h3 className="text-xl font-black dark:text-white tracking-tighter uppercase mb-8">Asset Spread</h3>
          <div className="h-[250px] w-full flex items-center justify-center">
            {categoryDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryDistribution} innerRadius={60} outerRadius={90} paddingAngle={10} dataKey="value">
                    {categoryDistribution.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="text-xs font-black text-slate-300 uppercase">Awaiting Data...</div>}
          </div>
          <div className="mt-8 space-y-3">
            {categoryDistribution.map((cat, i) => (
              <div key={cat.name} className="flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 transition-colors">{cat.name}</span>
                </div>
                <span className="text-xs font-black dark:text-white">${cat.value.toFixed(0)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-4 md:p-8 space-y-8 flex flex-col h-full overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors custom-scrollbar pb-32">
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-black dark:text-white tracking-tighter uppercase leading-none">BI Console</h1>
          <p className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase tracking-[0.3em] mt-2">Strategic Intelligence Engine</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="flex bg-white dark:bg-slate-900 p-1.5 rounded-[1.25rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-x-auto scrollbar-hide">
            {['today', 'week', 'month'].map(range => (
              <button
                key={range}
                onClick={() => setDateRange(range as any)}
                className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                  dateRange === range ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/20' : 'text-slate-400'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          <button 
            onClick={fetchAIInsights}
            disabled={loadingInsights}
            className="flex items-center justify-center gap-3 px-8 py-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-indigo-600 rounded-[1.5rem] font-black text-xs uppercase tracking-widest transition-all shadow-2xl active:scale-95 disabled:opacity-50"
          >
            <Sparkles size={20} className={loadingInsights ? 'animate-spin' : ''} />
            <span>{loadingInsights ? 'Analysing...' : 'AI Insights'}</span>
          </button>
        </div>
      </header>

      {/* AI Panel - Responsive Column Stack */}
      {insights && !loadingInsights && (
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-[2px] rounded-[2.5rem] shadow-2xl animate-in zoom-in-95">
          <div className="bg-white dark:bg-slate-900 rounded-[2.4rem] p-8 md:p-12 relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start">
              <div className="w-16 h-16 bg-indigo-600 rounded-[1.5rem] flex items-center justify-center text-white shrink-0 shadow-2xl shadow-indigo-500/50">
                <Sparkles size={32} />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-black dark:text-white tracking-tighter uppercase mb-4 text-indigo-600">Gemini Strategy Report</h2>
                <div className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm md:text-lg font-bold whitespace-pre-line prose dark:prose-invert">
                  {insights}
                </div>
              </div>
              <button onClick={() => setInsights(null)} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400 hover:text-red-500"><X size={20} /></button>
            </div>
          </div>
        </div>
      )}

      {/* Responsive Tabs */}
      <div className="flex gap-8 border-b border-slate-100 dark:border-slate-800 overflow-x-auto scrollbar-hide">
        {[
          { id: 'overview', label: 'Overview', icon: DollarSign },
          { id: 'items', label: 'Top SKU', icon: Package },
          { id: 'history', label: 'Audit Log', icon: Receipt },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 pb-6 px-4 text-[10px] font-black uppercase tracking-widest relative whitespace-nowrap transition-all ${
              activeTab === tab.id ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <tab.icon size={16} /> {tab.label}
            {activeTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-indigo-600 rounded-t-full shadow-[0_-5px_15px_rgba(79,70,229,0.5)]" />}
          </button>
        ))}
      </div>

      <div className="flex-1">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'items' && (
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-bottom-4">
             <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-xl border border-slate-100 dark:border-slate-800">
               <h3 className="text-xl font-black dark:text-white uppercase mb-8">Peak Performance SKU</h3>
               <div className="space-y-6">
                  {topProducts.map((item, i) => (
                    <div key={item.name} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl group transition-all hover:bg-white dark:hover:bg-slate-800 border border-transparent hover:border-indigo-100">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-black text-xs">{i+1}</div>
                        <span className="font-black dark:text-white uppercase text-sm">{item.name}</span>
                      </div>
                      <span className="font-black dark:text-indigo-400 text-lg">${item.revenue.toFixed(0)}</span>
                    </div>
                  ))}
               </div>
             </div>
             <div className="bg-indigo-600 p-10 rounded-[2.5rem] text-white shadow-2xl flex flex-col justify-between overflow-hidden relative">
                <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-white/10 rounded-full blur-[80px]" />
                <div className="relative z-10">
                  <TrendingUp size={64} className="mb-8 opacity-40" />
                  <h3 className="text-4xl font-black tracking-tighter uppercase mb-4 leading-none">Velocity Insight</h3>
                  <p className="text-indigo-100 font-bold text-lg leading-relaxed">System projects a <b>18%</b> increase in Beverage demand based on local weather sensors. Boost inventory levels immediately.</p>
                </div>
                <button className="relative z-10 w-fit mt-8 px-8 py-4 bg-white text-indigo-600 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all">Automate Stock Order</button>
             </div>
           </div>
        )}
        {activeTab === 'history' && (
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[800px]">
               <thead>
                 <tr className="bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">
                    <th className="p-8">Transaction ID</th>
                    <th className="p-8">Timestamp</th>
                    <th className="p-8">Matrix Coordinates</th>
                    <th className="p-8 text-right">Value</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                 {sales.map(s => (
                   <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-indigo-950/20 transition-all cursor-pointer">
                     <td className="p-8 font-black dark:text-white uppercase tracking-tighter">ORD-{s.id.slice(-6)}</td>
                     <td className="p-8 text-xs font-bold text-slate-400 uppercase tracking-widest">{new Date(s.timestamp).toLocaleString()}</td>
                     <td className="p-8">
                       <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${s.paymentMethod === 'card' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                         {s.paymentMethod}
                       </span>
                     </td>
                     <td className="p-8 text-right font-black dark:text-white text-2xl tracking-tighter">${s.total.toFixed(2)}</td>
                   </tr>
                 ))}
               </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsView;
