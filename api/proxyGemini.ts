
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

    // @google/genai-sdk: Initialize with the mandatory API_KEY.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Proxy the request to Gemini
    const response = await ai.models.generateContent({
      model,
      contents,
      config
    });

    // Return the response object, explicitly including the 'text' property
    // as it's often a getter that gets lost during JSON serialization.
    return res.status(200).json({
      ...response,
      text: response.text
    });

  } catch (error: any) {
    // Log detailed error for server-side debugging
    console.error("Gemini Proxy Error:", error);

    // Return a generic error message to the client to avoid information leakage
    return res.status(500).json({ 
      error: 'I apologize, I am currently navigating offline. Please try again later.'
    });
  }
}
