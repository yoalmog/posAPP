
import { GoogleGenAI } from "@google/genai";

export async function getSalesInsights(salesData: any) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `
      As an expert retail analyst, analyze the following POS sales data and provide 3 actionable insights for the business owner. 
      Format the response as a clear bulleted list. 
      Data: ${JSON.stringify(salesData)}
    `;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    return response.text || "Unable to generate insights at this time.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "AI Insights currently unavailable. Please check your connection.";
  }
}
