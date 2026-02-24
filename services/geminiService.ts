import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || ''; // Fail gracefully if not present

let aiClient: GoogleGenAI | null = null;

if (apiKey) {
  aiClient = new GoogleGenAI({ apiKey });
}

export const generateNexusResponse = async (
  prompt: string, 
  history: {role: string, parts: {text: string}[]}[]
): Promise<string> => {
  if (!aiClient) {
    return "Nexus AI is currently offline. Please check system configuration (API Key missing).";
  }

  try {
    const model = aiClient.models;
    // Using gemini-2.5-flash for speed and efficiency in a chat context
    const chat = await model.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        ...history,
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction: "You are Nexus AI, a professional Forex Trading assistant for the Nexus Trading Institute. You provide concise, professional market analysis, trading psychology tips, and educational explanations. You are helpful, polite, and formal. Do not give financial advice as 'certainty', always use trading terms like 'probability', 'potential setup'.",
      }
    });

    return chat.text || "I couldn't generate a response at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "An error occurred while connecting to Nexus AI.";
  }
};