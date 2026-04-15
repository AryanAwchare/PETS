export type PetStatus = 'Healthy' | 'Monitor' | 'Urgent' | 'Uncertain';

export interface HealthAssessment {
  condition: string;
  confidence: number;
  risk_score: number;
  detected_symptoms: string[];
  causes: string[];
  explanation: string;
  status: PetStatus;
  recommendation: string;
  home_care_advice: string | null;
  timestamp: number;
  imageUrl?: string;
}

export interface PetProfile {
  id: string;
  name: string;
  species: 'Dog' | 'Cat';
  breed: string;
  age: number;
  history: string;
  avatar?: string;
}

export interface HealthLog {
  id: string;
  petId: string;
  date: string;
  risk_score: number;
  status: PetStatus;
  assessment: HealthAssessment;
}
