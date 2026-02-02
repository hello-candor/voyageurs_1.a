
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

    // Validation
    if (!model || !contents) {
      return res.status(400).json({ error: 'Missing model or contents in request body' });
    }

    // @google/genai-sdk: Initialize with the mandatory API_KEY.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Proxy the request to Gemini
    const response = await ai.models.generateContent({
      model,
      contents,
      config
    });

    // @google/genai-sdk: Correctly access the text output from the response.
    // Explicitly extract text because it's a getter that won't survive JSON serialization.
    return res.status(200).json({
      ...response,
      text: response.text
    });

  } catch (error: any) {
    // Log detailed error to server console for debugging
    console.error("Gemini Proxy Error:", error);

    // Secure error response: do not leak error message or details to client
    return res.status(500).json({ 
      error: 'I apologize, I am currently navigating offline. Please try again later.'
    });
  }
}
