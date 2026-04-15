import { 
  Scan,
  ChevronRight,
  Utensils,
  Zap,
  CheckCircle2,
  MessageCircle,
  Maximize2
} from 'lucide-react';
import { 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis
} from 'recharts';
import { PetProfile, HealthLog } from '../types';
import { cn } from '../lib/utils';
import { generateWholeHealthReport } from '../lib/report-utils';
import { Download } from 'lucide-react';


interface DashboardProps {
  pet: PetProfile;
  logs: HealthLog[];
  onStartScan: () => void;
  onGoToJournal: () => void;
  onGoToCompare: () => void;
}

export default function Dashboard({ pet, logs, onStartScan, onGoToJournal, onGoToCompare }: DashboardProps) {
  const latestLog = logs[0];
  
  const chartData = [...logs].reverse().map(log => ({
    date: new Date(log.assessment.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: log.risk_score
  }));

  const dailyCheckin = {
    appetite: 'Normal',
    energy: 'High',
    stool: 'Normal'
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Hero Section */}
      <section className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-[#141414] text-[#E4E3E0] rounded-[2rem] p-8 md:p-10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[100px] -mr-32 -mt-32 group-hover:scale-110 transition-transform duration-1000"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
            <div className="size-32 md:size-40 rounded-full border-4 border-[#E4E3E0]/10 overflow-hidden shadow-2xl">
              <img 
                src={pet.avatar || "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&q=80&w=400"} 
                alt={pet.name} 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-4">
                <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Status: {latestLog?.status || 'Healthy'}
              </div>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-2">
                {pet.name} <span className="text-[#E4E3E0]/30 font-light">{pet.breed}</span>
              </h2>
              <p className="text-[#E4E3E0]/60 max-w-md mb-6">
                {pet.age} year old {pet.species}. Last AI scan was {latestLog ? new Date(latestLog.assessment.timestamp).toLocaleDateString() : 'never'}.
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-4">
                <button 
                  onClick={onStartScan}
                  className="bg-emerald-500 text-white px-8 py-3 rounded-full font-black text-sm uppercase tracking-widest hover:scale-105 transition-transform active:scale-95 flex items-center gap-2"
                >
                  <Scan size={18} />
                  Start AI Scan
                </button>
                <button 
                  onClick={onGoToCompare}
                  className="bg-white text-[#141414] px-8 py-3 rounded-full font-black text-sm uppercase tracking-widest hover:scale-105 transition-transform active:scale-95 flex items-center gap-2"
                >
                  <Maximize2 size={18} />
                  Compare Progress
                </button>
                <button 
                  onClick={onGoToJournal}
                  className="bg-white/10 text-white px-8 py-3 rounded-full font-black text-sm uppercase tracking-widest hover:bg-white/20 transition-all active:scale-95"
                >
                  Daily Check-in
                </button>
                <button 
                  onClick={() => generateWholeHealthReport(pet, logs)}
                  className="bg-white/10 text-white p-3 rounded-full hover:bg-white/20 transition-all active:scale-95 group relative"
                  title="Quick Health Report"
                >
                  <Download size={20} />
                  <span className="absolute -top-10 left-1/2 -translate-x-1/2 scale-0 group-hover:scale-100 transition-transform bg-[#141414] text-white text-[10px] py-1 px-3 rounded font-black whitespace-nowrap">Health Report</span>
                </button>
              </div>

            </div>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] p-8 border border-[#141414]/5 shadow-sm flex flex-col justify-center items-center text-center">
          <div className="relative size-48 mb-6">
            <svg className="size-full transform -rotate-90">
              <circle 
                cx="96" cy="96" r="80" 
                className="stroke-[#141414]/5 fill-none" 
                strokeWidth="16" 
              />
              <circle 
                cx="96" cy="96" r="80" 
                className={cn(
                  "fill-none transition-all duration-1000 ease-out",
                  (latestLog?.risk_score || 0) > 70 ? "stroke-red-500" : (latestLog?.risk_score || 0) > 30 ? "stroke-orange-500" : "stroke-emerald-500"
                )}
                strokeWidth="16" 
                strokeDasharray={502.6}
                strokeDashoffset={502.6 - (502.6 * (latestLog?.risk_score || 0)) / 100}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-black tracking-tighter">{latestLog?.risk_score || 0}</span>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40">Risk Score</span>
            </div>
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-lg">Wellness Index</h3>
            <p className="text-sm text-[#141414]/60 italic font-serif">Based on latest visual analysis</p>
          </div>
        </div>
      </section>

      {/* Daily Observations Grid */}
      <section className="grid md:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl p-8 border border-[#141414]/5 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-widest text-[#141414]/40">Daily Observations</h3>
            <button onClick={onGoToJournal} className="text-emerald-500 hover:underline text-[10px] font-black uppercase tracking-widest">Update</button>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center space-y-2">
              <div className="size-12 rounded-2xl bg-orange-500/10 flex items-center justify-center mx-auto text-orange-600">
                <Utensils size={20} />
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40">Appetite</p>
              <p className="font-bold text-sm">{dailyCheckin.appetite}</p>
            </div>
            <div className="text-center space-y-2">
              <div className="size-12 rounded-2xl bg-yellow-500/10 flex items-center justify-center mx-auto text-yellow-600">
                <Zap size={20} />
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40">Energy</p>
              <p className="font-bold text-sm">{dailyCheckin.energy}</p>
            </div>
            <div className="text-center space-y-2">
              <div className="size-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto text-emerald-600">
                <CheckCircle2 size={20} />
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40">Stool</p>
              <p className="font-bold text-sm">{dailyCheckin.stool}</p>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 bg-white rounded-[2rem] p-8 border border-[#141414]/5 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-black tracking-tight uppercase">Health Trend</h3>
              <p className="text-sm text-[#141414]/40 italic font-serif">Risk score progression</p>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1 text-[10px] font-black uppercase rounded-full bg-[#141414] text-[#E4E3E0]">Week</button>
              <button className="px-3 py-1 text-[10px] font-black uppercase rounded-full hover:bg-[#141414]/5">Month</button>
            </div>
          </div>
          
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#141414" strokeOpacity={0.05} />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#14141466' }}
                  dy={10}
                />
                <YAxis hide domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#141414', 
                    border: 'none', 
                    borderRadius: '12px',
                    color: '#E4E3E0',
                    fontSize: '12px',
                    fontWeight: '700'
                  }}
                  itemStyle={{ color: '#10b981' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#10b981" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorScore)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Reminders & History Summary */}
      <section className="grid lg:grid-cols-3 gap-8">
        <div className="bg-[#141414] text-[#E4E3E0] rounded-[2rem] p-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 size-32 bg-emerald-500/20 rounded-full blur-3xl -mr-16 -mt-16"></div>
          <div className="relative z-10">
            <div className="size-12 rounded-2xl bg-emerald-500 flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/20">
              <MessageCircle size={24} className="text-white" />
            </div>
            <h3 className="text-xl font-black tracking-tight uppercase mb-2">Ask Pet Expert</h3>
            <p className="text-[#E4E3E0]/60 text-sm mb-6">Have questions about behavior, diet, or symptoms? Chat with our AI expert anytime.</p>
            <button 
              onClick={() => {
                // This is a bit of a hack to open the chatbot from another component
                // In a real app, we'd use a global state or a ref
                const chatBtn = document.querySelector('button[class*="fixed bottom-6 right-6"]') as HTMLButtonElement;
                chatBtn?.click();
              }}
              className="w-full py-3 bg-white text-[#141414] rounded-full font-black text-xs uppercase tracking-widest hover:scale-105 transition-transform"
            >
              Open Chat
            </button>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] p-8 border border-[#141414]/5 shadow-sm">
          <h3 className="text-xl font-black tracking-tight uppercase mb-6">Upcoming</h3>
          <div className="space-y-4">
            {[
              { title: 'Rabies Booster', date: 'Oct 24', time: '10:30 AM', type: 'Vet Visit' },
              { title: 'Weight Check', date: 'Oct 28', time: '02:00 PM', type: 'Home' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-[#141414]/5 group cursor-pointer hover:bg-[#141414]/10 transition-colors">
                <div className="size-12 rounded-xl bg-white flex flex-col items-center justify-center text-center shadow-sm">
                  <span className="text-[10px] font-black uppercase text-[#141414]/40">{item.date.split(' ')[0]}</span>
                  <span className="text-lg font-black leading-none">{item.date.split(' ')[1]}</span>
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-sm">{item.title}</h4>
                  <p className="text-[10px] text-[#141414]/40 uppercase font-bold tracking-widest">{item.time}</p>
                </div>
                <ChevronRight size={16} className="text-[#141414]/20 group-hover:text-[#141414] transition-colors" />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-[2rem] p-8 border border-[#141414]/5 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-black tracking-tight uppercase">Recent Scans</h3>
            <button className="text-emerald-500 hover:underline text-[10px] font-black uppercase tracking-widest">View All</button>
          </div>
          <div className="space-y-4">
            {logs.slice(0, 2).map((log) => (
              <div key={log.id} className="flex items-center gap-6 p-4 rounded-2xl hover:bg-[#141414]/5 transition-colors cursor-pointer group">
                <div className="size-16 rounded-2xl bg-[#141414]/5 overflow-hidden">
                  <img src={log.assessment.imageUrl || "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=100"} alt="Scan" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold">{log.assessment.condition}</h4>
                  <p className="text-xs text-[#141414]/40">{new Date(log.assessment.timestamp).toLocaleDateString()} • {log.assessment.detected_symptoms.length} symptoms</p>
                </div>
                <div className="text-right">
                  <div className={cn(
                    "text-xl font-black tracking-tighter",
                    log.risk_score > 70 ? "text-red-500" : log.risk_score > 30 ? "text-orange-500" : "text-emerald-500"
                  )}>{log.risk_score}</div>
                  <p className="text-[8px] font-black uppercase tracking-widest text-[#141414]/40">Risk Score</p>
                </div>
                <ChevronRight size={16} className="text-[#141414]/20 group-hover:text-[#141414] transition-colors" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
