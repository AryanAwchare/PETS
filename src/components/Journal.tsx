import React, { useState, useEffect, useCallback } from 'react';
import { 
  Utensils, 
  Zap, 
  Trash2, 
  Plus, 
  X,
  Calendar,
  ChevronRight,
  CheckCircle2,
  Clock,
  Loader2
} from 'lucide-react';
import { cn } from '../lib/utils';
import * as api from '../services/api';

interface JournalEntry {
  id: string;
  pet_id?: string;
  date: string;
  appetite: 'Normal' | 'Low' | 'None';
  energy: 'High' | 'Normal' | 'Lethargic';
  stool: 'Normal' | 'Soft' | 'Diarrhea' | 'Constipated';
  notes: string;
}

interface JournalProps {
  petId?: string;
}

export default function Journal({ petId }: JournalProps) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // ─── Load journal entries from backend ────────────────────────────
  const loadEntries = useCallback(async () => {
    try {
      const data = await api.getJournalEntries();
      if (data && data.length > 0) {
        setEntries(data.map((e: any) => ({
          id: e.id,
          pet_id: e.pet_id,
          date: e.date || e.created_at,
          appetite: e.appetite,
          energy: e.energy,
          stool: e.stool,
          notes: e.notes || '',
        })));
      }
    } catch (err) {
      console.warn('Could not load journal from backend, using local:', err);
      const saved = localStorage.getItem('paws_check_journal');
      if (saved) {
        try { setEntries(JSON.parse(saved)); } catch { /* ignore */ }
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  // ─── Create a new journal entry ───────────────────────────────────
  const handleCreate = async (entry: JournalEntry) => {
    setEntries(prev => [entry, ...prev]);
    setShowForm(false);

    try {
      await api.createJournalEntry({
        pet_id: petId || null,
        appetite: entry.appetite,
        energy: entry.energy,
        stool: entry.stool,
        notes: entry.notes,
      });
    } catch {
      console.warn('Could not save entry to backend');
      // persist locally as fallback
      const updated = [entry, ...entries];
      localStorage.setItem('paws_check_journal', JSON.stringify(updated));
    }
  };

  // ─── Delete a journal entry ───────────────────────────────────────
  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setEntries(prev => prev.filter(e => e.id !== id));

    try {
      await api.deleteJournalEntry(id);
    } catch {
      console.warn('Could not delete from backend');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black tracking-tighter uppercase">Health Journal</h2>
          <p className="text-[#141414]/60 font-serif italic">Daily observations and wellness tracking</p>
        </div>
        
        <button 
          onClick={() => setShowForm(true)}
          className="bg-[#141414] text-[#E4E3E0] px-8 py-3 rounded-full font-black text-sm uppercase tracking-widest hover:scale-105 transition-transform active:scale-95 flex items-center gap-2"
        >
          <Plus size={18} />
          New Entry
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {isLoading ? (
            <div className="bg-white rounded-[2rem] p-20 border border-[#141414]/5 shadow-sm flex items-center justify-center">
              <Loader2 size={28} className="animate-spin text-[#141414]/30" />
            </div>
          ) : entries.length === 0 ? (
            <div className="bg-white rounded-[2rem] p-20 border border-[#141414]/5 shadow-sm text-center space-y-4">
              <div className="size-16 bg-[#141414]/5 rounded-full flex items-center justify-center mx-auto text-[#141414]/20">
                <Clock size={32} />
              </div>
              <p className="text-sm font-bold text-[#141414]/40 uppercase tracking-widest">No journal entries yet</p>
              <p className="text-xs text-[#141414]/30">Start tracking daily observations to help our AI spot patterns.</p>
            </div>
          ) : (
            entries.map((entry) => (
            <div key={entry.id} className="bg-white rounded-[2rem] p-8 border border-[#141414]/5 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="size-12 rounded-xl bg-[#141414]/5 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] font-black uppercase text-[#141414]/40">
                      {new Date(entry.date).toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                    <span className="text-lg font-black leading-none">
                      {new Date(entry.date).getDate()}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">Daily Check-in</h4>
                    <p className="text-xs text-[#141414]/40">{new Date(entry.date).toLocaleTimeString()}</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleDelete(entry.id)}
                  disabled={deletingId === entry.id}
                  className="p-2 text-[#141414]/20 hover:text-red-500 transition-colors disabled:opacity-50"
                >
                  {deletingId === entry.id ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-[#141414]/5 space-y-1">
                  <div className="flex items-center gap-2 text-[#141414]/40">
                    <Utensils size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Appetite</span>
                  </div>
                  <p className="font-bold text-sm">{entry.appetite}</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#141414]/5 space-y-1">
                  <div className="flex items-center gap-2 text-[#141414]/40">
                    <Zap size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Energy</span>
                  </div>
                  <p className="font-bold text-sm">{entry.energy}</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#141414]/5 space-y-1">
                  <div className="flex items-center gap-2 text-[#141414]/40">
                    <CheckCircle2 size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Stool</span>
                  </div>
                  <p className="font-bold text-sm">{entry.stool}</p>
                </div>
              </div>

              {entry.notes && (
                <div className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 italic text-sm text-[#141414]/70">
                  "{entry.notes}"
                </div>
              )}
            </div>
          ))
          )}
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-[#141414] text-[#E4E3E0] rounded-[2rem] p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
            <h3 className="text-xl font-black tracking-tight uppercase mb-4">Why track this?</h3>
            <p className="text-sm text-[#E4E3E0]/60 leading-relaxed">
              Changes in appetite, energy levels, and digestive health are often the first indicators of underlying issues. Consistent tracking helps our AI identify subtle patterns before they become emergencies.
            </p>
          </div>

          <div className="bg-white rounded-[2rem] p-8 border border-[#141414]/5 shadow-sm">
            <h3 className="text-lg font-black uppercase tracking-tight mb-6">Observation Guide</h3>
            <div className="space-y-4">
              {[
                { title: 'Appetite', desc: 'Is your pet eating with enthusiasm or hesitation?' },
                { title: 'Hydration', desc: 'Monitor if they are drinking more or less than usual.' },
                { title: 'Behavior', desc: 'Any unusual hiding, pacing, or vocalization?' },
              ].map((item, i) => (
                <div key={i} className="space-y-1">
                  <h4 className="font-bold text-sm">{item.title}</h4>
                  <p className="text-xs text-[#141414]/40 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-[#141414]/40 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-white rounded-[2.5rem] p-10 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-black tracking-tighter uppercase">Daily Check-in</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-[#141414]/5 rounded-full">
                <X size={24} />
              </button>
            </div>

            <form className="space-y-8" onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const newEntry: JournalEntry = {
                id: `journal_${Date.now()}`,
                pet_id: petId,
                date: new Date().toISOString(),
                appetite: formData.get('appetite') as any,
                energy: formData.get('energy') as any,
                stool: formData.get('stool') as any,
                notes: formData.get('notes') as string,
              };
              handleCreate(newEntry);
            }}>
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40 ml-2">Appetite</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Normal', 'Low', 'None'].map((opt) => (
                      <label key={opt} className="relative cursor-pointer group">
                        <input type="radio" name="appetite" value={opt} className="peer sr-only" defaultChecked={opt === 'Normal'} />
                        <div className="p-3 text-center rounded-xl bg-[#141414]/5 font-bold text-xs peer-checked:bg-[#141414] peer-checked:text-[#E4E3E0] transition-all">
                          {opt}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40 ml-2">Energy Level</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['High', 'Normal', 'Lethargic'].map((opt) => (
                      <label key={opt} className="relative cursor-pointer group">
                        <input type="radio" name="energy" value={opt} className="peer sr-only" defaultChecked={opt === 'Normal'} />
                        <div className="p-3 text-center rounded-xl bg-[#141414]/5 font-bold text-xs peer-checked:bg-[#141414] peer-checked:text-[#E4E3E0] transition-all">
                          {opt}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40 ml-2">Stool Quality</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Normal', 'Soft', 'Diarrhea', 'Constipated'].map((opt) => (
                      <label key={opt} className="relative cursor-pointer group">
                        <input type="radio" name="stool" value={opt} className="peer sr-only" defaultChecked={opt === 'Normal'} />
                        <div className="p-3 text-center rounded-xl bg-[#141414]/5 font-bold text-xs peer-checked:bg-[#141414] peer-checked:text-[#E4E3E0] transition-all">
                          {opt}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40 ml-2">Notes / Observations</label>
                  <textarea 
                    name="notes"
                    placeholder="Any other details..." 
                    className="w-full bg-[#141414]/5 border-none rounded-2xl p-4 text-sm focus:ring-1 focus:ring-[#141414]/20 min-h-[100px]"
                  />
                </div>
              </div>

              <button type="submit" className="w-full bg-[#141414] text-[#E4E3E0] py-4 rounded-full font-black text-sm uppercase tracking-widest hover:scale-[1.02] transition-transform active:scale-95">
                Save Entry
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
