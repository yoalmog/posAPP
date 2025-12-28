
import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import PosView from './components/POS/PosView';
import InventoryView from './components/Inventory/InventoryView';
import AnalyticsView from './components/Analytics/AnalyticsView';
import CrmView from './components/CRM/CrmView';
import KdsView from './components/KDS/KdsView';
import EmployeesView from './components/Employees/EmployeesView';
import SettingsView from './components/Settings/SettingsView';
import OnboardingWizard from './components/Setup/OnboardingWizard';
import { Lock, Keyboard, ArrowRight } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { currentView, activeEmployee, login, settings } = useApp();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(pin)) {
      setPin('');
      setError(false);
    } else {
      setError(true);
      setPin('');
    }
  };

  // 1. Check for first-time setup
  if (!settings.isSetup) {
    return <OnboardingWizard />;
  }

  // 2. Check for active session
  if (!activeEmployee) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 font-['Inter']">
        <div className="max-w-md w-full space-y-8 animate-in fade-in zoom-in duration-700">
          <div className="text-center">
            <div className="w-24 h-24 bg-indigo-600 rounded-[2rem] flex items-center justify-center text-white text-4xl font-black mx-auto shadow-[0_0_50px_rgba(79,70,229,0.4)]">O</div>
            <h2 className="mt-8 text-4xl font-black text-white tracking-tighter uppercase">{settings.businessName}</h2>
            <p className="mt-2 text-slate-400 font-bold text-xs uppercase tracking-[0.3em]">System Authentication Protocol</p>
          </div>
          
          <form onSubmit={handleLogin} className="mt-10 space-y-8">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                <Lock size={24} />
              </div>
              <input
                type="password"
                maxLength={4}
                value={pin}
                readOnly
                className={`block w-full pl-12 pr-4 py-6 bg-slate-900 border-2 ${error ? 'border-red-500' : 'border-slate-800'} group-focus-within:border-indigo-600 text-white text-center text-4xl tracking-[1em] font-black rounded-3xl outline-none transition-all shadow-inner`}
                placeholder="****"
              />
            </div>
            
            {error && (
              <p className="text-center text-red-500 font-black text-xs uppercase tracking-widest bg-red-500/10 py-4 rounded-2xl border border-red-500/20 animate-bounce">
                Security Violation: Invalid PIN
              </p>
            )}

            <div className="grid grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '⌫'].map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    if (key === 'C') setPin('');
                    else if (key === '⌫') setPin(prev => prev.slice(0, -1));
                    else if (pin.length < 4) setPin(prev => prev + key);
                  }}
                  className="h-20 flex items-center justify-center text-3xl font-black bg-slate-900 hover:bg-indigo-600 text-slate-300 hover:text-white rounded-3xl transition-all active:scale-90 shadow-xl border border-slate-800"
                >
                  {key}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="group relative w-full flex justify-center py-6 px-4 border border-transparent text-xl font-black rounded-3xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none shadow-2xl shadow-indigo-500/30 transition-all active:scale-95 uppercase tracking-widest"
            >
              Initialize Session
              <ArrowRight className="ml-3 group-hover:translate-x-2 transition-transform" size={28} />
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 transition-colors overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-hidden pb-20 md:pb-0">
        {currentView === 'pos' && <PosView />}
        {currentView === 'inventory' && <InventoryView />}
        {currentView === 'analytics' && <AnalyticsView />}
        {currentView === 'crm' && <CrmView />}
        {currentView === 'kds' && <KdsView />}
        {currentView === 'employees' && <EmployeesView />}
        {currentView === 'settings' && <SettingsView />}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
};

export default App;
