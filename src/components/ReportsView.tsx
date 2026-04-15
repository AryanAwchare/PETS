import React, { useRef } from 'react';
import { 
  FileText, 
  Download, 
  ChevronRight, 
  Activity, 
  Clock, 
  Stethoscope,
  Layout
} from 'lucide-react';
import { PetProfile, HealthLog } from '../types';
import { cn } from '../lib/utils';
import { 
  generateIndividualReport, 
  generateWholeHealthReport, 
  generateVetReadyReport 
} from '../lib/report-utils';

interface ReportsViewProps {
  pet: PetProfile;
  logs: HealthLog[];
}

export default function ReportsView({ pet, logs }: ReportsViewProps) {
  const chartRef = useRef<HTMLDivElement>(null);

  const handleDownloadWhole = async () => {
    // In a real app, we might want to temporarily render a chart specifically for the PDF
    // or use the one from the dash if it's currently mounted.
    // For now, we'll pass the ref if it's available.
    await generateWholeHealthReport(pet, logs, chartRef.current || undefined);
  };

  const reportTypes = [
    {
      id: 'whole',
      title: 'Whole Health Summary',
      description: 'Comprehensive multi-page record including health trends, profile data, and clinical history.',
      icon: Activity,
      color: 'bg-emerald-500',
      action: handleDownloadWhole
    },
    {
      id: 'vet',
      title: 'Vet-Ready Clinical Export',
      description: 'A data-heavy, ultra-clean technical summary optimized for veterinary professionals.',
      icon: Stethoscope,
      color: 'bg-blue-500',
      action: () => logs[0] && generateVetReadyReport(pet, logs[0].assessment)
    },
    {
      id: 'timeline',
      title: 'Visual Progression Timeline',
      description: 'Side-by-side comparison of scanned areas to track healing or condition changes.',
      icon: Clock,
      color: 'bg-orange-500',
      disabled: logs.length < 2,
      action: () => alert('Processing visual timeline...') // Future implementation for complex multi-image PDF
    }
  ];

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="space-y-2">
        <h2 className="text-4xl font-black tracking-tighter uppercase">Health Reports</h2>
        <p className="text-[#141414]/60 font-serif italic">Export professional records for {pet.name}</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {reportTypes.map((type) => (
          <div 
            key={type.id}
            className={cn(
              "group bg-white rounded-[2rem] p-8 border border-[#141414]/5 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1 relative overflow-hidden",
              type.disabled && "opacity-50 grayscale cursor-not-allowed"
            )}
          >
            <div className={cn("size-14 rounded-2xl flex items-center justify-center mb-6 text-white shadow-lg", type.color)}>
              <type.icon size={28} />
            </div>
            
            <h3 className="text-xl font-black uppercase tracking-tight mb-3">{type.title}</h3>
            <p className="text-sm text-[#141414]/60 leading-relaxed mb-8">
              {type.description}
            </p>

            <button
              disabled={type.disabled}
              onClick={type.action}
              className="w-full py-4 rounded-xl bg-[#141414] text-[#E4E3E0] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 group-hover:bg-emerald-500 transition-colors"
            >
              <Download size={16} />
              Generate Report
            </button>

            {type.disabled && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[2px]">
                <p className="bg-[#141414] text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl">
                  {type.id === 'timeline' ? 'Requires 2+ Scans' : 'No Data Available'}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="bg-[#141414] text-[#E4E3E0] rounded-[2.5rem] p-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] -mr-48 -mt-48"></div>
        
        <div className="relative z-10 space-y-8">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-black uppercase tracking-tight">Individual Assessments</h3>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#E4E3E0]/40">Last 10 Records</span>
          </div>

          <div className="space-y-4">
            {logs.length > 0 ? (
              logs.slice(0, 10).map((log) => (
                <div 
                  key={log.id} 
                  className="flex flex-col md:flex-row md:items-center gap-6 p-6 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors group"
                >
                  <div className="size-20 rounded-2xl bg-white/5 overflow-hidden border border-white/10 shrink-0">
                    <img src={log.assessment.imageUrl} alt="Scan" className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-3">
                      <h4 className="font-bold text-lg">{log.assessment.condition}</h4>
                      <span className={cn(
                        "px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest",
                        log.status === 'Urgent' ? "bg-red-500/20 text-red-400" : log.status === 'Monitor' ? "bg-orange-500/20 text-orange-400" : "bg-emerald-500/20 text-emerald-400"
                      )}>
                        {log.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#E4E3E0]/40">
                      Scanned on {new Date(log.assessment.timestamp).toLocaleDateString()} at {new Date(log.assessment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => generateIndividualReport(pet, log.assessment)}
                      className="p-4 rounded-2xl bg-white/5 hover:bg-white text-[#E4E3E0] hover:text-[#141414] transition-all flex flex-col items-center gap-2 group/btn"
                    >
                      <Download size={20} />
                      <span className="text-[8px] font-black uppercase tracking-widest scale-0 group-hover/btn:scale-100 transition-transform">Clinical</span>
                    </button>
                    <button 
                      onClick={() => generateVetReadyReport(pet, log.assessment)}
                      className="p-4 rounded-2xl bg-white/5 hover:bg-blue-500 text-[#E4E3E0] transition-all flex flex-col items-center gap-2 group/btn"
                    >
                      <Stethoscope size={20} />
                      <span className="text-[8px] font-black uppercase tracking-widest scale-0 group-hover/btn:scale-100 transition-transform">Vet-Ready</span>
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
                <FileText className="mx-auto text-[#E4E3E0]/20 mb-4" size={48} />
                <p className="text-[#E4E3E0]/40 font-bold uppercase tracking-widest text-sm">No analysis history found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
