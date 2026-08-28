import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Key,
  Sliders,
  AlertTriangle,
  Bot,
} from 'lucide-react';
import { useChatManager } from './hooks/useChatManager';
import { Sidebar } from './components/Sidebar';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { QuickPrompts } from './components/QuickPrompts';
import { ApiKeyModal } from './components/ApiKeyModal';
import { SystemPromptModal } from './components/SystemPromptModal';

export const App: React.FC = () => {
  const {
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
  } = useChatManager();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [isSystemPromptModalOpen, setIsSystemPromptModalOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeSession?.messages, isGenerating]);

  const hasApiKey = Boolean(apiKey && apiKey.trim().length > 0);

  return (
    <div className={`flex h-screen w-screen overflow-hidden ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'}`}>
      {/* Sidebar Navigation */}
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={(id) => {
          selectSession(id);
          setIsSidebarOpen(false);
        }}
        onNewChat={() => {
          createNewSession();
          setIsSidebarOpen(false);
        }}
        onDeleteSession={deleteSession}
        onClearAll={clearAllSessions}
        onRenameSession={renameSession}
        isOpen={isSidebarOpen}
        onToggleOpen={() => setIsSidebarOpen((prev) => !prev)}
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
        onOpenSystemPromptModal={() => setIsSystemPromptModalOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
        hasApiKey={hasApiKey}
      />

      {/* Main View Area */}
      <div className="flex-1 flex flex-col h-full min-w-0 relative">
        {/* Header Bar */}
        <header className="h-16 border-b border-slate-800/80 px-4 flex items-center justify-between bg-slate-900/60 backdrop-blur-md z-30 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors lg:hidden"
              title="Toggle sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 truncate">
              <Bot className="w-5 h-5 text-indigo-400 shrink-0" />
              <h2 className="font-semibold text-sm truncate">
                {activeSession?.title || 'New Chat'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* System Instructions Shortcut */}
            <button
              onClick={() => setIsSystemPromptModalOpen(true)}
              className="p-2 rounded-xl text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition-colors"
              title="System Instructions"
            >
              <Sliders className="w-4 h-4" />
            </button>

            {/* API Key Shortcut Button */}
            <button
              onClick={() => setIsApiKeyModalOpen(true)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                !hasApiKey
                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30 animate-pulse'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60'
              }`}
            >
              <Key className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">{hasApiKey ? 'API Key Set' : 'Add API Key'}</span>
            </button>
          </div>
        </header>

        {/* Missing API Key Alert Banner */}
        {!hasApiKey && (
          <div className="bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-amber-500/20 border-b border-amber-500/30 px-4 py-2.5 flex items-center justify-between text-xs text-amber-300 shrink-0">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>Please enter your Gemini API Key to enable responses.</span>
            </div>
            <button
              onClick={() => setIsApiKeyModalOpen(true)}
              className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 transition-colors shadow-sm"
            >
              Enter Key
            </button>
          </div>
        )}

        {/* Chat Messages / Quick Prompts Scroll Container */}
        <div className="flex-1 overflow-y-auto flex flex-col justify-between">
          {!activeSession || activeSession.messages.length === 0 ? (
            <QuickPrompts onSelectPrompt={(pText) => sendMessage(pText)} />
          ) : (
            <div className="divide-y divide-slate-800/40">
              {activeSession.messages.map((message, idx) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  isLastAssistantMessage={
                    idx === activeSession.messages.length - 1 && message.role === 'assistant'
                  }
                  onRegenerate={regenerateLastResponse}
                  onSpeak={speakMessage}
                  isSpeaking={speakingMessageId === message.id}
                  theme={theme}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Floating Input Component */}
        <ChatInput
          onSendMessage={sendMessage}
          isGenerating={isGenerating}
          selectedModel={selectedModel}
          onSelectModel={setSelectedModel}
          onStartVoiceInput={startVoiceInput}
          isListening={isListening}
          theme={theme}
        />
      </div>

      {/* Settings & Key Modals */}
      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={setApiKey}
      />

      <SystemPromptModal
        isOpen={isSystemPromptModalOpen}
        onClose={() => setIsSystemPromptModalOpen(false)}
        systemPrompt={systemPrompt}
        onSaveSystemPrompt={setSystemPrompt}
      />
    </div>
  );
};

export default App;
