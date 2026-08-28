import React, { useState } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import {
  User,
  Sparkles,
  Copy,
  Check,
  Volume2,
  VolumeX,
  RotateCw,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { Message } from '../hooks/useChatManager';

interface ChatMessageProps {
  message: Message;
  isLastAssistantMessage: boolean;
  onRegenerate?: () => void;
  onSpeak?: (id: string, text: string) => void;
  isSpeaking?: boolean;
  theme: 'dark' | 'light';
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  isLastAssistantMessage,
  onRegenerate,
  onSpeak,
  isSpeaking = false,
  theme,
}) => {
  const [copied, setCopied] = useState(false);
  const [copiedCodeIndex, setCopiedCodeIndex] = useState<number | null>(null);

  const isUser = message.role === 'user';

  const copyToClipboard = (text: string, codeIndex?: number) => {
    navigator.clipboard.writeText(text);
    if (codeIndex !== undefined) {
      setCopiedCodeIndex(codeIndex);
      setTimeout(() => setCopiedCodeIndex(null), 2000);
    } else {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={`py-5 px-4 md:px-8 transition-colors ${
        isUser
          ? theme === 'dark'
            ? 'bg-slate-900/40'
            : 'bg-slate-50'
          : theme === 'dark'
          ? 'bg-slate-950'
          : 'bg-white'
      }`}
    >
      <div className="max-w-4xl mx-auto flex gap-4 md:gap-6">
        {/* Avatar */}
        <div className="shrink-0 pt-0.5">
          {isUser ? (
            <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-semibold text-xs shadow-sm">
              <User className="w-4 h-4" />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-sky-400 p-0.5 shadow-glow-purple flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
              </div>
            </div>
          )}
        </div>

        {/* Message Content Body */}
        <div className="flex-1 space-y-3 min-w-0">
          {/* Header Name & Timestamp */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-xs text-slate-200">
                {isUser ? 'You' : 'Gemini AI'}
              </span>
              <span className="text-[10px] text-slate-500">
                {new Date(message.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>

            {/* Action Bar */}
            <div className="flex items-center gap-1 opacity-80 hover:opacity-100 transition-opacity">
              {/* Text-to-speech */}
              {onSpeak && message.content && (
                <button
                  onClick={() => onSpeak(message.id, message.content)}
                  className={`p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors ${
                    isSpeaking ? 'text-indigo-400 bg-indigo-500/10' : ''
                  }`}
                  title={isSpeaking ? 'Stop speaking' : 'Read aloud'}
                >
                  {isSpeaking ? (
                    <VolumeX className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                </button>
              )}

              {/* Copy Full Message */}
              {message.content && (
                <button
                  onClick={() => copyToClipboard(message.content)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                  title="Copy response"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              )}

              {/* Regenerate Button for Assistant */}
              {!isUser && isLastAssistantMessage && onRegenerate && (
                <button
                  onClick={onRegenerate}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                  title="Regenerate response"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Attachments Preview */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {message.attachments.map((att, idx) => (
                <div
                  key={idx}
                  className="relative group rounded-xl overflow-hidden border border-slate-800 bg-slate-900 max-w-xs shadow-md"
                >
                  {att.mimeType.startsWith('image/') ? (
                    <img
                      src={`data:${att.mimeType};base64,${att.data}`}
                      alt="attachment"
                      className="max-h-48 object-cover rounded-xl"
                    />
                  ) : (
                    <div className="p-3 flex items-center gap-2 text-xs text-slate-300">
                      <FileText className="w-4 h-4 text-indigo-400" />
                      <span>Attachment</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Text Content / Markdown */}
          {message.isError ? (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{message.content}</span>
            </div>
          ) : !message.content && !isUser ? (
            /* Streaming Loader Indicator */
            <div className="flex items-center gap-1.5 py-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-ping [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping [animation-delay:0.4s]" />
            </div>
          ) : (
            <div
              className={`prose ${
                theme === 'dark' ? 'prose-invert' : ''
              } prose-slate max-w-none text-xs md:text-sm leading-relaxed overflow-x-auto`}
            >
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    const codeString = String(children).replace(/\n$/, '');
                    const codeIndex = Math.floor(Math.random() * 1000000);

                    return !inline && match ? (
                      <div className="relative my-4 rounded-xl overflow-hidden border border-slate-800 shadow-lg group/code">
                        <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800/80 text-[11px] font-mono text-slate-400">
                          <span>{match[1]}</span>
                          <button
                            onClick={() => copyToClipboard(codeString, codeIndex)}
                            className="flex items-center gap-1 text-slate-400 hover:text-slate-200 transition-colors"
                          >
                            {copiedCodeIndex === codeIndex ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-emerald-400">Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy Code</span>
                              </>
                            )}
                          </button>
                        </div>
                        <SyntaxHighlighter
                          style={theme === 'dark' ? (vscDarkPlus as any) : (vs as any)}
                          language={match[1]}
                          PreTag="div"
                          customStyle={{
                            margin: 0,
                            borderRadius: 0,
                            padding: '1rem',
                            fontSize: '0.8rem',
                            backgroundColor: theme === 'dark' ? '#090d16' : '#f8fafc',
                          }}
                          {...props}
                        >
                          {codeString}
                        </SyntaxHighlighter>
                      </div>
                    ) : (
                      <code
                        className="px-1.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 font-mono text-[0.85em]"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
