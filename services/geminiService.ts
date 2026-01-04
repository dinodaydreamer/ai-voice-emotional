
import { GoogleGenAI, Modality } from "@google/genai";
import { EMOTION_PROMPTS, CONTENT_TYPE_PROMPTS } from "../constants";
import { DialogueTurn, Speaker } from "../types";

export const generateTTS = async (
  text: string, 
  voiceName: string, 
  accent: string, 
  emotion: string,
  contentType: string,
  apiKey: string,
  seed?: number
) => {
  if (!apiKey) throw new Error("API Key is required");
  const ai = new GoogleGenAI({ apiKey: apiKey });
  
  const emotionDesc = EMOTION_PROMPTS[emotion as keyof typeof EMOTION_PROMPTS];
  const stylePrefix = CONTENT_TYPE_PROMPTS[contentType as keyof typeof CONTENT_TYPE_PROMPTS];
  const prompt = `${stylePrefix} Hãy nói bằng giọng ${accent} Việt Nam, ${emotionDesc}: ${text}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      seed: seed,
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voiceName as any },
        },
      },
    },
  });

  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
};

export const generateMultiSpeakerTTS = async (
  turns: DialogueTurn[],
  speakers: Speaker[],
  contentType: string,
  apiKey: string,
  seed?: number
) => {
  if (!apiKey) throw new Error("API Key is required");
  const ai = new GoogleGenAI({ apiKey: apiKey });

  const speakerVoiceConfigs = speakers.map(s => ({
    speaker: s.id === 's1' ? 'Speaker_1' : 'Speaker_2',
    voiceConfig: {
      prebuiltVoiceConfig: { voiceName: s.voicePreset.voiceName as any }
    }
  }));

  const stylePrefix = CONTENT_TYPE_PROMPTS[contentType as keyof typeof CONTENT_TYPE_PROMPTS];
  
  const conversationText = turns.map(t => {
    const speakerLabel = t.speakerId === 's1' ? 'Speaker_1' : 'Speaker_2';
    const emotionDesc = EMOTION_PROMPTS[t.emotion];
    const speaker = speakers.find(s => s.id === t.speakerId);
    return `${speakerLabel} (giọng ${speaker?.voicePreset.accent}, ${emotionDesc}): ${t.text}`;
  }).join('\n');

  const fullPrompt = `${stylePrefix} Tạo hội thoại giữa Speaker_1 và Speaker_2:\n${conversationText}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: fullPrompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        seed: seed,
        speechConfig: {
          multiSpeakerVoiceConfig: {
            speakerVoiceConfigs: speakerVoiceConfigs
          }
        }
      }
    });

    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (err) {
    console.error("Gemini Error:", err);
    throw err;
  }
};
