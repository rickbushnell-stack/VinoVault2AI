
import { GoogleGenAI, Type } from "@google/genai";
import { WineType } from "../types";

const MODEL_NAME = 'gemini-3-flash-preview';

export const analyzeWineLabel = async (base64Image: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image.split(',')[1],
          },
        },
        {
          text: `Expert sommelier scan: identify this bottle. 
          Return JSON with: name, winery, vintage (number), region, country, type, varietal, estimatedPrice, suggestedRating, briefNotes, peakAging (as string window, e.g., '2025-2040'), servingTemp.`,
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          winery: { type: Type.STRING },
          vintage: { type: Type.NUMBER },
          region: { type: Type.STRING },
          country: { type: Type.STRING },
          type: { type: Type.STRING },
          varietal: { type: Type.STRING },
          estimatedPrice: { type: Type.NUMBER },
          suggestedRating: { type: Type.NUMBER },
          briefNotes: { type: Type.STRING },
          peakAging: { type: Type.STRING },
          servingTemp: { type: Type.STRING },
        },
        required: ["name", "winery"],
      },
    },
  });

  try {
    const data = JSON.parse(response.text || '{}');
    return {
      ...data,
      agingPotential: data.peakAging
    };
  } catch (e) {
    console.error("Failed to parse AI response", e);
    return null;
  }
};

export const searchWineOnline = async (query: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Search for the wine: "${query}". 
    Find:
    1. Current market unit price in USD.
    2. A URL to purchase or view it.
    3. A high-quality public image URL of the bottle.
    4. Exact vineyard location name AND its address formatted ONLY as 'City, State, Country'.
    5. Approximate lat/lng for that vineyard.
    6. Peak Aging window based on public professional data (e.g. '2030 - 2050').
    7. Ideal serving temperature.
    Return as JSON.`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          winery: { type: Type.STRING },
          vintage: { type: Type.NUMBER },
          region: { type: Type.STRING },
          country: { type: Type.STRING },
          type: { type: Type.STRING },
          varietal: { type: Type.STRING },
          marketPrice: { type: Type.NUMBER },
          marketUrl: { type: Type.STRING },
          imageUrl: { type: Type.STRING },
          notes: { type: Type.STRING },
          peakAging: { type: Type.STRING },
          servingTemp: { type: Type.STRING },
          vineyard: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              address: { type: Type.STRING, description: "Formatted as 'City, State, Country'" },
              lat: { type: Type.NUMBER },
              lng: { type: Type.NUMBER },
            }
          }
        },
        required: ["name", "winery"]
      },
    },
  });

  try {
    const data = JSON.parse(response.text || '{}');
    if (data.vineyard?.lat && data.vineyard?.lng) {
      data.vineyard.mapUrl = `https://www.google.com/maps?q=${data.vineyard.lat},${data.vineyard.lng}`;
    }
    return {
      ...data,
      agingPotential: data.peakAging
    };
  } catch (e) {
    console.error("Failed to parse search results", e);
    return null;
  }
};

export const parseInvoice = async (base64Image: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: base64Image.split(',')[1] } },
        { text: `Extract purchased wines from this invoice. Return JSON array.` },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            winery: { type: Type.STRING },
            vintage: { type: Type.NUMBER },
            price: { type: Type.NUMBER },
            quantity: { type: Type.NUMBER },
            type: { type: Type.STRING },
          },
          required: ["name", "price", "quantity"]
        }
      },
    },
  });
  return JSON.parse(response.text || '[]');
};

export const parseBulkData = async (textData: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Parse: ${textData}. Return JSON array of wines.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            winery: { type: Type.STRING },
            vintage: { type: Type.NUMBER },
            region: { type: Type.STRING },
            country: { type: Type.STRING },
            type: { type: Type.STRING },
            varietal: { type: Type.STRING },
            price: { type: Type.NUMBER },
            quantity: { type: Type.NUMBER },
          },
          required: ["name"]
        }
      },
    },
  });
  return JSON.parse(response.text || '[]');
};

export const getPairingSuggestion = async (wineName: string, notes: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Suggest 3 pairings for: ${wineName}. Notes: ${notes}.`,
  });
  return response.text;
};
