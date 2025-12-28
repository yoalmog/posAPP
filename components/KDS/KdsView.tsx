
import React from 'react';
import { Utensils, Clock, CheckCircle2, Play, Timer, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TicketStatus } from '../../types';

const KdsView: React.FC = () => {
  const { tickets, updateTicketStatus } = useApp();

  const activeTickets = tickets.filter(t => t.status !== TicketStatus.COMPLETED);

  const getStatusColor = (status: TicketStatus) => {
    switch (status) {
      case TicketStatus.PENDING: return 'border-amber-400 bg-amber-50 dark:bg-amber-900/20';
      case TicketStatus.PREPARING: return 'border-indigo-400 bg-indigo-50 dark:bg-indigo-900/20';
      case TicketStatus.READY: return 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20';
      default: return 'border-slate-200';
    }
  };

  return (
    <div className="p-6 flex flex-col h-full bg-slate-100 dark:bg-slate-950 overflow-hidden">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold dark:text-white">Kitchen Display System</h1>
          <p className="text-slate-500 dark:text-slate-400">Active preparation tickets</p>
        </div>
        <div className="flex gap-4">
          <div className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold flex items-center gap-2 dark:text-white">
            <Timer size={18} className="text-indigo-500" />
            Avg. Prep: 12m
          </div>
          <div className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold flex items-center gap-2 dark:text-white">
            <Clock size={18} className="text-amber-500" />
            {activeTickets.length} Orders Active
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-x-auto pb-6">
        <div className="flex gap-6 h-full min-w-max">
          {activeTickets.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
              <Utensils size={64} className="mb-4 opacity-20" />
              <p className="text-xl font-bold">Kitchen is clear!</p>
              <p>New orders will appear here automatically.</p>
            </div>
          ) : (
            activeTickets.map(ticket => (
              <div 
                key={ticket.id} 
                className={`w-80 flex flex-col rounded-2xl border-t-8 shadow-xl bg-white dark:bg-slate-800 transition-all ${getStatusColor(ticket.status)}`}
              >
                <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-start">
                  <div>
                    <h3 className="font-black text-xl dark:text-white">#{ticket.tableNumber || ticket.id.slice(-4)}</h3>
                    <p className="text-xs text-slate-500 uppercase font-bold mt-1">{ticket.diningOption}</p>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-xs font-bold text-slate-400">
                      {new Date(ticket.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full mt-1 uppercase font-black ${
                      ticket.status === TicketStatus.PENDING ? 'bg-amber-100 text-amber-600' : 
                      ticket.status === TicketStatus.PREPARING ? 'bg-indigo-100 text-indigo-600' : 'bg-emerald-100 text-emerald-600'
                    }`}>
                      {ticket.status}
                    </span>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {ticket.items.map(item => (
                    <div key={item.id} className="flex gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-700 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300">
                        {item.quantity}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-slate-800 dark:text-slate-100">{item.name}</p>
                        {item.variant && <p className="text-xs text-slate-500">» {item.variant.name}</p>}
                        {item.selectedModifiers.map(m => (
                          <p key={m.id} className="text-xs text-indigo-500 dark:text-indigo-400 font-medium">+ {m.name}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 grid grid-cols-1 gap-2 border-t border-slate-100 dark:border-slate-700">
                  {ticket.status === TicketStatus.PENDING && (
                    <button 
                      onClick={() => updateTicketStatus(ticket.id, TicketStatus.PREPARING)}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all"
                    >
                      <Play size={18} /> Start Cooking
                    </button>
                  )}
                  {ticket.status === TicketStatus.PREPARING && (
                    <button 
                      onClick={() => updateTicketStatus(ticket.id, TicketStatus.READY)}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all"
                    >
                      <CheckCircle2 size={18} /> Ready for Pickup
                    </button>
                  )}
                  {ticket.status === TicketStatus.READY && (
                    <button 
                      onClick={() => updateTicketStatus(ticket.id, TicketStatus.COMPLETED)}
                      className="w-full py-3 bg-slate-800 hover:bg-black text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all"
                    >
                      <Trash2 size={18} /> Clear Ticket
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default KdsView;
