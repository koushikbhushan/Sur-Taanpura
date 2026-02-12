import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Pitch, StringTuning, RagaSuggestion } from '../types';

const apiKey = process.env.API_KEY;

// Define response schema for structured output
const ragaSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    ragaName: {
      type: Type.STRING,
      description: "Name of the Raga identified",
    },
    suggestedPitch: {
      type: Type.STRING,
      description: "Suggested root pitch for a male singer (e.g. C, C#) or based on query context",
      enum: Object.values(Pitch)
    },
    suggestedTuning: {
      type: Type.STRING,
      description: "The tuning for the first string (Pa, Ma, Ni, or Sa)",
      enum: Object.values(StringTuning)
    },
    description: {
      type: Type.STRING,
      description: "A short explanation of why these settings were chosen (e.g. 'Raag Malkauns uses Shuddha Ma, so Ma tuning is preferred'). Max 2 sentences."
    }
  },
  required: ["ragaName", "suggestedPitch", "suggestedTuning", "description"]
};

export const getRagaSuggestions = async (query: string): Promise<RagaSuggestion | null> => {
  if (!apiKey) {
    console.error("API Key not found");
    return null;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `User query: "${query}". 
      You are an Indian Classical Music expert. Suggest the best Tanpura settings.
      If the user asks for a specific Raga, use its traditional tuning rules (e.g., Ragas without Pa use Ma).
      If no gender is specified, assume a standard Male pitch (C# or D).
      Return JSON only.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: ragaSchema
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      return data as RagaSuggestion;
    }
    return null;

  } catch (error) {
    console.error("Gemini API Error:", error);
    return null;
  }
};
