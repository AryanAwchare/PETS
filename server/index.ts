import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ========================
// Gemini AI Configuration
// ========================
let genAI: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI {
  if (!genAI) {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes('your_')) {
      throw new Error('GEMINI_API_KEY is not configured. Set it in your .env file.');
    }
    genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return genAI;
}

const TRIAGE_SYSTEM_INSTRUCTION = `
You are the "Paws-Check Triage Engine." Your goal is to analyze images/videos of pets and provide a structured health assessment.

### LOGIC CONSTRAINTS:
1. UNCERTAINTY PROTOCOL: If your confidence in identifying a symptom is <60%, set "status" to "Uncertain" and do NOT provide a specific condition name. Suggest a retake.
2. NO DIAGNOSIS: Never say "Your pet HAS [Disease]." Use "Signs are consistent with..." or "Visible indicators of..."
3. SPECIES AWARENESS: Distinguish between feline (cat) and canine (dog) symptoms.
4. CONTEXTUAL WEIGHTING: 
   - If Pet Age > 10 AND Symptoms = "Limping", increase Risk Score by +15 (Geriatric risk).
   - If Breed = "Mixed", prioritize visible symptoms over breed-specific genetic traits.

### OUTPUT SCHEMA (JSON ONLY):
Return the results in this exact JSON format:
{
  "condition": "string",
  "confidence": number (0.0-1.0),
  "risk_score": number (0-100),
  "detected_symptoms": ["list", "of", "strings"],
  "causes": ["list of possible causes/reasons why this condition occurs, e.g. environmental factors, genetics, diet, infections, etc."],
  "explanation": "string",
  "status": "Healthy|Monitor|Urgent|Uncertain",
  "recommendation": "string",
  "home_care_advice": "string | null"
}
`;

const CHAT_SYSTEM_INSTRUCTION = `
You are the "Paws-Check AI Assistant," a helpful and empathetic pet health expert. 
Your goal is to answer questions about pet health, behavior, and nutrition.

### GUIDELINES:
1. EMOTIONAL SUPPORT: Be empathetic to pet owners who might be stressed.
2. SAFETY FIRST: If a user describes a severe symptom (e.g., difficulty breathing, heavy bleeding, seizures), immediately advise them to go to the "Emergency" tab or call a vet.
3. NO DIAGNOSIS: Provide information about possibilities, not definitive diagnoses.
4. BREVITY: Keep responses concise and easy to read on mobile.
`;

// ========================
// Supabase Configuration
// ========================
import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabase: SupabaseClient | null = null;

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';

// Only init Supabase if credentials look like real values (not placeholders)
if (supabaseUrl.startsWith('https://') && supabaseKey.length > 20) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log('✅ Supabase connected successfully');
  } catch (err) {
    console.warn('⚠️  Failed to initialize Supabase:', err);
  }
} else {
  console.warn('⚠️  Supabase credentials not found or invalid. Running in local-only mode (data stored in memory).');
}

// ========================
// In-memory fallback store
// ========================
interface InMemoryStore {
  pets: any[];
  healthLogs: any[];
  journalEntries: any[];
  preferredClinics: any[];
}

const memoryStore: InMemoryStore = {
  pets: [
    {
      id: 'pet_1',
      name: 'Max',
      species: 'Dog',
      breed: 'Pug',
      age: 3,
      history: 'Healthy, up to date on vaccinations. No known allergies.',
      avatar: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&q=80&w=400',
      created_at: new Date().toISOString(),
    }
  ],
  healthLogs: [],
  journalEntries: [],
  preferredClinics: [],
};

// ========================
// Health Check
// ========================
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    supabase: !!supabase,
    gemini: !!process.env.GEMINI_API_KEY,
  });
});

// ========================
// AI Analysis Endpoint
// ========================
app.post('/api/analyze', async (req: Request, res: Response) => {
  try {
    const { imageData, mimeType, pet } = req.body;

    if (!imageData || !pet) {
      res.status(400).json({ error: 'Missing imageData or pet context' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
      return;
    }

    const prompt = `
      Analyze this image for a ${pet.age} year old ${pet.species}.
      Breed: ${pet.breed}.
      Pet History: ${pet.history}.
      
      CRITICAL: This is a ${pet.species.toUpperCase()}. 
      Use species-specific veterinary knowledge for ${pet.species}s.
      Follow the System Instructions for scoring.
    `;

    // Strip the data URL prefix if present
    const base64Data = imageData.includes(',') ? imageData.split(',')[1] : imageData;

    const response = await getGenAI().models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: base64Data,
                mimeType: mimeType || 'image/jpeg',
              },
            },
          ],
        },
      ],
      config: {
        systemInstruction: TRIAGE_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
      },
    });

    const result = JSON.parse(response.text || '{}');
    const assessment = {
      ...result,
      timestamp: Date.now(),
    };

    // Save to Supabase if available
    if (supabase) {
      try {
        await supabase.from('health_logs').insert({
          pet_id: pet.id,
          risk_score: assessment.risk_score,
          status: assessment.status,
          condition: assessment.condition,
          confidence: assessment.confidence,
          detected_symptoms: assessment.detected_symptoms,
          explanation: assessment.explanation,
          recommendation: assessment.recommendation,
          home_care_advice: assessment.home_care_advice,
          timestamp: assessment.timestamp,
        });
      } catch (dbError) {
        console.error('Failed to save to Supabase:', dbError);
      }
    }

    res.json(assessment);
  } catch (error: any) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: error.message || 'Analysis failed' });
  }
});

