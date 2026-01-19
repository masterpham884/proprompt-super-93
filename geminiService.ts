
import { GoogleGenAI, GenerateContentParameters } from "@google/genai";

export const callGemini = async (payload: any, isJson: boolean = false) => {
  // Ưu tiên Key người dùng nhập thủ công từ localStorage, nếu không có mới dùng biến môi trường
  const manualKey = localStorage.getItem('pro_prompt_manual_api_key');
  const apiKey = manualKey || process.env.API_KEY;
  
  if (!apiKey || apiKey.trim() === "") {
    throw new Error("MISSING_KEY");
  }

  const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
  const model = "gemini-3-pro-preview"; 

  const config: any = {
    temperature: 0.9,
    topP: 0.95,
    topK: 64,
  };

  if (isJson) {
    config.responseMimeType = "application/json";
  }

  try {
    const params: GenerateContentParameters = {
      model,
      contents: Array.isArray(payload) ? { parts: payload } : [{ parts: [{ text: payload }] }],
      config,
    };

    const response = await ai.models.generateContent(params);
    if (!response.text) {
      throw new Error("AI không trả về kết quả.");
    }
    return response.text;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    if (error.message?.includes("Requested entity was not found.")) {
      throw new Error("RESET_KEY");
    }
    if (error.message?.includes("API_KEY_INVALID") || error.message?.includes("403") || error.message?.includes("401")) {
      throw new Error("INVALID_KEY");
    }
    throw error;
  }
};

export const parseGeminiJson = <T,>(jsonString: string): T => {
  try {
    let cleanStr = jsonString.replace(/```json/g, '').replace(/```/g, '').trim();
    const firstBrace = cleanStr.indexOf('{');
    const lastBrace = cleanStr.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      cleanStr = cleanStr.substring(firstBrace, lastBrace + 1);
    }
    return JSON.parse(cleanStr) as T;
  } catch (e) {
    throw new Error("Lỗi định dạng JSON.");
  }
};

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
  });
};
