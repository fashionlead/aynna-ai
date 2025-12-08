
import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";

/**
 * Tests the connection to the Gemini Text API.
 */
export const testApiConnection = async (): Promise<{ success: boolean; message: string }> => {
  if (!process.env.API_KEY) {
    return { success: false, message: "API Key is missing. Check your environment variables." };
  }
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    // Simple text prompt to check connectivity
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Hello',
    });
    const text = response.candidates?.[0]?.content?.parts?.[0]?.text;
    if (text) {
      return { success: true, message: "Text Model Connected: " + text.substring(0, 20) + "..." };
    }
    return { success: false, message: "Connected, but received empty response." };
  } catch (error: any) {
    console.error("Connection Test Error:", error);
    return { success: false, message: `Text Model Failed: ${error.message || "Unknown error"}` };
  }
};

/**
 * Tests the connection to the Gemini Image API specifically.
 */
export const testImageModelConnection = async (): Promise<{ success: boolean; message: string }> => {
    if (!process.env.API_KEY) {
      return { success: false, message: "API Key is missing." };
    }
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      // Generate a tiny image to test permissions
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [{ text: "Draw a small red dot" }]
        },
      });
      
      // Check for image output
      const part = response.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData);
      if (part) {
        return { success: true, message: "Image Model Connected & Generating!" };
      }
      
      const textPart = response.candidates?.[0]?.content?.parts?.find((p: any) => p.text);
      if (textPart) {
          return { success: false, message: `Image Model responded with text only: "${textPart.text}"` };
      }

      return { success: false, message: "Image Model returned no data." };

    } catch (error: any) {
      console.error("Image Model Test Error:", error);
      return { success: false, message: `Image Model Failed: ${error.message || "Unknown error"}` };
    }
  };

/**
 * Edits an image based on a text prompt using Gemini 2.5 Flash Image.
 * Supports multiple reference images (e.g., outfit items) for virtual try-on scenarios.
 */
export const editImageWithGemini = async (
  base64Image: string,
  mimeType: string,
  prompt: string,
  referenceImages: string[] = []
): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Strip header if present
    const cleanBase64 = base64Image.split(',')[1] || base64Image;

    const parts: any[] = [
      {
        inlineData: {
          data: cleanBase64,
          mimeType: mimeType,
        },
      }
    ];

    // Add reference images if provided
    for (const refImg of referenceImages) {
        if (!refImg) continue;
        const refMimeType = refImg.substring(refImg.indexOf(':') + 1, refImg.indexOf(';')) || 'image/png';
        const cleanRef = refImg.split(',')[1] || refImg;
        
        parts.push({
            inlineData: {
                data: cleanRef,
                mimeType: refMimeType
            }
        });
    }

    // Add prompt text
    parts.push({
      text: prompt,
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts,
      },
      config: {
        // Relax safety settings slightly for fashion contexts
        safetySettings: [
          { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
          { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
          { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
          { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
        ]
      }
    });

    // Check for refusal/finish reason
    const candidate = response.candidates?.[0];
    
    // 1. Check for text refusal (common if model refuses to edit people)
    const textPart = candidate?.content?.parts?.find((p: any) => p.text);
    if (textPart && !candidate?.content?.parts?.some((p: any) => p.inlineData)) {
       console.warn("Model returned text instead of image:", textPart.text);
       throw new Error(`AI Refusal: ${textPart.text}`);
    }

    // 2. Check for image output
    if (candidate?.content?.parts) {
      for (const part of candidate.content.parts) {
        if (part.inlineData) {
          const base64Response = part.inlineData.data;
          return `data:image/png;base64,${base64Response}`;
        }
      }
    }

    throw new Error("No image data found in the response. The model may have blocked the request.");

  } catch (error: any) {
    console.error("Error generating image:", error);
    // Return clean error messages
    if (error.message.includes("400")) throw new Error("Bad Request: Image might be too large or prompt invalid.");
    if (error.message.includes("403")) throw new Error("Access Denied: Check your API Key permissions.");
    if (error.message.includes("429")) throw new Error("Rate Limit: Too many requests. Please wait.");
    if (error.message.includes("500")) throw new Error("Google Server Error: Please try again later.");
    throw error;
  }
};
