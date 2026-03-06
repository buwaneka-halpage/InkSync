import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });

export async function analyzeHandwriting(base64Image: string, mimeType: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image,
            mimeType: mimeType,
          },
        },
        {
          text: "Analyze this handwriting sample. Based on its characteristics (cursive/print, slant, thickness, neatness, loops), select the closest matching Google Font from this list: 'Caveat', 'Indie Flower', 'Shadows Into Light', 'Dancing Script', 'Pacifico', 'Permanent Marker', 'Kalam', 'Architects Daughter', 'Homemade Apple', 'Nothing You Could Do', 'Reenie Beanie'. Return a JSON object with the 'fontName' (must be the exact string from the list) and a brief 'reasoning'.",
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          fontName: { type: Type.STRING },
          reasoning: { type: Type.STRING },
        },
        required: ["fontName", "reasoning"],
      },
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response from Gemini");
  return JSON.parse(text);
}

export async function extractDocumentContent(base64Image: string, mimeType: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image,
            mimeType: mimeType,
          },
        },
        {
          text: "Extract all the text from this document page. Preserve the original structure, paragraphs, and lists as much as possible. If there are diagrams or drawings, insert a placeholder like '[Diagram: brief description of the diagram]'. Return ONLY the extracted text.",
        },
      ],
    },
  });

  return response.text || "";
}
