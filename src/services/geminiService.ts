import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface BrandImage {
  medium: string;
  url: string;
  prompt: string;
}

export async function generateBrandAssets(productDescription: string): Promise<BrandImage[]> {
  // 1. Refine the product description for visual consistency
  const refinementPrompt = `
    You are a world-class creative director. 
    The user wants to build a brand for this product: "${productDescription}".
    
    Your task:
    1. Create a detailed visual description of the product itself (colors, materials, shape, logo style).
    2. Ensure the brand voice is "playful and energetic".
    3. The images MUST NOT contain any people.
    
    Return a JSON object with:
    {
      "productVisuals": "detailed description of the product appearance",
      "brandStyle": "description of the playful and energetic visual style (e.g. vibrant colors, dynamic angles)",
      "mediums": {
        "billboard": "prompt for a high-impact outdoor billboard showing the product",
        "newspaper": "prompt for a classic black and white or slightly tinted newspaper ad showing the product",
        "social": "prompt for a vibrant, trendy social media post (Instagram style) showing the product"
      }
    }
  `;

  const refinementResponse = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: refinementPrompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  const refinedData = JSON.parse(refinementResponse.text || "{}");
  const { productVisuals, brandStyle, mediums } = refinedData;

  const results: BrandImage[] = [];
  const mediumKeys = Object.keys(mediums);

  // 2. Generate images for each medium
  for (const medium of mediumKeys) {
    const finalPrompt = `${mediums[medium]}. 
      Product details: ${productVisuals}. 
      Overall style: ${brandStyle}. 
      CRITICAL: NO PEOPLE in the image. 
      Vibe: Playful, energetic, vibrant.`;

    try {
      const imageResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: {
          parts: [{ text: finalPrompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: medium === "social" ? "4:5" : (medium === "billboard" ? "16:9" : "1:1"),
          },
        },
      });

      for (const part of imageResponse.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          results.push({
            medium: medium.charAt(0).toUpperCase() + medium.slice(1),
            url: `data:image/png;base64,${part.inlineData.data}`,
            prompt: finalPrompt,
          });
          break;
        }
      }
    } catch (error) {
      console.error(`Error generating image for ${medium}:`, error);
    }
  }

  return results;
}
