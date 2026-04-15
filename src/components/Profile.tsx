import React, { useState, useMemo, useRef } from 'react';
import { 
  User, 
  Camera, 
  Save, 
  ArrowLeft,
  Info,
  CheckCircle2,
  Search
} from 'lucide-react';
import { PetProfile } from '../types';
import { cn } from '../lib/utils';
import { DOG_BREEDS, CAT_BREEDS } from '../constants';

interface ProfileProps {
  pet: PetProfile;
  onSave: (updatedPet: PetProfile) => void;
  onBack: () => void;
}

export default function Profile({ pet, onSave, onBack }: ProfileProps) {
  const [formData, setFormData] = useState<PetProfile>(pet);
  const [isSaved, setIsSaved] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const breedSuggestions = useMemo(() => {
    const list = formData.species === 'Dog' ? DOG_BREEDS : CAT_BREEDS;
    if (!formData.breed) return [];
    return list.filter(b => 
      b.toLowerCase().includes(formData.breed.toLowerCase()) && 
      b.toLowerCase() !== formData.breed.toLowerCase()
    ).slice(0, 5);
  }, [formData.breed, formData.species]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'age' ? parseInt(value) || 0 : value
    }));
    if (name === 'breed') setShowSuggestions(true);
  };

  const selectBreed = (breed: string) => {
    setFormData(prev => ({ ...prev, breed }));
    setShowSuggestions(false);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) return;

    // Limit to 5MB
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be under 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, avatar: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-[#141414]/5 rounded-full transition-colors flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-[#141414]/60"
        >
          <ArrowLeft size={18} />
          Back
        </button>
        <h2 className="text-2xl font-black tracking-tighter uppercase">Pet Profile</h2>
        <div className="w-20"></div> {/* Spacer */}
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Avatar Upload */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative group">
            <div className="size-32 rounded-full border-4 border-white shadow-xl overflow-hidden bg-[#141414]/5">
              <img 
                src={formData.avatar || "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&q=80&w=400"} 
                alt="Pet Avatar" 
                className="w-full h-full object-cover"
              />
            </div>
            <button 
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="absolute bottom-0 right-0 p-2 bg-[#141414] text-[#E4E3E0] rounded-full shadow-lg hover:scale-110 transition-transform"
            >
              <Camera size={16} />
            </button>
            <input 
              type="file"
              ref={avatarInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleAvatarChange}
            />
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40">Tap camera to update photo</p>
        </div>

        <div className="bg-white rounded-[2rem] p-8 border border-[#141414]/5 shadow-sm space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40 ml-2">Pet Name</label>
              <input 
                type="text" 
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full bg-[#141414]/5 border-none rounded-2xl p-4 text-sm font-bold focus:ring-1 focus:ring-[#141414]/20"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40 ml-2">Species</label>
              <div className="grid grid-cols-2 gap-2">
                {['Dog', 'Cat'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, species: s as 'Dog' | 'Cat', breed: '' }))}
                    className={cn(
                      "p-4 rounded-2xl font-bold text-sm transition-all",
                      formData.species === s 
                        ? "bg-[#141414] text-[#E4E3E0]" 
                        : "bg-[#141414]/5 text-[#141414]/60 hover:bg-[#141414]/10"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 relative">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40 ml-2">Breed</label>
              <div className="relative">
                <input 
                  type="text" 
                  name="breed"
                  value={formData.breed}
                  onChange={handleChange}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  className="w-full bg-[#141414]/5 border-none rounded-2xl p-4 text-sm font-bold focus:ring-1 focus:ring-[#141414]/20"
                  placeholder="Type to search..."
                  autoComplete="off"
                  required
                />
                {showSuggestions && breedSuggestions.length > 0 && (
                  <div className="absolute z-50 top-full left-0 right-0 mt-2 bg-white border border-[#141414]/10 rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                    {breedSuggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => selectBreed(suggestion)}
                        className="w-full text-left px-4 py-3 text-xs font-bold hover:bg-[#141414]/5 transition-colors border-b border-[#141414]/5 last:border-none flex items-center justify-between group"
                      >
                        {suggestion}
                        <Search size={12} className="opacity-0 group-hover:opacity-40 transition-opacity" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40 ml-2">Age (Years)</label>
              <input 
                type="number" 
                name="age"
                value={formData.age}
                onChange={handleChange}
                className="w-full bg-[#141414]/5 border-none rounded-2xl p-4 text-sm font-bold focus:ring-1 focus:ring-[#141414]/20"
                min="0"
                max="30"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40 ml-2">Medical History / Notes</label>
            <textarea 
              name="history"
              value={formData.history}
              onChange={handleChange}
              className="w-full bg-[#141414]/5 border-none rounded-2xl p-4 text-sm font-bold focus:ring-1 focus:ring-[#141414]/20 min-h-[120px]"
              placeholder="Allergies, chronic conditions, vaccinations..."
            />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <button 
            type="submit"
            className="w-full bg-[#141414] text-[#E4E3E0] py-4 rounded-full font-black text-sm uppercase tracking-widest hover:scale-[1.02] transition-transform active:scale-95 flex items-center justify-center gap-3"
          >
            <Save size={20} />
            Save Profile
          </button>

          {isSaved && (
            <div className="flex items-center justify-center gap-2 text-emerald-500 animate-in fade-in slide-in-from-top-2">
              <CheckCircle2 size={16} />
              <span className="text-xs font-bold uppercase tracking-widest">Profile Updated Successfully</span>
            </div>
          )}
        </div>

        <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-6 flex items-start gap-4">
          <Info className="text-blue-500 shrink-0" size={20} />
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-blue-900">Species-Specific Analysis</h4>
            <p className="text-xs text-blue-800/60 leading-relaxed">
              Selecting the correct species is critical. Our AI uses different diagnostic models for dogs and cats, as symptoms (like lethargy or skin conditions) can indicate very different underlying issues.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
