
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
    // @google/genai-sdk: The API key must be obtained exclusively from process.env.API_KEY.
    if (!process.env.API_KEY) {
      console.error("Server Error: process.env.API_KEY is missing.");
      return res.status(500).json({ error: 'Server configuration error' });
    }

    const { model, contents, config } = req.body;

    // Security: Validate model to prevent unauthorized usage of other models
    if (model !== 'gemini-3-flash-preview') {
      return res.status(400).json({ error: 'Invalid model requested' });
    }

    // @google/genai-sdk: Initialize with the mandatory API_KEY.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Proxy the request to Gemini
    const result = await ai.models.generateContent({
      model,
      contents,
      config
    });

    // Security: Explicitly include text property as getters are lost in JSON serialization
    // Return a structured object that the client expects
    return res.status(200).json({
      ...result,
      text: result.text
    });

  } catch (error: any) {
    // Security: Log details on server but return generic message to client to prevent leakage
    console.error("Gemini Proxy Error:", error);
    return res.status(500).json({ 
      error: 'Internal Server Error'
    });
  }
}
