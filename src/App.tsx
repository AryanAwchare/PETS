import React, { useState, useEffect, useCallback } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Scanner from './components/Scanner';
import AssessmentResult from './components/AssessmentResult';
import HistoryView from './components/History';
import Emergency from './components/Emergency';
import Journal from './components/Journal';
import Profile from './components/Profile';
import Chatbot from './components/Chatbot';
import Comparison from './components/Comparison';
import ReportsView from './components/ReportsView';
import { PetProfile, HealthLog, HealthAssessment } from './types';

import * as api from './services/api';

// Fallback data when backend is unreachable
const FALLBACK_PET: PetProfile = {
  id: 'pet_1',
  name: 'Max',
  species: 'Dog',
  breed: 'Pug',
  age: 3,
  history: 'Healthy, up to date on vaccinations. No known allergies.',
  avatar: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&q=80&w=400'
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [pet, setPet] = useState<PetProfile>(FALLBACK_PET);
  const [logs, setLogs] = useState<HealthLog[]>([]);
  const [currentAssessment, setCurrentAssessment] = useState<HealthAssessment | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ─── Load pet profile + health logs from backend on mount ─────────
  const loadData = useCallback(async () => {
    try {
      // Try to load pet from backend
      const pets = await api.getPets();
      if (pets && pets.length > 0) {
        const p = pets[0];
        setPet({
          id: p.id,
          name: p.name,
          species: p.species,
          breed: p.breed,
          age: p.age,
          history: p.history || '',
          avatar: p.avatar,
        });

        // Load health logs for this pet
        const serverLogs = await api.getHealthLogs(p.id);
        if (serverLogs && serverLogs.length > 0) {
          const mapped: HealthLog[] = serverLogs.map((l: any) => ({
            id: l.id,
            petId: l.pet_id,
            date: l.created_at,
            risk_score: l.risk_score,
            status: l.status,
            assessment: {
              condition: l.condition || '',
              confidence: l.confidence || 0,
              risk_score: l.risk_score,
              detected_symptoms: l.detected_symptoms || [],
              causes: l.causes || [],
              explanation: l.explanation || '',
              status: l.status,
              recommendation: l.recommendation || '',
              home_care_advice: l.home_care_advice || null,
              timestamp: l.timestamp || new Date(l.created_at).getTime(),
            },
          }));
          setLogs(mapped);
        }
      }
    } catch (err) {
      console.warn('Backend not available, using local data:', err);
      // Fall back to localStorage
      const savedLogs = localStorage.getItem('paws_check_logs');
      if (savedLogs) {
        try {
          setLogs(JSON.parse(savedLogs));
        } catch { /* ignore parse errors */ }
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ─── Handle new analysis ──────────────────────────────────────────
  const handleAnalysisComplete = (assessment: HealthAssessment) => {
    const newLog: HealthLog = {
      id: `log_${Date.now()}`,
      petId: pet.id,
      date: new Date().toISOString(),
      risk_score: assessment.risk_score,
      status: assessment.status,
      assessment
    };

    const updatedLogs = [newLog, ...logs];
    setLogs(updatedLogs);
    localStorage.setItem('paws_check_logs', JSON.stringify(updatedLogs));
    setCurrentAssessment(assessment);
  };

  // ─── Save pet profile ─────────────────────────────────────────────
  const handleSavePet = async (updatedPet: PetProfile) => {
    setPet(updatedPet);
    try {
      await api.updatePet(updatedPet.id, updatedPet);
    } catch {
      console.warn('Could not persist pet to backend');
    }
  };

  // ─── Render ───────────────────────────────────────────────────────
  const renderContent = () => {
    if (currentAssessment) {
      return (
        <AssessmentResult 
          assessment={currentAssessment} 
          onClose={() => setCurrentAssessment(null)}
          onViewEmergency={() => {
            setCurrentAssessment(null);
            setActiveTab('emergency');
          }}
          pet={pet}
        />
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            pet={pet} 
            logs={logs} 
            onStartScan={() => setActiveTab('scan')} 
            onGoToJournal={() => setActiveTab('journal')}
            onGoToCompare={() => setActiveTab('compare')}
          />
        );
      case 'scan':
        return (
          <Scanner 
            pet={pet} 
            onAnalysisComplete={handleAnalysisComplete} 
          />
        );
      case 'compare':
        return <Comparison onBack={() => setActiveTab('dashboard')} />;
      case 'journal':
        return <Journal petId={pet.id} />;
      case 'history':
        return (
          <HistoryView 
            logs={logs} 
            onViewLog={(log) => setCurrentAssessment(log.assessment)} 
          />
        );
      case 'reports':
        return <ReportsView pet={pet} logs={logs} />;
      case 'emergency':

        return <Emergency />;
      case 'profile':
        return (
          <Profile 
            pet={pet} 
            onSave={handleSavePet} 
            onBack={() => setActiveTab('dashboard')} 
          />
        );
      default:
        return (
          <Dashboard 
            pet={pet} 
            logs={logs} 
            onStartScan={() => setActiveTab('scan')} 
            onGoToJournal={() => setActiveTab('journal')}
            onGoToCompare={() => setActiveTab('compare')}
          />
        );
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--color-surface)' }}>
        <div className="text-center space-y-4 animate-pulse">
          <div className="size-16 bg-[#141414] text-[#E4E3E0] rounded-2xl flex items-center justify-center mx-auto text-2xl">
            🐾
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#141414]/40">Loading Paws-Check</p>
        </div>
      </div>
    );
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
      <Chatbot />
    </Layout>
  );
}
