import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Image as ImageIcon,
  Mic,
  MicOff,
  X,
  ChevronUp,
  Sparkles,
} from 'lucide-react';
import { ChatMessageAttachment, AVAILABLE_MODELS } from '../services/geminiService';

interface ChatInputProps {
  onSendMessage: (content: string, attachments: ChatMessageAttachment[]) => void;
  isGenerating: boolean;
  selectedModel: string;
  onSelectModel: (model: string) => void;
  onStartVoiceInput: (onTranscript: (text: string) => void) => void;
  isListening: boolean;
  theme: 'dark' | 'light';
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  isGenerating,
  selectedModel,
  onSelectModel,
  onStartVoiceInput,
  isListening,
  theme,
}) => {
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<ChatMessageAttachment[]>([]);
  const [showModelPicker, setShowModelPicker] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [content]);

  const handleSend = () => {
    if ((!content.trim() && attachments.length === 0) || isGenerating) return;
    onSendMessage(content, attachments);
    setContent('');
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) {
        alert('Please select image files (JPEG, PNG, WebP).');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const base64Data = (event.target?.result as string).split(',')[1];
        setAttachments((prev) => [
          ...prev,
          {
            mimeType: file.type,
            data: base64Data,
            url: event.target?.result as string,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleVoiceToggle = () => {
    onStartVoiceInput((transcript) => {
      setContent((prev) => (prev ? `${prev} ${transcript}` : transcript));
    });
  };

  const currentModel = AVAILABLE_MODELS.find((m) => m.id === selectedModel) || AVAILABLE_MODELS[0];

  return (
    <div className="p-3 md:p-4 border-t border-slate-800/80 bg-slate-950/80 backdrop-blur-xl relative">
      <div className="max-w-4xl mx-auto space-y-2">
        {/* Attachment Previews */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-2">
            {attachments.map((att, idx) => (
              <div
                key={idx}
                className="relative group w-16 h-16 rounded-xl overflow-hidden border border-slate-700 bg-slate-900 shadow-md"
              >
                <img src={att.url} alt="upload preview" className="w-full h-full object-cover" />
                <button
                  onClick={() => removeAttachment(idx)}
                  className="absolute top-1 right-1 p-0.5 rounded-full bg-black/70 text-white hover:bg-rose-600 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input Bar Shell */}
        <div
          className={`relative rounded-2xl border transition-all duration-200 shadow-xl ${
            theme === 'dark'
              ? 'bg-slate-900/90 border-slate-800 focus-within:border-indigo-500/80 focus-within:ring-2 focus-within:ring-indigo-500/20'
              : 'bg-white border-slate-300 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20'
          }`}
        >
          {/* Text Area Input */}
          <textarea
            ref={textareaRef}
            rows={1}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything, attach image, or press mic to talk..."
            className={`w-full px-4 pt-3.5 pb-2 text-xs md:text-sm bg-transparent border-none focus:outline-none focus:ring-0 resize-none font-sans ${
              theme === 'dark' ? 'text-slate-100 placeholder:text-slate-500' : 'text-slate-900 placeholder:text-slate-400'
            }`}
          />

          {/* Bottom Controls Bar inside Input */}
          <div className="flex items-center justify-between px-3 pb-2.5 pt-1 border-t border-slate-800/40">
            {/* Model Picker & File Button */}
            <div className="flex items-center gap-1.5">
              {/* Model Picker Button */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowModelPicker((prev) => !prev)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-[11px] font-medium border border-slate-700/60 transition-colors"
                >
                  <Sparkles className="w-3 h-3 text-indigo-400" />
                  <span>{currentModel.name}</span>
                  <ChevronUp className={`w-3 h-3 transition-transform ${showModelPicker ? 'rotate-180' : ''}`} />
                </button>

                {/* Model Selector Dropdown Menu */}
                {showModelPicker && (
                  <div className="absolute bottom-full left-0 mb-2 w-64 p-1.5 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl z-50 space-y-1">
                    <div className="px-2 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Select Gemini Model
                    </div>
                    {AVAILABLE_MODELS.map((model) => (
                      <button
                        key={model.id}
                        type="button"
                        onClick={() => {
                          onSelectModel(model.id);
                          setShowModelPicker(false);
                        }}
                        className={`w-full text-left p-2 rounded-xl text-xs flex flex-col transition-colors ${
                          selectedModel === model.id
                            ? 'bg-indigo-600/20 border border-indigo-500/40 text-indigo-300'
                            : 'hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between font-semibold">
                          <span>{model.name}</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                            {model.badge}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 mt-0.5">{model.description}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Image Upload Button */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 transition-colors"
                title="Attach image"
              >
                <ImageIcon className="w-4 h-4" />
              </button>

              {/* Speech-to-Text Button */}
              <button
                type="button"
                onClick={handleVoiceToggle}
                className={`p-1.5 rounded-lg transition-colors ${
                  isListening
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
                }`}
                title={isListening ? 'Listening...' : 'Voice Input'}
              >
                {isListening ? <MicOff className="w-4 h-4 text-rose-400" /> : <Mic className="w-4 h-4" />}
              </button>
            </div>

            {/* Submit Send Button */}
            <button
              type="button"
              onClick={handleSend}
              disabled={(!content.trim() && attachments.length === 0) || isGenerating}
              className="p-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white disabled:opacity-40 shadow-md shadow-indigo-600/20 transition-all duration-200 active:scale-95"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Disclaimer */}
        <p className="text-[10px] text-center text-slate-500 pt-1">
          Gemini AI can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
};
