
import { GoogleGenAI, Type } from '@google/genai';
import { TableRow } from '../types';

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.split(',')[1]);
      } else {
        // Fallback for ArrayBuffer
        const arrayBuffer = reader.result as ArrayBuffer;
        const bytes = new Uint8Array(arrayBuffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        resolve(btoa(binary));
      }
    };
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const analyzeDocument = async (file: File): Promise<TableRow[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const imagePart = await fileToGenerativePart(file);

  const prompt = `You are an expert in extracting structured data from documents. Analyze the provided image or PDF of a CFE (Comisión Federal de Electricidad) electricity bill. Identify and extract the main billing details table. The table contains columns for 'Periodo', 'Demanda', 'Consumo Total', 'Factor de potencia', 'Factor de carga', and 'Precio Medio'. Return the data for all rows in that table as a JSON array of objects, adhering to the provided schema. If the table is not found or the data is unclear, return an empty array.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts: [imagePart, { text: prompt }] },
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            'Periodo': { type: Type.STRING, description: 'The billing period.' },
            'Demanda': { type: Type.STRING, description: 'The demand value.' },
            'Consumo Total': { type: Type.STRING, description: 'The total consumption.' },
            'Factor de potencia': { type: Type.STRING, description: 'The power factor.' },
            'Factor de carga': { type: Type.STRING, description: 'The load factor.' },
            'Precio Medio': { type: Type.STRING, description: 'The average price.' },
          },
          required: ['Periodo', 'Demanda', 'Consumo Total', 'Factor de potencia', 'Factor de carga', 'Precio Medio'],
        },
      },
    },
  });

  try {
    const jsonString = response.text.trim();
    const parsedData = JSON.parse(jsonString);
    return parsedData as TableRow[];
  } catch (e) {
    console.error("Failed to parse Gemini response:", e);
    console.error("Raw response text:", response.text);
    throw new Error("Could not parse the data from the document. The format may be incorrect.");
  }
};
