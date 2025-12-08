import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Edits an image based on a text prompt using Gemini 2.5 Flash Image.
 * Supports multiple reference images (e.g., outfit items) for virtual try-on scenarios.
 * 
 * @param base64Image The source image in base64 format (User photo).
 * @param mimeType The mime type of the source image.
 * @param prompt The text prompt describing the desired edit.
 * @param referenceImages (Optional) Array of reference images in base64 format.
 * @returns The generated image as a base64 string.
 */
export const editImageWithGemini = async (
  base64Image: string,
  mimeType: string,
  prompt: string,
  referenceImages: string[] = []
): Promise<string> => {
  try {
    // Strip header if present (e.g., "data:image/png;base64,")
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
        const refMimeType = refImg.substring(refImg.indexOf(':') + 1, refImg.indexOf(';'));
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
    });

    // Iterate through parts to find the image output using safe navigation
    const candidate = response.candidates?.[0];
    if (candidate?.content?.parts) {
      for (const part of candidate.content.parts) {
        if (part.inlineData) {
          const base64Response = part.inlineData.data;
          // Return valid data URI
          return `data:image/png;base64,${base64Response}`;
        }
      }
    }

    throw new Error("No image data found in the response.");

  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};