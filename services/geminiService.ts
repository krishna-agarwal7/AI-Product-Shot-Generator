
import { GoogleGenAI, Modality } from "@google/genai";
import type { ImageData } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const editImage = async (image: ImageData, prompt: string): Promise<ImageData> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: image.base64,
                            mimeType: image.mimeType,
                        },
                    },
                    {
                        text: prompt,
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        const imagePart = response.candidates?.[0]?.content?.parts.find(part => part.inlineData);

        if (imagePart && imagePart.inlineData) {
            return {
                base64: imagePart.inlineData.data,
                mimeType: imagePart.inlineData.mimeType,
            };
        } else {
            const textPart = response.candidates?.[0]?.content?.parts.find(part => part.text);
            const safetyRatings = response.candidates?.[0]?.safetyRatings;
            
            let errorMessage = "The AI did not return an image.";
            if (textPart?.text) {
              errorMessage += ` Response: "${textPart.text}"`;
            } else if (safetyRatings) {
              const blockedRating = safetyRatings.find(rating => rating.blocked);
              if (blockedRating) {
                errorMessage = `Image generation was blocked due to safety settings. Reason: ${blockedRating.category}.`;
              }
            }
             
            throw new Error(errorMessage);
        }
    } catch (error: any) {
        console.error("Error calling Gemini API:", error);
        throw new Error(error.message || "Failed to generate image due to an API error.");
    }
};
