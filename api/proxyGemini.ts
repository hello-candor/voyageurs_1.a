
import { GoogleGenAI } from "@google/genai";

export default async function handler(req: any, res: any) {
  // Handle CORS preflight if necessary (though usually handled by the platform)
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.error("Server Error: Gemini API key is missing (API_KEY or GEMINI_API_KEY).");
      return res.status(500).json({ error: 'Server configuration error' });
    }

    const { model, contents, config } = req.body;

    // Security: Only allow approved models to prevent unauthorized usage
    const ALLOWED_MODELS = ['gemini-3-flash-preview'];
    if (!ALLOWED_MODELS.includes(model)) {
      return res.status(400).json({ error: 'Unauthorized model requested' });
    }

    // @google/genai-sdk: Initialize with the mandatory API_KEY.
    const ai = new GoogleGenAI({ apiKey });
    
    // Proxy the request to Gemini
    const response = await ai.models.generateContent({
      model,
      contents,
      config
    });

    // Security & Compatibility: Explicitly include .text as getters are lost in JSON serialization
    return res.status(200).json({
      ...response,
      text: response.text
    });

  } catch (error: any) {
    console.error("Gemini Proxy Error:", error);
    // Security: Do not leak error details to the client
    return res.status(500).json({ 
      error: 'Internal Server Error'
    });
  }
}
