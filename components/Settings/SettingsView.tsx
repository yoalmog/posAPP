
import React, { useState } from 'react';
import { 
  Settings, Store, Monitor, Printer, Smartphone, Bell, Database, HelpCircle, 
  ChevronRight, Moon, Sun, Percent, Gift, FileText, Check, ArrowLeft, 
  RefreshCcw, Volume2, LayoutGrid, LayoutList, ScanLine, DollarSign, Search, Loader2,
  CloudUpload, HardDrive, ShieldCheck, AlertCircle, Shield, Tablet, Laptop, 
  Smartphone as MobileIcon, X, Plus, Users, MapPin, Globe, Phone, Info, Building2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const SettingsView: React.FC = () => {
  const { stores, currentStore, setStore, addStore, updateStore, toggleTheme, isDarkMode, settings, updateSettings } = useApp();
  const [activeTab, setActiveTab] = useState<'main' | 'branches' | 'taxes' | 'loyalty' | 'receipt' | 'hardware' | 'kds_config' | 'sync' | 'device_mgmt' | 'notifs'>('main');
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  
  // Hardware Scanning State
  const [isScanning, setIsScanning] = useState(false);
  const [discoveredDevices, setDiscoveredDevices] = useState<any[]>([]);

  // Store Form State
  const [isAddingStore, setIsAddingStore] = useState(false);
  const [storeForm, setStoreForm] = useState({ name: '', location: '' });

  const [isSyncing, setIsSyncing] = useState(false);

  const handleUpdate = (updates: any) => {
    updateSettings(updates);
    setSaveStatus('Settings updated');
    setTimeout(() => setSaveStatus(null), 2000);
  };

  const handleAddStore = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `STORE-${Date.now()}`;
    addStore({ ...storeForm, id });
    setIsAddingStore(false);
    setStoreForm({ name: '', location: '' });
    setSaveStatus('New Branch Added');
    setTimeout(() => setSaveStatus(null), 2000);
  };

  const startScan = () => {
    setIsScanning(true);
    setDiscoveredDevices([]);
    setTimeout(() => {
      setDiscoveredDevices([
        { id: 'epson-88', name: 'Epson TM-T88VI', type: 'Receipt Printer', detail: 'IP: 192.168.1.45', category: 'printer' },
        { id: 'honeywell-scan', name: 'Honeywell Voyager', type: 'Barcode Scanner', detail: 'USB HID', category: 'scanner' }
      ]);
      setIsScanning(false);
    }, 2000);
  };

  const connectDiscoveredDevice = (device: any) => {
    if (device.category === 'printer') handleUpdate({ receiptPrinterEnabled: true });
    else if (device.category === 'scanner') handleUpdate({ barcodeScannerEnabled: true });
    setDiscoveredDevices(prev => prev.filter(d => d.id !== device.id));
  };

  const renderBranches = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
      <button onClick={() => setActiveTab('main')} className="flex items-center gap-2 text-indigo-600 font-bold mb-4 hover:translate-x-[-4px] transition-transform">
        <ArrowLeft size={20} /> Back to Settings
      </button>
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-xl font-bold dark:text-white flex items-center gap-2">
              <Store size={24} className="text-indigo-600" /> Branch Network
            </h2>
            <p className="text-xs text-slate-500 mt-1 uppercase font-black tracking-widest">Multi-Store Management</p>
          </div>
          <button 
            onClick={() => setIsAddingStore(true)}
            className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-indigo-500/20 active:scale-95 transition-all"
          >
            Register New Node
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stores.map(s => (
            <div key={s.id} className={`p-6 border-2 rounded-[2rem] transition-all relative group ${currentStore.id === s.id ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/10' : 'border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50'}`}>
              {currentStore.id === s.id && (
                <div className="absolute top-4 right-4 px-3 py-1 bg-indigo-600 text-white text-[8px] font-black rounded-lg uppercase tracking-widest shadow-lg">Active Node</div>
              )}
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm shrink-0">
                  <MapPin size={24} />
                </div>
                <div className="min-w-0">
                  <h4 className="font-black text-lg dark:text-white leading-none mb-1 uppercase tracking-tight">{s.name}</h4>
                  <p className="text-xs text-slate-500 font-bold truncate">{s.location}</p>
                </div>
              </div>
              <div className="mt-6 flex gap-2">
                <button 
                  disabled={currentStore.id === s.id}
                  onClick={() => setStore(s)}
                  className="flex-1 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest hover:border-indigo-500 hover:text-indigo-600 transition-all disabled:opacity-30"
                >
                  Switch Node
                </button>
                <button className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-400 hover:text-indigo-600 transition-all">
                  <Settings size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderHardware = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
      <button onClick={() => setActiveTab('main')} className="flex items-center gap-2 text-indigo-600 font-bold mb-4 hover:translate-x-[-4px] transition-transform">
        <ArrowLeft size={20} /> Back to Settings
      </button>
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-200 dark:border-slate-700 shadow-sm">
        <h2 className="text-xl font-bold mb-6 dark:text-white flex items-center gap-2">
          <Printer size={24} className="text-indigo-600" /> Peripherals
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { id: 'receiptPrinterEnabled', label: 'Receipt Printer', icon: Printer },
            { id: 'barcodeScannerEnabled', label: 'Barcode Scanner', icon: ScanLine },
            { id: 'cashDrawerEnabled', label: 'Cash Drawer', icon: DollarSign }
          ].map((hw) => (
            <div key={hw.id} className="p-6 border border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 rounded-2xl flex items-center justify-between group hover:border-indigo-200 transition-all">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${settings[hw.id as keyof typeof settings] ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-500'}`}>
                  <hw.icon size={22} />
                </div>
                <p className="font-bold dark:text-white uppercase text-[10px] tracking-widest">{hw.label}</p>
              </div>
              <button 
                onClick={() => handleUpdate({ [hw.id]: !settings[hw.id as keyof typeof settings] })}
                className={`w-12 h-6 rounded-full p-1 transition-all ${settings[hw.id as keyof typeof settings] ? 'bg-indigo-600' : 'bg-slate-300'}`}
              >
                <div className={`w-4 h-4 bg-white rounded-full transition-all ${settings[hw.id as keyof typeof settings] ? 'ml-6' : 'ml-0'}`}></div>
              </button>
            </div>
          ))}
        </div>
        <button 
          onClick={startScan}
          className="w-full mt-6 py-4 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl flex items-center justify-center gap-2"
        >
          {isScanning ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
          {isScanning ? 'Probing Network...' : 'Search for Hardware Nodes'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-4 md:p-8 space-y-8 flex flex-col h-full overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors custom-scrollbar pb-32 md:pb-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-black dark:text-white tracking-tighter uppercase leading-none">System Settings</h1>
          <p className="text-slate-500 dark:text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] mt-2">Global Environment Config</p>
        </div>
        {saveStatus && (
          <div className="bg-emerald-600 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest animate-in slide-in-from-top-4 shadow-xl shadow-emerald-500/20">
            {saveStatus}
          </div>
        )}
      </header>

      {activeTab === 'branches' && renderBranches()}
      {activeTab === 'hardware' && renderHardware()}
      {activeTab === 'main' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none">
              {/* Corrected missing Building2 import from lucide-react */}
              <h3 className="font-black text-[10px] uppercase tracking-widest text-indigo-600 mb-6 flex items-center gap-2">
                <Building2 size={18} /> Business Profile
              </h3>
              <div className="space-y-4">
                <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Entity Name</p>
                  <p className="font-black dark:text-white uppercase leading-tight">{settings.businessName}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
                    <Globe size={16} className="mx-auto mb-2 text-indigo-500" />
                    <p className="text-[8px] font-black text-slate-400 uppercase truncate">{settings.businessWebsite || 'No Web'}</p>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
                    <Phone size={16} className="mx-auto mb-2 text-indigo-500" />
                    <p className="text-[8px] font-black text-slate-400 uppercase truncate">{settings.businessPhone || 'No Phone'}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none">
              <h3 className="font-black text-[10px] uppercase tracking-widest text-indigo-600 mb-6 flex items-center gap-2">
                <Monitor size={18} /> UI Environment
              </h3>
              <button 
                onClick={toggleTheme}
                className="w-full flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl hover:border-indigo-300 transition-all group"
              >
                <div className="flex items-center gap-3">
                   <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDarkMode ? 'bg-amber-100 text-amber-600' : 'bg-indigo-100 text-indigo-600'}`}>
                    {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                  </div>
                  <span className="font-black text-xs uppercase tracking-widest dark:text-white">{isDarkMode ? 'Lunar' : 'Solar'} Matrix</span>
                </div>
                <div className={`w-12 h-6 rounded-full p-1 transition-all ${isDarkMode ? 'bg-indigo-600' : 'bg-slate-300'}`}>
                  <div className={`w-4 h-4 bg-white rounded-full transition-all ${isDarkMode ? 'ml-6' : 'ml-0'}`}></div>
                </div>
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none">
               <div className="p-8 border-b border-slate-50 dark:border-slate-700 flex items-center gap-2">
                 <Shield size={18} className="text-indigo-600" />
                 <h3 className="font-black text-[10px] uppercase tracking-widest text-slate-400">Security & Branch Controls</h3>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-slate-100 dark:bg-slate-700">
                  {[
                    { id: 'branches', label: 'Branch Network', desc: 'Manage nodes and geo-locations', icon: Store },
                    { id: 'hardware', label: 'Peripheral Nodes', desc: 'Manage printers and scanners', icon: Printer },
                    { id: 'device_mgmt', label: 'Terminal Auth', desc: 'Device-level security clearance', icon: Laptop },
                    { id: 'sync', label: 'Mainframe Sync', desc: 'Backup and offline redundancy', icon: CloudUpload },
                    { id: 'taxes', label: 'Fiscal Index', desc: 'Tax rates and VAT compliance', icon: Percent },
                    { id: 'loyalty', label: 'Loyalty Logic', desc: 'Points and rewards protocols', icon: Gift }
                  ].map((item) => (
                    <button 
                      key={item.id} 
                      onClick={() => setActiveTab(item.id as any)}
                      className="p-8 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all text-left flex items-start justify-between group"
                    >
                      <div>
                        <div className="w-10 h-10 bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:scale-110 transition-all mb-4">
                          <item.icon size={20} />
                        </div>
                        <p className="font-black text-sm uppercase tracking-tight dark:text-white mb-1">{item.label}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">{item.desc}</p>
                      </div>
                      <ChevronRight size={20} className="text-slate-200 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
                    </button>
                  ))}
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Store Modal */}
      {isAddingStore && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-2xl z-[150] flex items-center justify-center p-6 animate-in zoom-in-95">
           <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[3rem] shadow-2xl border border-slate-200 dark:border-slate-800 p-10">
              <h2 className="text-3xl font-black dark:text-white uppercase tracking-tighter mb-8">New Branch</h2>
              <form onSubmit={handleAddStore} className="space-y-6">
                 <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Branch Name</label>
                   <input required type="text" value={storeForm.name} onChange={e => setStoreForm({...storeForm, name: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-black transition-all" />
                 </div>
                 <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Geo Coordinates (Address)</label>
                   <input required type="text" value={storeForm.location} onChange={e => setStoreForm({...storeForm, location: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-black transition-all" />
                 </div>
                 <div className="pt-8 flex flex-col gap-4">
                   <button type="submit" className="w-full py-5 bg-indigo-600 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-indigo-500/20 active:scale-95 transition-all">Establish Branch</button>
                   <button type="button" onClick={() => setIsAddingStore(false)} className="w-full py-4 text-slate-400 font-black text-[10px] uppercase tracking-widest">Abort</button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default SettingsView;
