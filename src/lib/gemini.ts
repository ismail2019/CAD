import { GoogleGenAI, Type } from '@google/genai';

export async function analyzeSketch(base64Image: string, mimeType: string, type: string, unit: string) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const prompt = `Analyse ce croquis de ${type}. Tu dois extraire les pièces, les portes et les fenêtres pour reproduire EXACTEMENT la géométrie du croquis.
Retourne un JSON valide.

Règles:
- Utilise un repère (x,y) en mètres. Le coin en haut à gauche du bâtiment est à x=0, y=0.
- Pour chaque pièce, donne ses coordonnées (x, y) et ses dimensions (width, height) en mètres.
- Les pièces adjacentes doivent avoir des coordonnées qui se touchent (ex: si Pièce 1 est à x=0, y=0, w=4, h=4, et Pièce 2 est à sa droite, Pièce 2 est à x=4, y=0).
- Pour chaque porte et fenêtre, donne ses coordonnées (x, y), sa longueur (length) et son orientation ('h' pour horizontal, 'v' pour vertical).
- Couleurs pastels différentes pour chaque pièce.
- Le plan final doit être identique au croquis fourni.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-pro-preview',
    contents: [
      {
        inlineData: {
          data: base64Image,
          mimeType: mimeType,
        }
      },
      prompt
    ],
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          success: { type: Type.BOOLEAN },
          description: { type: Type.STRING },
          wall_thickness: { type: Type.NUMBER },
          rooms: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER },
                width: { type: Type.NUMBER },
                height: { type: Type.NUMBER },
                color: { type: Type.STRING },
                wallTypes: {
                  type: Type.OBJECT,
                  properties: {
                    top: { type: Type.STRING },
                    bottom: { type: Type.STRING },
                    left: { type: Type.STRING },
                    right: { type: Type.STRING }
                  }
                }
              },
              required: ["id", "name", "x", "y", "width", "height", "color"]
            }
          },
          walls: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER },
                length: { type: Type.NUMBER },
                orientation: { type: Type.STRING },
                rotation: { type: Type.NUMBER },
                wallType: { type: Type.STRING }
              },
              required: ["id", "x", "y", "length", "orientation"]
            }
          },
          doors: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER },
                length: { type: Type.NUMBER },
                orientation: { type: Type.STRING }
              },
              required: ["id", "name", "x", "y", "length", "orientation"]
            }
          },
          windows: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER },
                length: { type: Type.NUMBER },
                orientation: { type: Type.STRING }
              },
              required: ["id", "name", "x", "y", "length", "orientation"]
            }
          },
          notes: { type: Type.STRING }
        },
        required: ["success", "rooms", "doors", "windows"]
      }
    }
  });

  return JSON.parse(response.text);
}
