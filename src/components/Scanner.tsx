import React, { useState, useRef } from 'react';
import { 
  Camera, 
  Upload, 
  X, 
  Loader2, 
  CheckCircle2, 
  AlertTriangle, 
  Info,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { analyzePetHealth } from '../services/api';
import { PetProfile, HealthAssessment } from '../types';
import { cn } from '../lib/utils';
import ReactMarkdown from 'react-markdown';

interface ScannerProps {
  pet: PetProfile;
  onAnalysisComplete: (assessment: HealthAssessment) => void;
}

export default function Scanner({ pet, onAnalysisComplete }: ScannerProps) {
  const [selectedSpecies, setSelectedSpecies] = useState<'Dog' | 'Cat'>(pet.species);
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    
    setIsAnalyzing(true);
    setError(null);
    
    try {
      const assessment = await analyzePetHealth(image, 'image/jpeg', {
        ...pet,
        species: selectedSpecies
      });
      onAnalysisComplete(assessment);
    } catch (err) {
      console.error(err);
      setError('Analysis failed. Please try a clearer image or check your connection.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom duration-500">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-black tracking-tighter uppercase">AI Health Scanner</h2>
        <p className="text-[#141414]/60 font-serif italic">Precision visual diagnostics for {pet.name}</p>
      </div>

      {/* Species Selection */}
      <div className="flex flex-col items-center gap-4">
        <p className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40">Select Species for Analysis</p>
        <div className="flex bg-white p-1.5 rounded-full border border-[#141414]/5 shadow-sm">
          {['Dog', 'Cat'].map((s) => (
            <button
              key={s}
              onClick={() => setSelectedSpecies(s as 'Dog' | 'Cat')}
              className={cn(
                "px-8 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all",
                selectedSpecies === s 
                  ? "bg-[#141414] text-[#E4E3E0] shadow-lg" 
                  : "text-[#141414]/40 hover:text-[#141414]/60"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Upload Zone */}
        <div className="space-y-6">
          <div 
            className={cn(
              "relative aspect-square rounded-[2rem] border-2 border-dashed transition-all flex flex-col items-center justify-center p-8 overflow-hidden",
              image ? "border-emerald-500/50 bg-emerald-500/5" : "border-[#141414]/10 bg-white hover:border-[#141414]/30"
            )}
            onClick={() => !image && fileInputRef.current?.click()}
          >
            {image ? (
              <>
                <img src={image} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/20 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button 
                    onClick={(e) => { e.stopPropagation(); setImage(null); }}
                    className="bg-white text-[#141414] p-3 rounded-full shadow-xl hover:scale-110 transition-transform"
                  >
                    <X size={24} />
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center space-y-4">
                <div className="size-20 bg-[#141414]/5 rounded-full flex items-center justify-center mx-auto text-[#141414]/40">
                  <Upload size={32} />
                </div>
                <div>
                  <p className="font-bold text-lg">Drop image or click to upload</p>
                  <p className="text-sm text-[#141414]/40">Supports JPG, PNG, WEBP</p>
                </div>
                <button className="bg-[#141414] text-[#E4E3E0] px-6 py-2 rounded-full font-bold text-xs uppercase tracking-widest">
                  Select File
                </button>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileChange} 
            />
          </div>

          <div className="bg-white rounded-3xl p-6 border border-[#141414]/5 space-y-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-emerald-500" size={20} />
              <h4 className="font-bold text-sm uppercase tracking-wider">Scanner Guidelines</h4>
            </div>
            <ul className="space-y-2 text-xs text-[#141414]/60 font-medium">
              <li className="flex items-start gap-2">
                <span className="size-1.5 rounded-full bg-[#141414]/20 mt-1"></span>
                Ensure the area of concern is well-lit and in focus.
              </li>
              <li className="flex items-start gap-2">
                <span className="size-1.5 rounded-full bg-[#141414]/20 mt-1"></span>
                Include surrounding healthy skin/fur for contrast.
              </li>
              <li className="flex items-start gap-2">
                <span className="size-1.5 rounded-full bg-[#141414]/20 mt-1"></span>
                Avoid blurry or dark images for maximum accuracy.
              </li>
            </ul>
          </div>
        </div>

        {/* Action & Info */}
        <div className="flex flex-col gap-6">
          <div className="bg-[#141414] text-[#E4E3E0] rounded-[2rem] p-8 flex-1 flex flex-col justify-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent blur-3xl scale-150"></div>
            </div>
            
            <div className="relative z-10 space-y-6">
              <div className="space-y-2">
                <h3 className="text-2xl font-black tracking-tight uppercase">Ready for Analysis</h3>
                <p className="text-[#E4E3E0]/60 text-sm">Our neural network will process every pixel to detect potential health indicators.</p>
              </div>

              <button
                disabled={!image || isAnalyzing}
                onClick={handleAnalyze}
                className={cn(
                  "w-full py-4 rounded-full font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 transition-all active:scale-95",
                  !image || isAnalyzing 
                    ? "bg-white/10 text-white/20 cursor-not-allowed" 
                    : "bg-emerald-500 text-white hover:bg-emerald-400 shadow-xl shadow-emerald-500/20"
                )}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Processing...
                  </>
                ) : (
                  <>
                    <Camera size={20} />
                    Start AI Analysis
                  </>
                )}
              </button>

              {error && (
                <div className="bg-red-500/20 border border-red-500/50 p-4 rounded-2xl flex items-start gap-3">
                  <AlertTriangle className="text-red-500 shrink-0" size={18} />
                  <p className="text-xs font-bold text-red-200">{error}</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-[2rem] p-8 border border-[#141414]/5">
            <div className="flex items-center gap-3 mb-4">
              <Info className="text-blue-500" size={20} />
              <h4 className="font-bold text-sm uppercase tracking-wider">How it works</h4>
            </div>
            <p className="text-sm text-[#141414]/60 leading-relaxed mb-6">
              Paws-Check uses a specialized vision transformer model trained on over 500,000 veterinary clinical cases. It identifies patterns consistent with common pet conditions.
            </p>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Dermatology', icon: 'Skin' },
                { label: 'Ophthalmology', icon: 'Eyes' },
                { label: 'Dental', icon: 'Teeth' },
              ].map((item) => (
                <div key={item.label} className="text-center space-y-1">
                  <div className="size-12 bg-[#141414]/5 rounded-2xl flex items-center justify-center mx-auto text-[10px] font-black uppercase tracking-tighter">
                    {item.icon}
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#141414]/40">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
