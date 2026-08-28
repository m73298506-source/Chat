import { useState, useEffect, useCallback, useRef } from 'react';
import {
  ChatMessageAttachment,
  DEFAULT_MODEL,
  streamGeminiChatResponse,
} from '../services/geminiService';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  attachments?: ChatMessageAttachment[];
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

const STORAGE_KEYS = {
  API_KEY: 'gemini_api_key',
  SELECTED_MODEL: 'gemini_selected_model',
  SYSTEM_PROMPT: 'gemini_system_prompt',
  THEME: 'gemini_theme',
  SESSIONS: 'gemini_chat_sessions',
  ACTIVE_SESSION_ID: 'gemini_active_session_id',
};

const DEFAULT_SYSTEM_PROMPT = 'You are a helpful, intelligent, creative, and friendly AI assistant powered by Google Gemini. Provide clear, well-formatted, detailed, and polite responses.';

export function useChatManager() {
  const [apiKey, setApiKeyState] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.API_KEY) || import.meta.env.VITE_GEMINI_API_KEY || '';
  });

  const [selectedModel, setSelectedModel] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.SELECTED_MODEL) || DEFAULT_MODEL;
  });

  const [systemPrompt, setSystemPromptState] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.SYSTEM_PROMPT) || DEFAULT_SYSTEM_PROMPT;
  });

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme;
    return 'dark';
  });

  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SESSIONS);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error parsing stored sessions', e);
    }
    // Default initial session
    const initialSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New Chat',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    return [initialSession];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    const savedId = localStorage.getItem(STORAGE_KEYS.ACTIVE_SESSION_ID);
    if (savedId && sessions.some(s => s.id === savedId)) {
      return savedId;
    }
    return sessions[0]?.id || Date.now().toString();
  });

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState<boolean>(false);

  const recognitionRef = useRef<any>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.API_KEY, apiKey);
  }, [apiKey]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SELECTED_MODEL, selectedModel);
  }, [selectedModel]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SYSTEM_PROMPT, systemPrompt);
  }, [systemPrompt]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_SESSION_ID, activeSessionId);
  }, [activeSessionId]);

  const setApiKey = (key: string) => {
    setApiKeyState(key.trim());
  };

  const setSystemPrompt = (prompt: string) => {
    setSystemPromptState(prompt);
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const createNewSession = useCallback(() => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New Chat',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    return newSession.id;
  }, []);

  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];

  const selectSession = (id: string) => {
    setActiveSessionId(id);
  };

  const deleteSession = (id: string) => {
    setSessions(prev => {
      const filtered = prev.filter(s => s.id !== id);
      if (filtered.length === 0) {
        const fallbackSession: ChatSession = {
          id: Date.now().toString(),
          title: 'New Chat',
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        setActiveSessionId(fallbackSession.id);
        return [fallbackSession];
      }
      if (activeSessionId === id) {
        setActiveSessionId(filtered[0].id);
      }
      return filtered;
    });
  };

  const clearAllSessions = () => {
    const freshSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New Chat',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setSessions([freshSession]);
    setActiveSessionId(freshSession.id);
  };

  const renameSession = (id: string, newTitle: string) => {
    if (!newTitle.trim()) return;
    setSessions(prev =>
      prev.map(s => (s.id === id ? { ...s, title: newTitle.trim(), updatedAt: Date.now() } : s))
    );
  };

  const updateSessionMessages = (sessionId: string, updater: (msgs: Message[]) => Message[]) => {
    setSessions(prev =>
      prev.map(s => {
        if (s.id === sessionId) {
          const newMsgs = updater(s.messages);
          // Auto generate session title from first user message if title is 'New Chat'
          let title = s.title;
          if (title === 'New Chat' && newMsgs.length > 0) {
            const firstUserMsg = newMsgs.find(m => m.role === 'user');
            if (firstUserMsg) {
              title = firstUserMsg.content.slice(0, 30) + (firstUserMsg.content.length > 30 ? '...' : '');
            }
          }
          return {
            ...s,
            title,
            messages: newMsgs,
            updatedAt: Date.now(),
          };
        }
        return s;
      })
    );
  };

  const sendMessage = async (content: string, attachments: ChatMessageAttachment[] = []) => {
    if ((!content.trim() && attachments.length === 0) || isGenerating) return;

    const currentSessionId = activeSessionId;
    const userMsgId = Date.now().toString();
    const assistantMsgId = (Date.now() + 1).toString();

    const userMessage: Message = {
      id: userMsgId,
      role: 'user',
      content: content.trim(),
      timestamp: Date.now(),
      attachments: attachments.length > 0 ? attachments : undefined,
    };

    const initialAssistantMessage: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: Date.now() + 1,
    };

    // Add user message & empty assistant placeholder to active session
    updateSessionMessages(currentSessionId, msgs => [...msgs, userMessage, initialAssistantMessage]);

    setIsGenerating(true);

    // Get chat history up to this point
    const history = (activeSession?.messages || []).map(m => ({
      role: (m.role === 'user' ? 'user' : 'model') as 'user' | 'model',
      parts: m.content,
    }));

    await streamGeminiChatResponse({
      apiKey,
      modelName: selectedModel,
      prompt: content.trim() || 'Analyze attached image',
      systemInstruction: systemPrompt,
      attachments,
      chatHistory: history,
      callbacks: {
        onChunk: (chunkText) => {
          updateSessionMessages(currentSessionId, msgs =>
            msgs.map(m => (m.id === assistantMsgId ? { ...m, content: m.content + chunkText } : m))
          );
        },
        onError: (err) => {
          setIsGenerating(false);
          updateSessionMessages(currentSessionId, msgs =>
            msgs.map(m =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    content: `⚠️ Error: ${err.message || 'Failed to generate response. Please check your API key.'}`,
                    isError: true,
                  }
                : m
            )
          );
        },
        onFinish: () => {
          setIsGenerating(false);
        },
      },
    });
  };

  const regenerateLastResponse = async () => {
    if (!activeSession || activeSession.messages.length < 2 || isGenerating) return;

    const messages = activeSession.messages;
    const lastMsg = messages[messages.length - 1];
    let userMsg: Message | undefined;

    if (lastMsg.role === 'assistant') {
      userMsg = messages[messages.length - 2];
    } else if (lastMsg.role === 'user') {
      userMsg = lastMsg;
    }

    if (!userMsg) return;

    // Remove last assistant message if present
    const updatedMessages = lastMsg.role === 'assistant' ? messages.slice(0, -1) : messages;
    const assistantMsgId = Date.now().toString();

    const initialAssistantMessage: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };

    setSessions(prev =>
      prev.map(s =>
        s.id === activeSessionId
          ? { ...s, messages: [...updatedMessages, initialAssistantMessage] }
          : s
      )
    );

    setIsGenerating(true);

    const history = updatedMessages.slice(0, -1).map(m => ({
      role: (m.role === 'user' ? 'user' : 'model') as 'user' | 'model',
      parts: m.content,
    }));

    await streamGeminiChatResponse({
      apiKey,
      modelName: selectedModel,
      prompt: userMsg.content || 'Analyze attached image',
      systemInstruction: systemPrompt,
      attachments: userMsg.attachments || [],
      chatHistory: history,
      callbacks: {
        onChunk: (chunkText) => {
          updateSessionMessages(activeSessionId, msgs =>
            msgs.map(m => (m.id === assistantMsgId ? { ...m, content: m.content + chunkText } : m))
          );
        },
        onError: (err) => {
          setIsGenerating(false);
          updateSessionMessages(activeSessionId, msgs =>
            msgs.map(m =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    content: `⚠️ Error: ${err.message || 'Failed to generate response.'}`,
                    isError: true,
                  }
                : m
            )
          );
        },
        onFinish: () => {
          setIsGenerating(false);
        },
      },
    });
  };

  const speakMessage = (messageId: string, text: string) => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in this browser.');
      return;
    }

    if (speakingMessageId === messageId) {
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setSpeakingMessageId(null);
    utterance.onerror = () => setSpeakingMessageId(null);

    setSpeakingMessageId(messageId);
    window.speechSynthesis.speak(utterance);
  };

  const startVoiceInput = (onTranscript: (text: string) => void) => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in your browser.');
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        onTranscript(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  return {
    apiKey,
    setApiKey,
    selectedModel,
    setSelectedModel,
    systemPrompt,
    setSystemPrompt,
    theme,
    toggleTheme,
    sessions,
    activeSession,
    activeSessionId,
    selectSession,
    createNewSession,
    deleteSession,
    clearAllSessions,
    renameSession,
    sendMessage,
    regenerateLastResponse,
    isGenerating,
    speakMessage,
    speakingMessageId,
    startVoiceInput,
    isListening,
  };
}
