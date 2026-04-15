import { GoogleGenAI } from "@google/genai";
import { HealthAssessment, PetProfile } from "../types";

const SYSTEM_INSTRUCTION = `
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

export async function chatWithPetExpert(message: string, history: { role: 'user' | 'model', text: string }[]) {
  const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const chat = genAI.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: CHAT_SYSTEM_INSTRUCTION,
    },
    history: history.map(h => ({
      role: h.role,
      parts: [{ text: h.text }]
    }))
  });

  try {
    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Gemini chat failed:", error);
    throw error;
  }
}

export async function analyzePetHealth(
  imageData: string, // base64
  mimeType: string,
  petContext: PetProfile
): Promise<HealthAssessment> {
  const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const model = "gemini-2.5-flash-image";

  const prompt = `
    Analyze this image for a ${petContext.age} year old ${petContext.species}.
    Breed: ${petContext.breed}.
    Pet History: ${petContext.history}.
    
    CRITICAL: This is a ${petContext.species.toUpperCase()}. 
    Use species-specific veterinary knowledge for ${petContext.species}s.
    Follow the System Instructions for scoring.
  `;

  try {
    const response = await genAI.models.generateContent({
      model,
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: imageData.split(',')[1] || imageData,
                mimeType,
              },
            },
          ],
        },
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
      },
    });

    const result = JSON.parse(response.text || "{}");
    return {
      ...result,
      timestamp: Date.now(),
      imageUrl: imageData
    };
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    throw error;
  }
}
