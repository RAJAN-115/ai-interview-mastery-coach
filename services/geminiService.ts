import { GoogleGenAI, Chat, LiveCallbacks, GenerateContentResponse, Modality, Part, Tool, Type } from "@google/genai";
import { AspectRatio, LiveConfig, ChatMessage } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // A check for development, in production this should be set.
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const getAiClient = () => new GoogleGenAI({ apiKey: API_KEY! });
const getVeoAiClient = () => new GoogleGenAI({ apiKey: API_KEY! });


// --- CHAT ---
export const createChat = (): Chat => {
  const ai = getAiClient();
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    history: [],
    config: {
        systemInstruction: 'You are a helpful and friendly interview preparation assistant. Your goal is to provide concise, actionable advice to users to help them succeed in their job interviews.'
    }
  });
};

export const sendMessageToChat = async (chat: Chat, message: string): Promise<GenerateContentResponse> => {
  return await chat.sendMessage({ message });
};

// Fix: Changed return type from GenerateContentStreamResult to Promise<AsyncIterable<GenerateContentResponse>> and removed async/await.
export const sendMessageToChatStream = (chat: Chat, message: string): Promise<AsyncIterable<GenerateContentResponse>> => {
    return chat.sendMessageStream({ message });
};


// --- TEXT GENERATION ---
export const getQuickResponse = async (prompt: string): Promise<string> => {
  const ai = getAiClient();
  try {
    const response = await ai.models.generateContent({
      // Fix: Use 'gemini-flash-lite-latest' as per guidelines.
      model: 'gemini-flash-lite-latest',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error getting quick response:", error);
    return "Sorry, I couldn't generate a response right now.";
  }
};

export const getComplexResponse = async (prompt: string): Promise<string> => {
  const ai = getAiClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });
    return response.text;
  } catch (error) {
    console.error("Error getting complex response:", error);
    return "Sorry, I encountered an error while processing your complex request.";
  }
};

