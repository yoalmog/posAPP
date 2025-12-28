
import React, { useState } from 'react';
import { 
  Store, Briefcase, DollarSign, Shield, ArrowRight, ArrowLeft, 
  CheckCircle2, Sparkles, Building2, Globe, Lock, Mail, Users,
  Phone, Link as LinkIcon, Monitor
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Employee, Store as StoreType } from '../../types';

const OnboardingWizard: React.FC = () => {
  const { initializeBusiness } = useApp();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    businessName: '',
    businessPhone: '',
    businessWebsite: '',
    industry: 'Retail',
    location: '',
    currency: 'USD',
    taxRate: 8,
    adminName: '',
    adminEmail: '',
    adminPin: '',
    storeName: 'Flagship Store',
    terminalName: 'Register 01'
  });

  const [isInitializing, setIsInitializing] = useState(false);

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  const handleComplete = async () => {
    setIsInitializing(true);
    setTimeout(() => {
      const admin: Employee = {
        id: 'EMP-001',
        name: formData.adminName,
        email: formData.adminEmail,
        role: 'admin',
        pin: formData.adminPin,
        clockedIn: false,
        salesTotal: 0
      };

      const store: StoreType = {
        id: 'STORE-001',
        name: formData.storeName,
        location: formData.location
      };

      initializeBusiness({
        businessName: formData.businessName,
        businessPhone: formData.businessPhone,
        businessWebsite: formData.businessWebsite,
        industry: formData.industry as any,
        currency: formData.currency,
        taxRate: formData.taxRate / 100,
        admin,
        store,
        terminalName: formData.terminalName
      });
    }, 2500);
  };

  const steps = [
    { id: 1, label: 'Company', icon: Building2 },
    { id: 2, label: 'Fiscal', icon: DollarSign },
    { id: 3, label: 'Infrastructure', icon: Monitor },
    { id: 4, label: 'Security', icon: Shield },
  ];

  if (isInitializing) {
    return (
      <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center text-center p-8">
        <div className="relative mb-12">
          <div className="absolute inset-0 bg-indigo-500 rounded-full blur-[100px] opacity-20 animate-pulse"></div>
          <div className="w-32 h-32 bg-indigo-600 rounded-[2.5rem] flex items-center justify-center text-white shadow-2xl relative">
            <Sparkles size={64} className="animate-bounce" />
          </div>
        </div>
        <h2 className="text-5xl font-black text-white tracking-tighter uppercase leading-none mb-4">Establishing Hub</h2>
        <p className="text-slate-400 font-bold text-sm uppercase tracking-[0.3em] max-w-sm">Generating secure master keys and multi-store databases...</p>
        <div className="mt-12 w-64 h-1 bg-slate-900 rounded-full overflow-hidden">
          <div className="h-full bg-indigo-600 animate-[loading_2s_ease-in-out_infinite]" style={{ width: '40%' }}></div>
        </div>
        <style>{`
          @keyframes loading {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(250%); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 md:p-6 font-['Inter'] relative overflow-hidden">
      <div className="absolute top-0 -left-20 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 -right-20 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px]" />

      <div className="max-w-5xl w-full bg-slate-900/50 backdrop-blur-3xl border border-slate-800 rounded-[3rem] shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[700px] relative z-10 animate-in fade-in zoom-in-95 duration-700">
        
        <div className="md:w-72 bg-indigo-600 p-8 md:p-12 flex flex-col justify-between text-white relative overflow-hidden shrink-0">
          <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          
          <div className="relative z-10">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-indigo-600 font-black text-2xl mb-12 shadow-xl">O</div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tighter uppercase leading-tight mb-2">OmniPOS<br/>Elite Onboard</h2>
            <p className="text-indigo-100 text-[10px] font-black uppercase tracking-widest leading-relaxed">Enterprise Architecture v4.0</p>
          </div>

          <div className="space-y-6 md:space-y-8 relative z-10">
            {steps.map((s) => (
              <div key={s.id} className={`flex items-center gap-4 transition-all duration-500 ${step >= s.id ? 'opacity-100' : 'opacity-30'}`}>
                <div className={`w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center border-2 ${step >= s.id ? 'bg-white text-indigo-600 border-white' : 'border-indigo-400'}`}>
                  {step > s.id ? <CheckCircle2 size={18} /> : <s.icon size={18} />}
                </div>
                <div className="hidden sm:block">
                  <p className="text-[9px] font-black uppercase tracking-widest mb-0.5">Phase 0{s.id}</p>
                  <p className="text-xs font-bold">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1 p-8 md:p-16 flex flex-col justify-between">
          <div className="animate-in slide-in-from-right-8 duration-500">
            {step === 1 && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-3xl md:text-4xl font-black text-white tracking-tighter uppercase leading-none mb-2">Corporate Profile</h3>
                  <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Define the parent organization</p>
                </div>
                
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Entity Name</label>
                    <input 
                      type="text"
                      placeholder="e.g. OMNI RETAIL CORP."
                      value={formData.businessName}
                      onChange={e => setFormData({...formData, businessName: e.target.value})}
                      className="w-full bg-slate-800/50 border-2 border-slate-800 focus:border-indigo-600 rounded-2xl px-6 py-4 text-white font-black outline-none transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Industry Logic</label>
                      <select 
                        value={formData.industry}
                        onChange={e => setFormData({...formData, industry: e.target.value as any})}
                        className="w-full bg-slate-800/50 border-2 border-slate-800 focus:border-indigo-600 rounded-2xl px-6 py-4 text-white font-black outline-none transition-all appearance-none cursor-pointer"
                      >
                        <option value="Retail">Retail Management</option>
                        <option value="Restaurant">F&B Operations</option>
                        <option value="Service">Professional Services</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Contact Phone</label>
                      <div className="relative group">
                        <Phone className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400" size={18} />
                        <input 
                          type="tel"
                          placeholder="+1 800-OMNI"
                          value={formData.businessPhone}
                          onChange={e => setFormData({...formData, businessPhone: e.target.value})}
                          className="w-full bg-slate-800/50 border-2 border-slate-800 focus:border-indigo-600 rounded-2xl pl-14 pr-6 py-4 text-white font-black outline-none transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Corporate Website</label>
                    <div className="relative group">
                      <LinkIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400" size={18} />
                      <input 
                        type="url"
                        placeholder="https://omni-pos.elite"
                        value={formData.businessWebsite}
                        onChange={e => setFormData({...formData, businessWebsite: e.target.value})}
                        className="w-full bg-slate-800/50 border-2 border-slate-800 focus:border-indigo-600 rounded-2xl pl-14 pr-6 py-4 text-white font-black outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-3xl md:text-4xl font-black text-white tracking-tighter uppercase leading-none mb-2">Fiscal Controls</h3>
                  <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Global economic configuration</p>
                </div>
                
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Reporting Currency</label>
                      <select 
                        value={formData.currency}
                        onChange={e => setFormData({...formData, currency: e.target.value})}
                        className="w-full bg-slate-800/50 border-2 border-slate-800 focus:border-indigo-600 rounded-2xl px-6 py-4 text-white font-black outline-none transition-all appearance-none cursor-pointer"
                      >
                        <option value="USD">US Dollar ($)</option>
                        <option value="EUR">Euro (€)</option>
                        <option value="GBP">British Pound (£)</option>
                        <option value="CAD">Canadian Dollar ($)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">VAT / Sales Tax (%)</label>
                      <input 
                        type="number"
                        placeholder="8.0"
                        value={formData.taxRate}
                        onChange={e => setFormData({...formData, taxRate: parseFloat(e.target.value) || 0})}
                        className="w-full bg-slate-800/50 border-2 border-slate-800 focus:border-indigo-600 rounded-2xl px-6 py-4 text-white font-black outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="p-8 bg-indigo-600/10 border border-indigo-500/20 rounded-[2rem] flex items-center gap-6">
                    <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg">
                      <Globe size={32} />
                    </div>
                    <div>
                      <h4 className="text-white font-black text-sm uppercase tracking-widest">Compliance Ready</h4>
                      <p className="text-slate-400 text-[10px] mt-1 uppercase font-bold tracking-tight">System automatically adjusts reporting based on these fiscal coordinates.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-3xl md:text-4xl font-black text-white tracking-tighter uppercase leading-none mb-2">Node Deployment</h3>
                  <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Define the first storefront and terminal</p>
                </div>
                
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Flagship Store Name</label>
                    <div className="relative group">
                      <Store className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400" size={18} />
                      <input 
                        type="text"
                        placeholder="e.g. Downtown Flagship"
                        value={formData.storeName}
                        onChange={e => setFormData({...formData, storeName: e.target.value})}
                        className="w-full bg-slate-800/50 border-2 border-slate-800 focus:border-indigo-600 rounded-2xl pl-14 pr-6 py-4 text-white font-black outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Terminal Identification</label>
                    <div className="relative group">
                      <Monitor className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400" size={18} />
                      <input 
                        type="text"
                        placeholder="e.g. Register 01 (Tablet)"
                        value={formData.terminalName}
                        onChange={e => setFormData({...formData, terminalName: e.target.value})}
                        className="w-full bg-slate-800/50 border-2 border-slate-800 focus:border-indigo-600 rounded-2xl pl-14 pr-6 py-4 text-white font-black outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Physical Location</label>
                    <input 
                      type="text"
                      placeholder="123 Main St, Tech City"
                      value={formData.location}
                      onChange={e => setFormData({...formData, location: e.target.value})}
                      className="w-full bg-slate-800/50 border-2 border-slate-800 focus:border-indigo-600 rounded-2xl px-6 py-4 text-white font-black outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-3xl md:text-4xl font-black text-white tracking-tighter uppercase leading-none mb-2">Master Admin</h3>
                  <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Highest level authorization credentials</p>
                </div>
                
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Admin Full Name</label>
                    <div className="relative group">
                      <Users className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400" size={18} />
                      <input 
                        type="text"
                        placeholder="Master User Name"
                        value={formData.adminName}
                        onChange={e => setFormData({...formData, adminName: e.target.value})}
                        className="w-full bg-slate-800/50 border-2 border-slate-800 focus:border-indigo-600 rounded-2xl pl-14 pr-6 py-4 text-white font-black outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Master PIN (4 Digits)</label>
                    <div className="relative group">
                      <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400" size={18} />
                      <input 
                        type="password"
                        maxLength={4}
                        placeholder="****"
                        value={formData.adminPin}
                        onChange={e => setFormData({...formData, adminPin: e.target.value.replace(/\D/g, '').slice(0, 4)})}
                        className="w-full bg-slate-800/50 border-2 border-slate-800 focus:border-indigo-600 rounded-2xl pl-14 pr-6 py-4 text-white font-black text-2xl tracking-[0.5em] outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-4 pt-12">
            {step > 1 && (
              <button 
                onClick={prevStep}
                className="px-6 md:px-8 py-5 border-2 border-slate-800 text-slate-500 hover:text-white hover:border-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
              >
                <ArrowLeft size={18} />
              </button>
            )}
            
            {step < 4 ? (
              <button 
                onClick={nextStep}
                disabled={step === 1 && !formData.businessName}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-30 text-white rounded-2xl py-5 px-8 font-black text-xs uppercase tracking-widest shadow-2xl shadow-indigo-500/20 flex items-center justify-center gap-3 transition-all active:scale-95"
              >
                Forward to Phase 0{step + 1}
                <ArrowRight size={18} />
              </button>
            ) : (
              <button 
                onClick={handleComplete}
                disabled={!formData.adminName || !formData.adminPin}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-30 text-white rounded-2xl py-5 px-8 font-black text-xs uppercase tracking-widest shadow-2xl shadow-emerald-500/20 flex items-center justify-center gap-3 transition-all active:scale-95"
              >
                Activate Matrix
                <CheckCircle2 size={18} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingWizard;
