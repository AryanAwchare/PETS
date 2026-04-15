import React from 'react';
import { 
  CheckCircle2, 
  AlertCircle, 
  AlertTriangle, 
  HelpCircle,
  ArrowLeft,
  Home,
  Stethoscope,
  MapPin,
  Share2,
  BookOpen,
  Download
} from 'lucide-react';
import { generateIndividualReport } from '../lib/report-utils';
import { HealthAssessment, PetStatus, PetProfile } from '../types';

import { cn } from '../lib/utils';
import ReactMarkdown from 'react-markdown';

interface AssessmentResultProps {
  assessment: HealthAssessment;
  onClose: () => void;
  onViewEmergency: () => void;
  pet: PetProfile;
}

export default function AssessmentResult({ assessment, onClose, onViewEmergency, pet }: AssessmentResultProps) {

  const statusConfig: Record<PetStatus, { icon: any, color: string, bg: string, text: string }> = {
    Healthy: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10', text: 'text-emerald-600' },
    Monitor: { icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10', text: 'text-orange-600' },
    Urgent: { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-500/10', text: 'text-red-600' },
    Uncertain: { icon: HelpCircle, color: 'text-slate-500', bg: 'bg-slate-500/10', text: 'text-slate-600' },
  };

  const config = statusConfig[assessment.status];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in zoom-in-95 duration-500">
      <button 
        onClick={onClose}
        className="flex items-center gap-2 text-[#141414]/40 hover:text-[#141414] transition-colors font-bold text-xs uppercase tracking-widest"
      >
        <ArrowLeft size={16} />
        Back to Scanner
      </button>

      <div className="bg-white rounded-[2.5rem] overflow-hidden border border-[#141414]/5 shadow-2xl">
        {/* Header */}
        <div className={cn("p-8 md:p-12 flex flex-col md:flex-row items-center gap-8 border-b border-[#141414]/5", config.bg)}>
          <div className={cn("size-24 rounded-full flex items-center justify-center shadow-inner", config.bg.replace('/10', '/20'))}>
            <config.icon size={48} className={config.color} />
          </div>
          <div className="flex-1 text-center md:text-left space-y-2">
            <div className="flex flex-wrap justify-center md:justify-start gap-3">
              <span className={cn("px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border", config.color.replace('text-', 'border-'), config.text)}>
                Status: {assessment.status}
              </span>
              <span className="px-4 py-1 rounded-full bg-white/50 text-[#141414] text-[10px] font-black uppercase tracking-widest border border-[#141414]/10">
                Confidence: {Math.round(assessment.confidence * 100)}%
              </span>
            </div>
            <h2 className="text-4xl font-black tracking-tighter uppercase">{assessment.condition}</h2>
            <div className="text-sm font-medium opacity-70 max-w-xl prose prose-sm">
              <ReactMarkdown>{assessment.explanation}</ReactMarkdown>
            </div>
          </div>
          <div className="text-center">
            <div className="text-5xl font-black tracking-tighter">{assessment.risk_score}</div>
            <div className="text-[10px] font-black uppercase tracking-widest opacity-40">Risk Score</div>
          </div>
        </div>

        <div className="p-8 md:p-12 grid md:grid-cols-2 gap-12">
          {/* Left Column: Symptoms & Care */}
          <div className="space-y-8">
            <section className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#141414]/40">Detected Indicators</h3>
              <div className="flex flex-wrap gap-2">
                {assessment.detected_symptoms.map((symptom, i) => (
                  <span key={i} className="px-4 py-2 rounded-xl bg-[#141414]/5 text-sm font-bold border border-[#141414]/5">
                    {symptom}
                  </span>
                ))}
              </div>
            </section>

            {/* Possible Causes */}
            {assessment.causes && assessment.causes.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <BookOpen className="text-amber-500" size={20} />
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#141414]/40">Possible Causes</h3>
                </div>
                <div className="bg-amber-500/5 rounded-2xl p-6 border border-amber-500/10 space-y-3">
                  {assessment.causes.map((cause, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="size-6 shrink-0 rounded-full bg-amber-500/15 flex items-center justify-center text-[10px] font-black text-amber-700 mt-0.5">
                        {i + 1}
                      </span>
                      <p className="text-sm leading-relaxed font-medium text-amber-900/70">{cause}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <Home className="text-blue-500" size={20} />
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#141414]/40">Home Care Advice</h3>
              </div>
              <div className="bg-blue-500/5 rounded-2xl p-6 border border-blue-500/10">
                <div className="text-sm leading-relaxed font-medium text-blue-900/70 prose prose-sm prose-blue">
                  <ReactMarkdown>{assessment.home_care_advice || "No specific home care recommended at this time. Continue monitoring for changes."}</ReactMarkdown>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Recommendations */}
          <div className="space-y-8">
            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <Stethoscope className="text-emerald-500" size={20} />
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#141414]/40">Professional Recommendation</h3>
              </div>
              <div className="bg-[#141414] text-[#E4E3E0] rounded-2xl p-6 space-y-4">
                <p className="text-sm leading-relaxed font-bold italic">
                  "{assessment.recommendation}"
                </p>
                {assessment.status === 'Urgent' && (
                  <button 
                    onClick={onViewEmergency}
                    className="w-full py-3 rounded-xl bg-red-500 text-white font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-red-400 transition-colors"
                  >
                    <MapPin size={16} />
                    Find Emergency Vet
                  </button>
                )}
              </div>
            </section>

            <div className="pt-8 border-t border-[#141414]/5 flex items-center justify-between">
              <div className="flex gap-4">
                <button className="p-3 rounded-full bg-[#141414]/5 hover:bg-[#141414]/10 transition-colors">
                  <Share2 size={20} />
                </button>
                <button 
                  onClick={() => generateIndividualReport(pet, assessment)}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#141414] text-[#E4E3E0] font-black text-[10px] uppercase tracking-widest hover:bg-emerald-500 transition-colors"
                >
                  <Download size={14} />
                  Download Report
                </button>
              </div>

              <p className="text-[10px] font-bold text-[#141414]/30 uppercase tracking-widest">
                Scanned {new Date(assessment.timestamp).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-orange-500/10 border border-orange-500/20 rounded-3xl p-6 flex items-start gap-4">
        <AlertTriangle className="text-orange-500 shrink-0" size={24} />
        <div>
          <h4 className="font-bold text-orange-900 text-sm">Medical Disclaimer</h4>
          <p className="text-xs text-orange-900/60 leading-relaxed mt-1">
            Paws-Check is an AI-powered triage tool and NOT a replacement for professional veterinary diagnosis. If your pet is in distress, please contact an emergency clinic immediately regardless of the AI score.
          </p>
        </div>
      </div>
    </div>
  );
}
