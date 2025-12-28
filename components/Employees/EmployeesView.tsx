
import React, { useState } from 'react';
import { 
  Users, UserPlus, Plus, Clock, Shield, BarChart3, LogIn, LogOut, 
  Calendar, ListFilter, Search, MoreVertical, Briefcase, 
  TrendingUp, Award, Timer, ChevronRight, X, Mail, Lock, CheckCircle2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MOCK_SHIFTS, MOCK_TIME_LOGS } from '../../constants';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Employee } from '../../types';

type EmployeeTab = 'directory' | 'schedule' | 'analytics';

const EmployeesView: React.FC = () => {
  const { employees, clockInOut, addEmployee } = useApp();
  const [activeTab, setActiveTab] = useState<EmployeeTab>('directory');
  const [search, setSearch] = useState('');
  const [isAddingNew, setIsAddingNew] = useState(false);

  // New Employee State
  const [newEmployee, setNewEmployee] = useState<Partial<Employee>>({
    name: '',
    email: '',
    role: 'cashier',
    pin: '',
    clockedIn: false,
    salesTotal: 0
  });

  const filteredEmployees = employees.filter(e => 
    e.name.toLowerCase().includes(search.toLowerCase()) || 
    e.role.toLowerCase().includes(search.toLowerCase()) ||
    e.email.toLowerCase().includes(search.toLowerCase())
  );

  const workloadData = [
    { hour: '8am', staff: 2 },
    { hour: '10am', staff: 4 },
    { hour: '12pm', staff: 6 },
    { hour: '2pm', staff: 5 },
    { hour: '4pm', staff: 4 },
    { hour: '6pm', staff: 7 },
    { hour: '8pm', staff: 3 },
  ];

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmployee.pin || newEmployee.pin.length !== 4) {
      alert("PIN must be exactly 4 digits.");
      return;
    }

    const id = `EMP-${Date.now()}`;
    const employeeToAdd: Employee = {
      ...newEmployee as Employee,
      id,
      clockedIn: false,
      salesTotal: 0
    };
    
    addEmployee(employeeToAdd);
    setIsAddingNew(false);
    setNewEmployee({ name: '', email: '', role: 'cashier', pin: '', clockedIn: false, salesTotal: 0 });
  };

  const renderDirectory = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {filteredEmployees.map(emp => (
        <div key={emp.id} className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
          <div className="p-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-2xl font-black text-indigo-600 dark:text-indigo-400">
                    {emp.name[0]}
                  </div>
                  <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-4 border-white dark:border-slate-800 ${emp.clockedIn ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                </div>
                <div>
                  <h3 className="text-lg font-bold dark:text-white group-hover:text-indigo-600 transition-colors">{emp.name}</h3>
                  <div className="flex flex-col gap-1 mt-1">
                    <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <Shield size={12} className="text-indigo-500" />
                      {emp.role}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 lowercase tracking-tight">
                      <Mail size={10} className="text-slate-400" />
                      {emp.email}
                    </div>
                  </div>
                </div>
              </div>
              <button className="p-2 text-slate-300 hover:text-slate-600 dark:hover:text-slate-100 transition-colors">
                <MoreVertical size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-transparent group-hover:border-indigo-100 dark:group-hover:border-indigo-900/30 transition-all">
                <p className="text-[10px] text-slate-400 uppercase font-black mb-1 flex items-center gap-1">
                  <TrendingUp size={10} /> Lifetime Sales
                </p>
                <p className="text-lg font-black dark:text-white">${emp.salesTotal?.toLocaleString() || '0.00'}</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-transparent group-hover:border-indigo-100 dark:group-hover:border-indigo-900/30 transition-all">
                <p className="text-[10px] text-slate-400 uppercase font-black mb-1 flex items-center gap-1">
                  <Timer size={10} /> Shift Status
                </p>
                <p className={`text-sm font-bold ${emp.clockedIn ? 'text-emerald-500' : 'text-slate-400'}`}>
                  {emp.clockedIn ? 'In Progress' : 'Off Clock'}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => clockInOut(emp.id)}
                className={`flex-1 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95 ${
                  emp.clockedIn 
                    ? 'bg-red-50 text-red-600 hover:bg-red-500 hover:text-white shadow-red-100' 
                    : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white shadow-emerald-100'
                }`}
              >
                {emp.clockedIn ? <LogOut size={16} /> : <LogIn size={16} />}
                {emp.clockedIn ? 'Clock Out' : 'Clock In'}
              </button>
              <button className="p-3.5 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 rounded-2xl hover:bg-indigo-600 hover:text-white transition-all">
                <BarChart3 size={20} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderSchedule = () => (
    <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-500">
      <div className="p-8 border-b border-slate-100 dark:border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-black dark:text-white tracking-tight">Weekly Roster</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">October 23 - October 29, 2023</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-5 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold dark:text-white hover:bg-slate-100 transition-all">
            Previous Week
          </button>
          <button className="px-5 py-3 bg-indigo-600 text-white rounded-2xl text-sm font-bold shadow-lg shadow-indigo-200 dark:shadow-none hover:bg-indigo-700 transition-all">
            Next Week
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-slate-900/50">
              <th className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100 dark:border-slate-700">Employee</th>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <th key={day} className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center border-b border-slate-100 dark:border-slate-700">{day}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {employees.map(emp => (
              <tr key={emp.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                <td className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center font-bold text-slate-500">
                      {emp.name[0]}
                    </div>
                    <div>
                      <p className="font-bold text-sm dark:text-white">{emp.name}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">{emp.role}</p>
                    </div>
                  </div>
                </td>
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => {
                  const shift = MOCK_SHIFTS.find(s => s.employeeId === emp.id && s.day === day);
                  return (
                    <td key={day} className="p-4">
                      {shift ? (
                        <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-xl text-center">
                          <p className="text-xs font-black text-indigo-600 dark:text-indigo-400">{shift.startTime} - {shift.endTime}</p>
                          <p className="text-[8px] text-indigo-400 mt-0.5 font-bold uppercase">Floor</p>
                        </div>
                      ) : (
                        <div className="h-10 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-center group/add cursor-pointer">
                          <Plus size={14} className="text-slate-200 group-hover/add:text-indigo-400 transition-colors" />
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-700 shadow-xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-black dark:text-white tracking-tight">Staffing Distribution</h3>
              <p className="text-sm text-slate-500 font-medium">Workload analytics by hour</p>
            </div>
            <div className="px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl text-xs font-black text-indigo-600 uppercase">
              Live Data
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={workloadData}>
                <defs>
                  <linearGradient id="staffGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '16px', color: '#fff', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="staff" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#staffGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-700 shadow-xl">
            <h3 className="text-lg font-black dark:text-white tracking-tight mb-6">Top Performers</h3>
            <div className="space-y-4">
              {employees.sort((a, b) => (b.salesTotal || 0) - (a.salesTotal || 0)).slice(0, 3).map((emp, idx) => (
                <div key={emp.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl group hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${
                      idx === 0 ? 'bg-amber-100 text-amber-600' : 
                      idx === 1 ? 'bg-slate-200 text-slate-500' : 'bg-orange-100 text-orange-600'
                    }`}>
                      {idx + 1}
                    </div>
                    <div>
                      <p className="font-bold text-sm dark:text-white">{emp.name}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">{emp.role}</p>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-indigo-600 transition-colors" />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-indigo-600 rounded-[2.5rem] p-8 text-white shadow-xl shadow-indigo-500/20">
            <Award size={32} className="mb-4 opacity-50" />
            <h3 className="text-lg font-black tracking-tight mb-2">Efficiency Rating</h3>
            <p className="text-indigo-100 text-sm font-medium mb-4">Your team is operating at 94% efficiency based on transaction speed and break compliance.</p>
            <div className="h-2 w-full bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white w-[94%] shadow-[0_0_10px_rgba(255,255,255,0.5)]"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-8 space-y-8 flex flex-col h-full overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors pb-32 md:pb-8 relative">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black dark:text-white tracking-tight">Team Hub</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Manage schedules, payroll, and team performance</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4 bg-white dark:bg-slate-800 p-1.5 rounded-[1.25rem] border border-slate-200 dark:border-slate-700 shadow-sm">
          {[
            { id: 'directory', label: 'Directory', icon: Users },
            { id: 'schedule', label: 'Schedules', icon: Calendar },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === tab.id 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-none' 
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/50'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        <button 
          onClick={() => setIsAddingNew(true)}
          className="flex items-center gap-3 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-3xl font-black text-sm uppercase tracking-widest transition-all shadow-2xl shadow-indigo-500/20 active:scale-95"
        >
          <UserPlus size={20} />
          <span>Onboard Staff</span>
        </button>
      </header>

      {activeTab === 'directory' && (
        <div className="relative mb-4 max-w-md animate-in fade-in duration-500">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search team members by name or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-14 pr-6 py-4 bg-white dark:bg-slate-800 border-2 border-transparent focus:border-indigo-600 rounded-[2rem] outline-none dark:text-white shadow-sm transition-all text-sm font-bold"
          />
        </div>
      )}

      <div className="flex-1">
        {activeTab === 'directory' && renderDirectory()}
        {activeTab === 'schedule' && renderSchedule()}
        {activeTab === 'analytics' && renderAnalytics()}
      </div>

      {/* Onboard Staff Modal */}
      {isAddingNew && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-2xl z-[150] flex items-center justify-center p-4 md:p-6 overflow-y-auto animate-in zoom-in-95 duration-500">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col my-auto max-h-[95vh]">
            <div className="p-8 md:p-10 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50">
              <div>
                <h2 className="text-3xl font-black dark:text-white tracking-tighter uppercase leading-none">Onboard Staff</h2>
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.3em] mt-1">Expanding Enterprise Human Capital</p>
              </div>
              <button onClick={() => setIsAddingNew(false)} className="p-4 bg-white dark:bg-slate-800 rounded-full text-slate-400 hover:text-red-500 transition-all shadow-sm">
                <X size={28} />
              </button>
            </div>
            
            <form onSubmit={handleAddEmployee} className="flex-1 overflow-y-auto p-8 md:p-10 space-y-8 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Identity Label</label>
                  <input 
                    required
                    type="text" 
                    placeholder="FULL NAME..."
                    value={newEmployee.name}
                    onChange={e => setNewEmployee({...newEmployee, name: e.target.value})}
                    className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-black transition-all shadow-inner"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Corporate Endpoint (Email)</label>
                  <input 
                    required
                    type="email" 
                    placeholder="STAFF@OMNIPOS.ELITE..."
                    value={newEmployee.email}
                    onChange={e => setNewEmployee({...newEmployee, email: e.target.value})}
                    className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-black transition-all shadow-inner"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Hierarchy Placement</label>
                  <select 
                    value={newEmployee.role}
                    onChange={e => setNewEmployee({...newEmployee, role: e.target.value as any})}
                    className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-black uppercase text-xs tracking-widest appearance-none cursor-pointer shadow-inner"
                  >
                    <option value="admin">System Architect (Admin)</option>
                    <option value="manager">Operations Manager</option>
                    <option value="cashier">Point of Sale Cashier</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Secure PIN (4 Digits)</label>
                  <div className="relative group/pin">
                    <Lock size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/pin:text-indigo-600" />
                    <input 
                      required
                      type="password" 
                      maxLength={4}
                      placeholder="****"
                      value={newEmployee.pin}
                      onChange={e => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                        setNewEmployee({...newEmployee, pin: val});
                      }}
                      className="w-full pl-16 pr-6 py-5 bg-slate-50 dark:bg-slate-950 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none dark:text-white font-black text-2xl tracking-[0.5em] transition-all shadow-inner"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 bg-indigo-50 dark:bg-indigo-900/20 rounded-[2rem] border border-indigo-100 dark:border-indigo-800 flex items-start gap-4">
                <Shield size={24} className="text-indigo-600 shrink-0 mt-1" />
                <div className="space-y-1">
                  <p className="text-xs font-black text-indigo-900 dark:text-indigo-200 uppercase tracking-wide">Security Protocol Notice</p>
                  <p className="text-[10px] font-medium text-indigo-700 dark:text-indigo-400 leading-relaxed uppercase">
                    The 4-digit PIN is strictly for terminal access and session synchronization. Staff should never share their biometric PIN with unauthorized assets.
                  </p>
                </div>
              </div>
            </form>

            <div className="p-8 md:p-10 bg-slate-50 dark:bg-slate-950/50 flex flex-col sm:flex-row gap-4 border-t border-slate-100 dark:border-slate-800">
              <button 
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="flex-1 py-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 font-black text-xs uppercase tracking-widest rounded-[1.5rem] transition-all hover:bg-slate-100"
              >
                Abort Protocol
              </button>
              <button 
                onClick={handleAddEmployee}
                className="flex-[2] py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-indigo-500/20 flex items-center justify-center gap-3 transition-all active:scale-95"
              >
                <CheckCircle2 size={22} />
                Confirm Deployment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeesView;
