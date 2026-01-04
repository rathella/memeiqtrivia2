
import { GoogleGenAI, Type } from "@google/genai";
import { Question, LanguageCode } from "../types";

export async function generateMemeQuestions(category: string, language: LanguageCode = 'en'): Promise<Question[]> {
  const apiKey = process.env.API_KEY;
  
  if (!apiKey || apiKey === "undefined") {
    console.warn("API Key missing, using mock questions for prototype.");
    return getFallbackQuestions(category, language);
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate 10 hilarious meme trivia questions for the category: ${category}. 
      The questions and all options MUST be in the following language: ${language}.
      Make them extremely Gen Z, focusing on origins, viral moments, or what happens next.
      Return in JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.INTEGER },
              explanation: { type: Type.STRING }
            },
            required: ["id", "question", "options", "correctAnswer", "explanation"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Gemini failed:", error);
    return getFallbackQuestions(category, language);
  }
}

function getFallbackQuestions(category: string, language: LanguageCode): Question[] {
  // Simple check for Turkish vs Others for prototype realism
  if (language === 'tr') {
    return [
      {
        id: 1,
        question: "2024 meme'lerinde hangi eyalet 'Skibidi' ve 'Rizz' diyarı olarak bilinir?",
        options: ["California", "Ohio", "Florida", "Texas"],
        correctAnswer: 1,
        explanation: "Ohio, internet kültüründe garip olayların merkezi haline geldi."
      },
      {
        id: 2,
        question: "'GYATT' internet argosunda genellikle neye atıfta bulunur?",
        options: ["Selamlama", "Şaşırma nidası", "Bir yemek türü", "Video oyunu karakteri"],
        correctAnswer: 1,
        explanation: "Etkileyici bir durum karşısında verilen tepki nidasıdır."
      }
    ];
  }
  
  const allMocks = [
    {
      id: 1,
      question: "Which state is known as the land of 'Skibidi' and 'Rizz' in 2024 memes?",
      options: ["California", "Ohio", "Florida", "Texas"],
      correctAnswer: 1,
      explanation: "Ohio has become a central meme hub for strange or 'cursed' events."
    },
    {
      id: 2,
      question: "What does 'GYATT' usually refer to in internet slang?",
      options: ["A greeting", "An exclamation of surprise", "A type of food", "A video game character"],
      correctAnswer: 1,
      explanation: "It's a slang exclamation used when someone is surprised or impressed."
    }
  ];
  return allMocks;
}
