/**
 * API Service — connects the React frontend to the Express backend.
 * All Gemini AI calls and Supabase persistence are routed through the server.
 */

const API_BASE = '';

// ─── Helpers ────────────────────────────────────────────────────────────────────

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }

  return res.json();
}

// ─── Health Check ───────────────────────────────────────────────────────────────

export async function healthCheck() {
  return request<{ status: string; supabase: boolean; gemini: boolean }>('/api/health');
}

// ─── AI Analysis ────────────────────────────────────────────────────────────────

import type { HealthAssessment, PetProfile } from '../types';

export async function analyzePetHealth(
  imageData: string,
  mimeType: string,
  pet: PetProfile
): Promise<HealthAssessment> {
  const result = await request<any>('/api/analyze', {
    method: 'POST',
    body: JSON.stringify({ imageData, mimeType, pet }),
  });

  return {
    ...result,
    imageUrl: imageData,
  };
}

// ─── AI Chatbot ─────────────────────────────────────────────────────────────────

export async function chatWithPetExpert(
  message: string,
  history: { role: 'user' | 'model'; text: string }[]
): Promise<string> {
  const data = await request<{ response: string }>('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ message, history }),
  });
  return data.response;
}

// ─── Pets ───────────────────────────────────────────────────────────────────────

export async function getPets() {
  return request<any[]>('/api/pets');
}

export async function getPetById(id: string) {
  return request<any>(`/api/pets/${id}`);
}

export async function createPet(pet: Partial<PetProfile>) {
  return request<any>('/api/pets', {
    method: 'POST',
    body: JSON.stringify(pet),
  });
}

export async function updatePet(id: string, updates: Partial<PetProfile>) {
  return request<any>(`/api/pets/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

// ─── Health Logs ────────────────────────────────────────────────────────────────

export async function getHealthLogs(petId: string) {
  return request<any[]>(`/api/health-logs/${petId}`);
}

export async function createHealthLog(log: any) {
  return request<any>('/api/health-logs', {
    method: 'POST',
    body: JSON.stringify(log),
  });
}

// ─── Journal ────────────────────────────────────────────────────────────────────

export async function getJournalEntries() {
  return request<any[]>('/api/journal');
}

export async function createJournalEntry(entry: any) {
  return request<any>('/api/journal', {
    method: 'POST',
    body: JSON.stringify(entry),
  });
}

export async function deleteJournalEntry(id: string) {
  return request<{ success: boolean }>(`/api/journal/${id}`, {
    method: 'DELETE',
  });
}

// ─── Preferred Clinic ───────────────────────────────────────────────────────────

export async function getPreferredClinic() {
  return request<any | null>('/api/preferred-clinic');
}

export async function savePreferredClinic(clinic: { name: string; phone: string; address: string }) {
  return request<any>('/api/preferred-clinic', {
    method: 'POST',
    body: JSON.stringify(clinic),
  });
}
