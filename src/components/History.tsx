import React from 'react';
import { 
  Calendar, 
  ChevronRight, 
  Search,
  Filter,
  MoreVertical,
  Clock
} from 'lucide-react';
import { HealthLog } from '../types';
import { cn } from '../lib/utils';

interface HistoryProps {
  logs: HealthLog[];
  onViewLog: (log: HealthLog) => void;
}

export default function HistoryView({ logs, onViewLog }: HistoryProps) {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black tracking-tighter uppercase">Health Records</h2>
          <p className="text-[#141414]/60 font-serif italic">Complete medical history and AI assessments</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#141414]/40" size={16} />
            <input 
              type="text" 
              placeholder="Search history..." 
              className="bg-white border border-[#141414]/10 rounded-full pl-10 pr-4 py-2 text-sm focus:ring-1 focus:ring-[#141414]/20 w-64 shadow-sm"
            />
          </div>
          <button className="p-2.5 bg-white border border-[#141414]/10 rounded-full shadow-sm hover:bg-[#141414]/5 transition-colors">
            <Filter size={18} />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-[#141414]/5 shadow-sm overflow-hidden">
        <div className="grid grid-cols-12 px-8 py-4 bg-[#141414]/5 border-b border-[#141414]/5 text-[10px] font-black uppercase tracking-widest text-[#141414]/40">
          <div className="col-span-4">Date & Assessment</div>
          <div className="col-span-3">Condition</div>
          <div className="col-span-2">Risk Score</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-1"></div>
        </div>

        <div className="divide-y divide-[#141414]/5">
          {logs.length === 0 ? (
            <div className="p-20 text-center space-y-4">
              <div className="size-16 bg-[#141414]/5 rounded-full flex items-center justify-center mx-auto text-[#141414]/20">
                <Clock size={32} />
              </div>
              <p className="text-sm font-bold text-[#141414]/40 uppercase tracking-widest">No records found</p>
            </div>
          ) : (
            logs.map((log) => (
              <div 
                key={log.id} 
                onClick={() => onViewLog(log)}
                className="grid grid-cols-12 px-8 py-6 items-center hover:bg-[#141414]/5 transition-colors cursor-pointer group"
              >
                <div className="col-span-4 flex items-center gap-4">
                  <div className="size-12 rounded-xl bg-[#141414]/5 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] font-black uppercase text-[#141414]/40">
                      {new Date(log.assessment.timestamp).toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                    <span className="text-lg font-black leading-none">
                      {new Date(log.assessment.timestamp).getDate()}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Visual Scan #{log.id.slice(-4)}</h4>
                    <p className="text-xs text-[#141414]/40">{new Date(log.assessment.timestamp).toLocaleTimeString()} • {log.petId === 'pet_1' ? 'Dog' : 'Pet'}</p>
                  </div>
                </div>
                
                <div className="col-span-3">
                  <p className="text-sm font-bold">{log.assessment.condition}</p>
                  <p className="text-[10px] text-[#141414]/40 uppercase font-black tracking-widest">
                    {log.assessment.detected_symptoms.length} symptoms detected
                  </p>
                </div>

                <div className="col-span-2">
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-1.5 bg-[#141414]/5 rounded-full overflow-hidden">
                      <div 
                        className={cn(
                          "h-full rounded-full",
                          log.risk_score > 70 ? "bg-red-500" : log.risk_score > 30 ? "bg-orange-500" : "bg-emerald-500"
                        )}
                        style={{ width: `${log.risk_score}%` }}
                      />
                    </div>
                    <span className="text-sm font-black">{log.risk_score}</span>
                  </div>
                </div>

                <div className="col-span-2">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                    log.status === 'Healthy' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600" :
                    log.status === 'Urgent' ? "bg-red-500/10 border-red-500/20 text-red-600" :
                    log.status === 'Monitor' ? "bg-orange-500/10 border-orange-500/20 text-orange-600" :
                    "bg-slate-500/10 border-slate-500/20 text-slate-600"
                  )}>
                    {log.status}
                  </span>
                </div>

                <div className="col-span-1 text-right">
                  <button className="p-2 text-[#141414]/20 group-hover:text-[#141414] transition-colors">
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