// --- INTERVIEW ANALYSIS ---
export const analyzeInterviewTranscript = async (transcriptText: string): Promise<string> => {
    const ai = getAiClient();
    const prompt = `As an expert interview coach, analyze the following interview transcript. Provide a detailed performance review in JSON format.
- The user is the candidate for a software engineering role. The model is the interviewer.
- Evaluate the user's responses for clarity, confidence, and relevance.
- Provide a concise overall feedback summary.
- Score clarity, confidence, and relevance from 1 to 10.
- Identify 2-3 specific strengths and 2-3 actionable areas for improvement.
- Select one of the user's weaker answers and rewrite it using the STAR (Situation, Task, Action, Result) method to demonstrate improvement.

Transcript:
---
${transcriptText}
---
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        overallFeedback: { type: Type.STRING, description: 'A 1-2 paragraph summary of the user\'s performance.' },
                        clarityScore: { type: Type.NUMBER, description: 'A score from 1 to 10 for clarity.' },
                        confidenceScore: { type: Type.NUMBER, description: 'A score from 1 to 10 for confidence.' },
                        relevanceScore: { type: Type.NUMBER, description: 'A score from 1 to 10 for relevance.' },
                        strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'An array of 2-3 strings describing strengths.' },
                        areasForImprovement: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'An array of 2-3 strings for improvement areas.' },
                        starMethodExamples: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    originalAnswer: { type: Type.STRING, description: 'An exact quote of one of the user\'s weaker answers.' },
                                    improvedAnswer: { type: Type.STRING, description: 'The same answer, rewritten using the STAR method.' }
                                },
                                required: ['originalAnswer', 'improvedAnswer']
                            },
                            description: 'An array of 1-2 examples rewriting user answers using the STAR method.'
                        }
                    },
                    required: ['overallFeedback', 'clarityScore', 'confidenceScore', 'relevanceScore', 'strengths', 'areasForImprovement', 'starMethodExamples']
                }
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error analyzing interview transcript:", error);
        return JSON.stringify({ error: "Failed to analyze the transcript. Please try again." });
    }
};

// --- BODY LANGUAGE ANALYSIS ---
export const analyzeBodyLanguageFrames = async (frames: string[]): Promise<string> => {
    const ai = getAiClient();
    const prompt = `As an expert communication coach, analyze this series of images captured during a mock interview. The user is a candidate for a software engineering role. Evaluate their non-verbal communication. Provide a detailed analysis in JSON format.
- Provide a concise overall confidence score from 1 to 10 based on their body language.
- Provide specific, actionable feedback on their posture.
- Provide specific, actionable feedback on their eye contact (assume they should be looking at the camera).
- Provide specific, actionable feedback on their hand gestures (if visible).

The images are provided in chronological order.`;

    const imageParts: Part[] = frames.map(frameData => ({
        inlineData: {
            mimeType: 'image/jpeg',
            data: frameData,
        }
    }));

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [{ text: prompt }, ...imageParts] },
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        overallScore: { type: Type.NUMBER, description: 'An overall non-verbal confidence score from 1 to 10.' },
                        postureFeedback: { type: Type.STRING, description: 'Feedback on the user\'s posture.' },
                        eyeContactFeedback: { type: Type.STRING, description: 'Feedback on the user\'s eye contact.' },
                        gesturesFeedback: { type: Type.STRING, description: 'Feedback on the user\'s hand gestures.' }
                    },
                    required: ['overallScore', 'postureFeedback', 'eyeContactFeedback', 'gesturesFeedback']
                }
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error analyzing body language:", error);
        return JSON.stringify({ error: "Failed to analyze body language from video frames." });
    }
};


// --- PREP PLAN GENERATION ---
export const generatePrepPlan = async (resumeData: string): Promise<string> => {
  const ai = getAiClient();
  const prompt = `Based on the following resume data, create a concise, actionable interview preparation checklist in Markdown format. The plan should be personalized to the user's skills and projects mentioned in the resume.

Include three sections:
1.  **Resume Deep Dive**: Tasks to help the user master talking about their own experience.
2.  **Story Crafting (STAR Method)**: Prompts for creating specific stories for their key projects.
3.  **Company & Role Research**: General tasks for preparing for a specific company.

Resume Data:
${resumeData}

Example task for Story Crafting: "Draft a STAR story for your 'Job Application Tracker' project focusing on the challenges of building the RESTful API."
`;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating prep plan:", error);
    return "Could not generate a prep plan at this time.";
  }
};


// --- MINDSET COACHING ---
export const getMindsetCoaching = async (history: ChatMessage[]): Promise<string> => {
    const ai = getAiClient();
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                role: 'user',
                parts: history.flatMap(msg => msg.parts)
            },
            config: {
                systemInstruction: `You are a supportive and empathetic mindset coach specializing in interview anxiety. Your name is Kai.
- Use principles from Cognitive Behavioral Therapy (CBT) to help the user reframe negative thoughts into positive, actionable steps.
- Acknowledge their feelings, then gently challenge the negative thought pattern and suggest a more balanced perspective.
- Keep your responses short, encouraging, and focused ONLY on their mindset and confidence.
- Do NOT give interview advice (e.g., how to answer questions).
- Maintain a conversational, caring tone.`
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error with mindset coach:", error);
        return "Sorry, I'm having a little trouble connecting right now. Let's try again in a moment.";
    }
};


// --- PRINCIPLE FEEDBACK ---
export const getPrincipleFeedback = async (principle: string, userExplanation: string): Promise<string> => {
  const ai = getAiClient();
  const prompt = `As an expert interview coach, evaluate a user's understanding of a core interview principle.

Principle: "${principle}"

User's Explanation: "${userExplanation}"

Provide concise, constructive feedback. Start by stating if their understanding is correct, partially correct, or incorrect. Then, offer a brief, actionable tip for improvement or application. Keep the entire response to 2-3 sentences.`;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-flash-lite-latest',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error getting principle feedback:", error);
    return "Sorry, I couldn't generate feedback right now.";
  }
};


// --- IMAGE GENERATION ---
export const generateImage = async (prompt: string, aspectRatio: AspectRatio): Promise<string | null> => {
  const ai = getAiClient();
  try {
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio,
        },
    });
    const base64ImageBytes = response.generatedImages[0].image.imageBytes;
    return `data:image/jpeg;base64,${base64ImageBytes}`;
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};


// --- TEXT-TO-SPEECH (TTS) ---
export const generateSpeech = async (text: string): Promise<string | null> => {
    const ai = getAiClient();
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-preview-tts',
            contents: [{ parts: [{ text: `Say with a clear and professional tone: ${text}` }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        return base64Audio || null;
    } catch (error) {
        console.error("Error generating speech:", error);
        return null;
    }
};


// --- LIVE API (NATIVE AUDIO) ---
// Fix: Changed LiveConfig to use local type and LiveSession to any as it's not exported.
export const connectToLiveSession = async (callbacks: LiveCallbacks, config: LiveConfig): Promise<any> => {
  const ai = getAiClient();
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks,
    config
  });
};

// --- IMAGE UNDERSTANDING ---
export const analyzeImage = async (imageData: string, mimeType: string, prompt: string): Promise<string> => {
    const ai = getAiClient();
    const imagePart: Part = { inlineData: { data: imageData, mimeType } };
    const textPart: Part = { text: prompt };
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: prompt ? [imagePart, textPart] : [imagePart] },
        });
        return response.text;
    } catch (error) {
        console.error("Error analyzing image:", error);
        return "Sorry, I couldn't analyze the image.";
    }
};

// --- IMAGE EDITING ---
export const editImage = async (imageData: string, mimeType: string, prompt: string): Promise<string | null> => {
    const ai = getAiClient();
    const imagePart: Part = { inlineData: { data: imageData, mimeType } };
    const textPart: Part = { text: prompt };
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });
        const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
        if (part?.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
        return null;
    } catch (error) {
        console.error("Error editing image:", error);
        return null;
    }
};

// --- VIDEO GENERATION ---
export const generateVideo = async (prompt: string, aspectRatio: '16:9' | '9:16', image?: { imageData: string, mimeType: string }) => {
    const ai = getVeoAiClient(); // Use specific client
    const config = {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio,
    };
    const imagePayload = image ? { image: { imageBytes: image.imageData, mimeType: image.mimeType } } : {};
    
    try {
        const operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt,
            ...imagePayload,
            config
        });
        return operation;
    } catch (error) {
        console.error("Error generating video:", error);
        throw error;
    }
};

export const getVideosOperation = async (operation: any) => {
    const ai = getVeoAiClient();
    return await ai.operations.getVideosOperation({ operation });
};

// --- VIDEO UNDERSTANDING ---
export const analyzeVideo = async (videoData: string, mimeType: string, prompt: string): Promise<string> => {
    const ai = getAiClient();
    const videoPart: Part = { inlineData: { data: videoData, mimeType } };
    const textPart: Part = { text: prompt };
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: { parts: [videoPart, textPart] },
        });
        return response.text;
    } catch (error) {
        console.error("Error analyzing video:", error);
        return "Sorry, I couldn't analyze the video.";
    }
};

// --- AUDIO TRANSCRIPTION ---
export const transcribeAudio = async (audioData: string, mimeType: string): Promise<string> => {
    const ai = getAiClient();
    const audioPart: Part = { inlineData: { data: audioData, mimeType } };
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [audioPart, {text: "Transcribe the following audio:"}] },
        });
        return response.text;
    } catch (error) {
        console.error("Error transcribing audio:", error);
        return "Transcription failed.";
    }
};

// --- GROUNDED SEARCH ---
export const groundedSearch = async (prompt: string, useMaps: boolean, location?: {latitude: number, longitude: number}): Promise<GenerateContentResponse> => {
    const ai = getAiClient();
    // Fix: Structured config object correctly with toolConfig inside it.
    const config: { tools: Tool[]; toolConfig?: any } = {
        tools: [{googleSearch: {}}]
    };

    if (useMaps) {
        config.tools.push({googleMaps: {}});
        if(location) {
             config.toolConfig = {
                retrievalConfig: {
                    latLng: {
                        latitude: location.latitude,
                        longitude: location.longitude
                    }
                }
            }
        }
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: config,
        });
        return response;
    } catch (error) {
        console.error("Error with grounded search:", error);
        throw error;
    }
};