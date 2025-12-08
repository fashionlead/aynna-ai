
import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Tests the connection to the Gemini API.
 */
export const testApiConnection = async (): Promise<{ success: boolean; message: string }> => {
  if (!process.env.API_KEY) {
    return { success: false, message: "API Key is missing. Check your environment variables." };
  }
  try {
    // Simple text prompt to check connectivity
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Hello',
    });
    const text = response.candidates?.[0]?.content?.parts?.[0]?.text;
    if (text) {
      return { success: true, message: "Connected successfully!" };
    }
    return { success: false, message: "Connected, but received empty response." };
  } catch (error: any) {
    console.error("Connection Test Error:", error);
    return { success: false, message: error.message || "Connection failed." };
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
        // Relax safety settings slightly for fashion/medical contexts if needed, 
        // ensuring standard wardrobe items aren't flagged.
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
       // Throw the text as error to inform user
       throw new Error(textPart.text);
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
    throw error;
  }
};
