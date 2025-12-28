
import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, Package, Users, BarChart3, 
  UtensilsCrossed, Settings, LogOut, Moon, Sun, Wifi, WifiOff, Download
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ViewType } from '../types';

const Sidebar: React.FC = () => {
  const { currentView, setView, activeEmployee, logout, toggleTheme, isDarkMode, isOffline, triggerHaptic } = useApp();
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Detect if running in standalone mode (APK/Installed PWA)
    const checkStandalone = () => {
      const isStandaloneMode = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone || document.referrer.includes('android-app://');
      setIsStandalone(isStandaloneMode);
    };

    checkStandalone();

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    triggerHaptic([10, 100, 10]);
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const menuItems: { icon: any, label: string, view: ViewType }[] = [
    { icon: ShoppingCart, label: 'POS', view: 'pos' },
    { icon: Package, label: 'Stock', view: 'inventory' },
    { icon: BarChart3, label: 'Sales', view: 'analytics' },
    { icon: Users, label: 'CRM', view: 'crm' },
    { icon: UtensilsCrossed, label: 'KDS', view: 'kds' },
    { icon: Users, label: 'Staff', view: 'employees' },
    { icon: Settings, label: 'Setup', view: 'settings' },
  ];

  if (!activeEmployee) return null;

  return (
    <>
      {/* Tablet & Desktop Sidebar */}
      <aside className="hidden md:flex w-20 lg:w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex-col h-screen sticky top-0 transition-all duration-300 z-50">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/20">O</div>
          <span className="text-xl font-black hidden lg:block dark:text-white tracking-tight">OmniPOS</span>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto scrollbar-hide">
          {menuItems.map((item) => (
            <button
              key={item.view}
              onClick={() => setView(item.view)}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all group ${
                currentView === item.view 
                  ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/30' 
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-indigo-600'
              }`}
            >
              <item.icon size={24} className={currentView === item.view ? 'animate-pulse' : 'group-hover:scale-110 transition-transform'} />
              <span className="font-bold hidden lg:block text-sm uppercase tracking-widest">{item.label}</span>
            </button>
          ))}
          
          {!isStandalone && installPrompt && (
            <button
              onClick={handleInstall}
              className="w-full flex items-center gap-4 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50 mt-4 animate-bounce"
            >
              <Download size={24} />
              <span className="font-black hidden lg:block text-[10px] uppercase tracking-widest">Install APK</span>
            </button>
          )}
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              {isOffline ? <WifiOff size={16} className="text-red-500" /> : <Wifi size={16} className="text-emerald-500" />}
              <span className="text-[10px] font-black text-slate-400 hidden lg:block uppercase tracking-widest">
                {isOffline ? 'Offline' : 'Online'}
              </span>
            </div>
            <button 
              onClick={toggleTheme} 
              className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600 transition-all"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>

          <div className="flex items-center gap-3 px-2 py-2 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center font-black text-indigo-600 dark:text-indigo-400 shrink-0">
              {activeEmployee.name[0]}
            </div>
            <div className="flex-1 min-w-0 hidden lg:block">
              <p className="text-xs font-black truncate dark:text-white uppercase tracking-tight">{activeEmployee.name}</p>
              <p className="text-[10px] text-slate-500 font-bold uppercase">{activeEmployee.role}</p>
            </div>
            <button onClick={logout} className="p-2 text-slate-400 hover:text-red-500 transition-colors hidden lg:block">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 px-2 pt-2 pb-safe flex justify-around items-center z-[60] shadow-[0_-10px_40px_rgba(0,0,0,0.1)]">
        {menuItems.slice(0, 5).map((item) => (
          <button
            key={item.view}
            onClick={() => setView(item.view)}
            className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all ${
              currentView === item.view 
                ? 'text-indigo-600 scale-110' 
                : 'text-slate-400'
            }`}
          >
            <item.icon size={22} strokeWidth={currentView === item.view ? 3 : 2} />
            <span className="text-[8px] font-black uppercase tracking-tighter">{item.label}</span>
          </button>
        ))}
        {!isStandalone && installPrompt ? (
          <button
            onClick={handleInstall}
            className="flex flex-col items-center gap-1 p-2 rounded-2xl text-emerald-500 animate-pulse"
          >
            <Download size={22} strokeWidth={3} />
            <span className="text-[8px] font-black uppercase tracking-tighter">Install</span>
          </button>
        ) : (
          <button
            onClick={() => setView('settings')}
            className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all ${
              currentView === 'settings' ? 'text-indigo-600' : 'text-slate-400'
            }`}
          >
            <Settings size={22} />
            <span className="text-[8px] font-black uppercase tracking-tighter">Setup</span>
          </button>
        )}
      </nav>
    </>
  );
};

export default Sidebar;