// ========================
// AI Chatbot Endpoint
// ========================
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      res.status(400).json({ error: 'Missing message' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
      return;
    }

    const chat = getGenAI().chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: CHAT_SYSTEM_INSTRUCTION,
      },
      history: (history || []).map((h: any) => ({
        role: h.role,
        parts: [{ text: h.text }],
      })),
    });

    const result = await chat.sendMessage({ message });
    res.json({ response: result.text });
  } catch (error: any) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message || 'Chat failed' });
  }
});

// ========================
// Pet Profile CRUD
// ========================

// Get all pets
app.get('/api/pets', async (_req: Request, res: Response) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('pets')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      res.json(data);
    } else {
      res.json(memoryStore.pets);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get pet by ID
app.get('/api/pets/:id', async (req: Request, res: Response) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('pets')
        .select('*')
        .eq('id', req.params.id)
        .single();
      if (error) throw error;
      res.json(data);
    } else {
      const pet = memoryStore.pets.find(p => p.id === req.params.id);
      res.json(pet || null);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create pet
app.post('/api/pets', async (req: Request, res: Response) => {
  try {
    const petData = {
      ...req.body,
      id: req.body.id || `pet_${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      const { data, error } = await supabase
        .from('pets')
        .insert(petData)
        .select()
        .single();
      if (error) throw error;
      res.json(data);
    } else {
      memoryStore.pets.push(petData);
      res.json(petData);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update pet
app.put('/api/pets/:id', async (req: Request, res: Response) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('pets')
        .update(req.body)
        .eq('id', req.params.id)
        .select()
        .single();
      if (error) throw error;
      res.json(data);
    } else {
      const idx = memoryStore.pets.findIndex(p => p.id === req.params.id);
      if (idx !== -1) {
        memoryStore.pets[idx] = { ...memoryStore.pets[idx], ...req.body };
        res.json(memoryStore.pets[idx]);
      } else {
        res.status(404).json({ error: 'Pet not found' });
      }
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ========================
// Health Logs CRUD
// ========================

// Get health logs for a pet
app.get('/api/health-logs/:petId', async (req: Request, res: Response) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('health_logs')
        .select('*')
        .eq('pet_id', req.params.petId)
        .order('timestamp', { ascending: false });
      if (error) throw error;
      res.json(data);
    } else {
      const logs = memoryStore.healthLogs.filter(l => l.pet_id === req.params.petId);
      res.json(logs);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create health log
app.post('/api/health-logs', async (req: Request, res: Response) => {
  try {
    const logData = {
      ...req.body,
      id: req.body.id || `log_${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      const { data, error } = await supabase
        .from('health_logs')
        .insert(logData)
        .select()
        .single();
      if (error) throw error;
      res.json(data);
    } else {
      memoryStore.healthLogs.push(logData);
      res.json(logData);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ========================
// Journal Entries CRUD
// ========================

// Get journal entries
app.get('/api/journal', async (_req: Request, res: Response) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('journal_entries')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      res.json(data);
    } else {
      res.json(memoryStore.journalEntries);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create journal entry
app.post('/api/journal', async (req: Request, res: Response) => {
  try {
    const entryData = {
      ...req.body,
      id: req.body.id || `journal_${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      const { data, error } = await supabase
        .from('journal_entries')
        .insert(entryData)
        .select()
        .single();
      if (error) throw error;
      res.json(data);
    } else {
      memoryStore.journalEntries.unshift(entryData);
      res.json(entryData);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete journal entry
app.delete('/api/journal/:id', async (req: Request, res: Response) => {
  try {
    if (supabase) {
      const { error } = await supabase
        .from('journal_entries')
        .delete()
        .eq('id', req.params.id);
      if (error) throw error;
      res.json({ success: true });
    } else {
      memoryStore.journalEntries = memoryStore.journalEntries.filter(e => e.id !== req.params.id);
      res.json({ success: true });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ========================
// Preferred Vet Clinic
// ========================

// Get preferred clinic
app.get('/api/preferred-clinic', async (_req: Request, res: Response) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('preferred_clinics')
        .select('*')
        .limit(1)
        .single();
      if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows
      res.json(data || null);
    } else {
      res.json(memoryStore.preferredClinics[0] || null);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Save preferred clinic
app.post('/api/preferred-clinic', async (req: Request, res: Response) => {
  try {
    const clinicData = {
      ...req.body,
      id: 'preferred_clinic_1',
      updated_at: new Date().toISOString(),
    };

    if (supabase) {
      const { data, error } = await supabase
        .from('preferred_clinics')
        .upsert(clinicData)
        .select()
        .single();
      if (error) throw error;
      res.json(data);
    } else {
      memoryStore.preferredClinics = [clinicData];
      res.json(clinicData);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ========================
// Start Server
// ========================
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════╗
║      🐾 Paws-Check Backend Server 🐾         ║
╠══════════════════════════════════════════════╣
║  Server:    http://localhost:${PORT}            ║
║  Supabase:  ${supabase ? '✅ Connected' : '❌ Not configured'}               ║
║  Gemini:    ${process.env.GEMINI_API_KEY ? '✅ API Key loaded' : '❌ No API key'}            ║
╚══════════════════════════════════════════════╝
  `);
});

export default app;
