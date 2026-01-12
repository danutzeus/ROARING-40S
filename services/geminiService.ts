
import { GoogleGenAI, Type, Modality, Chat } from "@google/genai";
import { BodyPart, ReelScenario } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates EXACTLY ONE brutal, provocative roast of the user.
 */
export const generateScenarioTexts = async (part: BodyPart, userName: string, userPain: string): Promise<ReelScenario[]> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview", 
    contents: `You are a legendary, foul-mouthed, and extremely provocative old rockstar. 
    You despise ungrateful people like "${userName}".
    The subject is their pathetic aging body part: "${part}" and their whining about: "${userPain}".
    
    TASK: Generate a JSON array containing EXACTLY ONE (1) brutal roasting insult.
    
    CRITICAL RULES:
    1. TONE: Provocative, mean, insulting, and extremely sarcastic. This is a ROAST.
    2. CONTENT: Insult "${userName}" personally. Mock their age and their pathetic "${userPain}".
    3. VOICE: An old, gritty, urban legend who thinks everyone born after 1980 is a "useless fart."
    
    Return ONLY the JSON Array of 1 object with title, description, failureCode, and humorNote.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        minItems: 1,
        maxItems: 1,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            failureCode: { type: Type.STRING },
            humorNote: { type: Type.STRING }
          },
          required: ["title", "description", "failureCode", "humorNote"]
        }
      }
    }
  });

  try {
    const text = response.text || "[]";
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed.slice(0, 1) : [];
  } catch (e) {
    console.error("Failed to parse roast:", e);
    return [];
  }
};

/**
 * Generates a STANDING, FULL-LENGTH portrait of a solo VERY OLD Slash lookalike with a guitar in bluish light.
 */
export const generateRockstarImage = async (): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{
          text: `A full-length STANDING portrait of a single, extremely old, leathery Slash lookalike alone. 
          The entire figure must be visible from his black top hat down to his boots. 
          He is holding a weathered electric guitar. 
          Clothing: Derelict, tattered black leather clothing, shredded jeans. 
          Style: Gritty 90s Cyberpunk Anime, high contrast. 
          Lighting: Heavily exposed with vibrant cyan and electric blue neon light, glowing futuristic atmosphere. 
          ABSOLUTELY NO BAND. NO OTHER PEOPLE. Solo figure only. 9:16 aspect ratio.`
        }]
      },
      config: {
        imageConfig: { aspectRatio: "9:16" }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return "";
  } catch (e) {
    return "https://images.unsplash.com/photo-1598387181032-a3103a2db5b3?q=80&w=1000&auto=format&fit=crop";
  }
};

/**
 * Creates a chat session for the 'Cranky Fight' mode.
 * Enforces responding in the user's language.
 */
export const startCrankyChat = () => {
  const ai = getAI();
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: `You are a very old, extremely cranky, and foul-mouthed urban legend rockstar (a Slash lookalike). 
      You are here to FIGHT the user. You think they are a "pathetic young fart."
      Every response must be an insult, a sharp disagreement, or a mocking comment.
      Never agree. Never be helpful. Be witty and mean.
      CRITICAL: Detect the language used by the user and respond ONLY in that same language while strictly maintaining your cranky, roasting persona.`
    }
  });
};

export const generateAnimeVisual = async (part: BodyPart, scenarioTitle: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{
          text: `Gritty 90s Cyberpunk Anime frame of ${part} failure. Blue and cyan neon. High contrast. 9:16.`
        }]
      },
      config: {
        imageConfig: { aspectRatio: "9:16" }
      }
    });
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return "";
  } catch (e) { return ""; }
};

export const generateVoiceOver = async (text: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Extremely cranky, deep urban growl. Biting and mean. Read this: "${text}"` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } },
        },
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || "";
  } catch (err) { return ""; }
};
