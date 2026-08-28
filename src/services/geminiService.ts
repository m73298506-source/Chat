import { GoogleGenerativeAI, Part } from '@google/generative-ai';

export interface ChatMessageAttachment {
  mimeType: string;
  data: string; // Base64 string
  url?: string;
}

export interface StreamResponseCallbacks {
  onChunk: (chunkText: string) => void;
  onError: (error: Error) => void;
  onFinish: (fullText: string) => void;
}

export const AVAILABLE_MODELS = [
  { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', description: 'Fastest & most versatile multimodal model', badge: 'Recommended' },
  { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', description: 'Optimized for speed and lightweight tasks', badge: 'Fast' },
  { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', description: 'Best for complex reasoning & creative tasks', badge: 'Advanced' },
];

export const DEFAULT_MODEL = 'gemini-2.0-flash';

export async function validateApiKey(apiKey: string): Promise<boolean> {
  if (!apiKey || apiKey.trim() === '') return false;
  try {
    const genAI = new GoogleGenerativeAI(apiKey.trim());
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const result = await model.generateContent('Hi');
    return !!result.response.text();
  } catch (error) {
    console.error('API Key validation failed:', error);
    return false;
  }
}

export async function streamGeminiChatResponse({
  apiKey,
  modelName = DEFAULT_MODEL,
  prompt,
  systemInstruction,
  attachments = [],
  chatHistory = [],
  callbacks,
}: {
  apiKey: string;
  modelName?: string;
  prompt: string;
  systemInstruction?: string;
  attachments?: ChatMessageAttachment[];
  chatHistory?: Array<{ role: 'user' | 'model'; parts: string }>;
  callbacks: StreamResponseCallbacks;
}) {
  try {
    if (!apiKey) {
      throw new Error('API key is missing. Please enter your Gemini API Key in Settings.');
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: systemInstruction ? { role: 'system', parts: [{ text: systemInstruction }] } : undefined,
    });

    const parts: Array<string | Part> = [];

    // Add image attachments if any
    for (const attachment of attachments) {
      parts.push({
        inlineData: {
          mimeType: attachment.mimeType,
          data: attachment.data,
        },
      });
    }

    // Add prompt text
    parts.push(prompt);

    // If chat history is provided, we can either use startChat or generateContentStream with history context
    if (chatHistory.length > 0) {
      const historyFormatted = chatHistory.map(item => ({
        role: item.role,
        parts: [{ text: item.parts }],
      }));

      const chat = model.startChat({
        history: historyFormatted,
      });

      const result = await chat.sendMessageStream(parts);
      let accumulatedText = '';

      for await (const chunk of result.stream) {
        const chunkText = chunk.text();
        accumulatedText += chunkText;
        callbacks.onChunk(chunkText);
      }

      callbacks.onFinish(accumulatedText);
    } else {
      const result = await model.generateContentStream(parts);
      let accumulatedText = '';

      for await (const chunk of result.stream) {
        const chunkText = chunk.text();
        accumulatedText += chunkText;
        callbacks.onChunk(chunkText);
      }

      callbacks.onFinish(accumulatedText);
    }
  } catch (error: any) {
    console.error('Error streaming Gemini response:', error);
    callbacks.onError(error instanceof Error ? error : new Error(error?.message || 'Unknown error occurred'));
  }
}
