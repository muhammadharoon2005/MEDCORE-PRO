import { GoogleGenAI } from "@google/genai";

export const getMedicalInsights = async (symptoms: string) => {
  try {
    // Create a new GoogleGenAI instance right before making an API call to ensure it uses the latest API key
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `As a medical assistant AI, provide a brief, professional summary of potential considerations (not a diagnosis) for the following symptoms: ${symptoms}. Keep it under 100 words and include a disclaimer to consult a human doctor.`,
    });
    return response.text || "No insights generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "AI analysis is currently unavailable. Please check your system configuration.";
  }
};

export const summarizePatientRecord = async (record: string) => {
  try {
    // Create a new GoogleGenAI instance right before making an API call to ensure it uses the latest API key
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Summarize the following medical record into 3 bullet points for a quick doctor review: ${record}`,
    });
    return response.text || "Could not summarize.";
  } catch (error) {
    console.error("Gemini Summarization Error:", error);
    return "Error generating record summary.";
  }
};
