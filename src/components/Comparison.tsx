import React, { useState, useRef, useEffect } from 'react';
import { Upload, Image as ImageIcon, ChevronLeft, ChevronRight, Maximize2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface ComparisonProps {
  onBack?: () => void;
}

export default function Comparison({ onBack }: ComparisonProps) {
  const [beforeImage, setBeforeImage] = useState<string | null>(null);
  const [afterImage, setAfterImage] = useState<string | null>(null);
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'before' | 'after') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'before') setBeforeImage(reader.result as string);
        else setAfterImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const position = ((x - rect.left) / rect.width) * 100;
    
    setSliderPosition(Math.max(0, Math.min(100, position)));
  };

  useEffect(() => {
    const handleMouseUp = () => setIsDragging(false);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchend', handleMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black tracking-tighter uppercase">Progress Tracker</h2>
          <p className="text-sm text-[#141414]/40 italic font-serif">Compare healing or growth over time</p>
        </div>
        {onBack && (
          <button 
            onClick={onBack}
            className="p-3 rounded-full bg-[#141414]/5 hover:bg-[#141414]/10 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
        )}
      </div>

      {/* Upload Controls */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <label className="block text-[10px] font-black uppercase tracking-widest text-[#141414]/40">Baseline / Before</label>
          <div className={cn(
            "relative aspect-square rounded-[2rem] border-2 border-dashed flex flex-col items-center justify-center transition-all overflow-hidden group",
            beforeImage ? "border-transparent" : "border-[#141414]/10 hover:border-emerald-500/50 bg-white"
          )}>
            {beforeImage ? (
              <>
                <img src={beforeImage} alt="Before" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <button 
                    onClick={() => setBeforeImage(null)}
                    className="p-3 bg-red-500 text-white rounded-full hover:scale-110 transition-transform"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </>
            ) : (
              <label className="cursor-pointer flex flex-col items-center gap-4 p-8 text-center">
                <div className="size-16 rounded-2xl bg-[#141414]/5 flex items-center justify-center text-[#141414]/40 group-hover:bg-emerald-500/10 group-hover:text-emerald-500 transition-colors">
                  <Upload size={32} />
                </div>
                <div>
                  <p className="font-bold">Upload Baseline</p>
                  <p className="text-xs text-[#141414]/40">The first photo of the condition</p>
                </div>
                <input type="file" className="hidden" onChange={(e) => handleImageUpload(e, 'before')} accept="image/*" />
              </label>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <label className="block text-[10px] font-black uppercase tracking-widest text-[#141414]/40">Latest / After</label>
          <div className={cn(
            "relative aspect-square rounded-[2rem] border-2 border-dashed flex flex-col items-center justify-center transition-all overflow-hidden group",
            afterImage ? "border-transparent" : "border-[#141414]/10 hover:border-emerald-500/50 bg-white"
          )}>
            {afterImage ? (
              <>
                <img src={afterImage} alt="After" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <button 
                    onClick={() => setAfterImage(null)}
                    className="p-3 bg-red-500 text-white rounded-full hover:scale-110 transition-transform"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </>
            ) : (
              <label className="cursor-pointer flex flex-col items-center gap-4 p-8 text-center">
                <div className="size-16 rounded-2xl bg-[#141414]/5 flex items-center justify-center text-[#141414]/40 group-hover:bg-emerald-500/10 group-hover:text-emerald-500 transition-colors">
                  <Upload size={32} />
                </div>
                <div>
                  <p className="font-bold">Upload Latest</p>
                  <p className="text-xs text-[#141414]/40">The current state of the pet</p>
                </div>
                <input type="file" className="hidden" onChange={(e) => handleImageUpload(e, 'after')} accept="image/*" />
              </label>
            )}
          </div>
        </div>
      </div>

      {/* Comparison Slider */}
      {beforeImage && afterImage && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black tracking-tight uppercase">Visual Comparison</h3>
            <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-[#141414]/40">
              <span>Before</span>
              <div className="w-12 h-1 bg-[#141414]/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 transition-all" 
                  style={{ width: `${sliderPosition}%` }}
                />
              </div>
              <span>After</span>
            </div>
          </div>

          <div 
            ref={containerRef}
            className="relative aspect-video rounded-[2.5rem] overflow-hidden cursor-ew-resize select-none border-4 border-white shadow-2xl"
            onMouseMove={handleMouseMove}
            onTouchMove={handleMouseMove}
            onMouseDown={() => setIsDragging(true)}
            onTouchStart={() => setIsDragging(true)}
          >
            {/* After Image (Background) */}
            <img 
              src={afterImage} 
              alt="After" 
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Before Image (Foreground with Clip) */}
            <div 
              className="absolute inset-0 w-full h-full overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
            >
              <img 
                src={beforeImage} 
                alt="Before" 
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>

            {/* Slider Handle */}
            <div 
              className="absolute inset-y-0 w-1 bg-white shadow-[0_0_10px_rgba(0,0,0,0.3)] z-10"
              style={{ left: `${sliderPosition}%` }}
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-12 bg-white rounded-full shadow-xl flex items-center justify-center gap-1">
                <ChevronLeft size={16} className="text-[#141414]/40" />
                <ChevronRight size={16} className="text-[#141414]/40" />
              </div>
            </div>

            {/* Labels */}
            <div className="absolute bottom-6 left-6 px-4 py-2 bg-black/50 backdrop-blur-md text-white rounded-full text-[10px] font-black uppercase tracking-widest pointer-events-none">
              Baseline
            </div>
            <div className="absolute bottom-6 right-6 px-4 py-2 bg-emerald-500/80 backdrop-blur-md text-white rounded-full text-[10px] font-black uppercase tracking-widest pointer-events-none">
              Current
            </div>
          </div>

          <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-3xl p-6 flex items-start gap-4">
            <div className="size-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shrink-0">
              <Maximize2 size={20} />
            </div>
            <div>
              <h4 className="font-bold text-sm mb-1">How to use</h4>
              <p className="text-xs text-[#141414]/60 leading-relaxed">
                Drag the slider handle left and right to compare the two images. This helps you and your vet identify subtle changes in skin conditions, wound healing, or weight management.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Empty State Hint */}
      {(!beforeImage || !afterImage) && (
        <div className="text-center py-12 space-y-4">
          <div className="size-20 bg-[#141414]/5 rounded-full flex items-center justify-center mx-auto text-[#141414]/20">
            <ImageIcon size={40} />
          </div>
          <div className="max-w-xs mx-auto">
            <h3 className="font-bold">Ready to compare?</h3>
            <p className="text-sm text-[#141414]/40">Upload both a baseline and a current photo to unlock the visual comparison slider.</p>
          </div>
        </div>
      )}
    </div>
  );
}
