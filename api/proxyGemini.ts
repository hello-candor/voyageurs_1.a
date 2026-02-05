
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

    // SENTINEL: Model validation to prevent unauthorized usage of more expensive models.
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
    }) as any;

    // SENTINEL: Explicitly include 'text' as the SDK's native .text() getter is lost during JSON serialization.
    const response = result.response;
    return res.status(200).json({
      ...response,
      text: response.text()
    });

  } catch (error: any) {
    // SENTINEL: Log detailed errors server-side but return generic messages to the client to prevent info leakage.
    console.error("Gemini Proxy Error:", error);
    return res.status(500).json({ 
      error: 'I apologize, I am currently navigating offline. Please try again later.'
    });
  }
}
