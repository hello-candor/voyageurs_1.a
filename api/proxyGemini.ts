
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
    const result = await ai.models.generateContent({
      model,
      contents,
      config
    });

    // @google/genai-sdk: The text() method and other getters are lost during JSON serialization.
    // We explicitly extract the text and include it in the response.
    const responseData = JSON.parse(JSON.stringify(result));
    try {
      responseData.text = result.text();
    } catch (e) {
      // Fallback if text() is not a function or fails
      responseData.text = (result as any).text || "";
    }

    return res.status(200).json(responseData);

  } catch (error: any) {
    // SECURITY: Log the detailed error on the server, but return a generic message to the client.
    console.error("Gemini Proxy Error:", error);
    return res.status(500).json({ 
      error: 'Internal Server Error'
    });
  }
}
