
import { GoogleGenAI, Type } from "@google/genai";
import { ComicPanelData } from "../types";

const API_KEY = process.env.API_KEY || "";

export const generateComicPlan = async (userPrompt: string): Promise<Partial<ComicPanelData>[]> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `扮演一位支持性的心理健康漫畫藝術家。根據以下心情/主題創作一個四格漫畫劇本： "${userPrompt}"。 
    語氣應當溫暖、充滿希望、具有反思性且能撫慰人心。 
    為每一格提供一個標題（文字內容，需為繁體中文）以及給圖像生成器的視覺描述。 
    內容應與心理健康相關（例如：自我照顧、克服小障礙、尋找內心平靜）。`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.INTEGER },
            caption: { type: Type.STRING, description: "這一格溫暖人心的短語或對白（繁體中文）。" },
            description: { type: Type.STRING, description: "給圖像生成器的詳細視覺描述（英文，因為圖像生成模型對英文理解較佳）。" }
          },
          required: ["id", "caption", "description"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse comic plan", e);
    throw new Error("無法理解藝術創作計劃，請再試一次。");
  }
};

export const generatePanelImage = async (visualDescription: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: `A heartwarming, hand-drawn digital illustration for a mental health comic. 
          Style: Soft watercolors, warm lighting, cozy atmosphere, simple lines, minimalist and expressive.
          Subject: ${visualDescription}.
          Avoid: Dark colors, scary themes, complex details. Focus on emotion and warmth.`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
      },
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("圖像生成失敗");
};
