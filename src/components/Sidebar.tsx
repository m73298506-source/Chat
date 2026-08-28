import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  MessageSquare,
  Trash2,
  Edit2,
  Check,
  X,
  Sparkles,
  Moon,
  Sun,
  Key,
  Sliders,
} from 'lucide-react';
import { ChatSession } from '../hooks/useChatManager';

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  onClearAll: () => void;
  onRenameSession: (id: string, newTitle: string) => void;
  isOpen: boolean;
  onToggleOpen: () => void;
  onOpenApiKeyModal: () => void;
  onOpenSystemPromptModal: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  hasApiKey: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onClearAll,
  onRenameSession,
  isOpen,
  onToggleOpen,
  onOpenApiKeyModal,
  onOpenSystemPromptModal,
  theme,
  onToggleTheme,
  hasApiKey,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const startRename = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(id);
    setEditTitle(currentTitle);
  };

  const saveRename = (id: string, e: React.MouseEvent | React.FormEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (editTitle.trim()) {
      onRenameSession(id, editTitle);
    }
    setEditingId(null);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onToggleOpen}
        />
      )}

      {/* Sidebar Container */}
      <motion.aside
        className={`fixed top-0 left-0 bottom-0 z-50 w-72 h-full flex flex-col border-r lg:static lg:translate-x-0 lg:opacity-100 ${
          isOpen ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0 lg:translate-x-0 lg:opacity-100'
        } ${
          theme === 'dark'
            ? 'bg-slate-900/95 border-slate-800 text-slate-200'
            : 'bg-white/95 border-slate-200 text-slate-800'
        } backdrop-blur-xl shadow-2xl transition-colors duration-200`}
      >
        {/* Header / Brand */}
        <div className="p-4 flex items-center justify-between border-b border-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-sky-400 p-0.5 shadow-glow-purple flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
              </div>
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight gradient-text">
                Gemini AI
              </h1>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Studio Pro
              </span>
            </div>
          </div>

          <button
            onClick={onToggleOpen}
            className="p-2 rounded-lg hover:bg-slate-800/60 text-slate-400 hover:text-slate-200 transition-colors lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Button: New Chat */}
        <div className="p-3">
          <button
            onClick={onNewChat}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium text-sm shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all duration-200 flex items-center justify-center gap-2 group active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
            <span>New Chat</span>
          </button>
        </div>

        {/* Session List */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          <div className="flex items-center justify-between px-3 py-1.5 text-xs font-semibold text-slate-400 tracking-wider uppercase">
            <span>Recent Chats</span>
            {sessions.length > 1 && (
              <button
                onClick={onClearAll}
                className="hover:text-rose-400 transition-colors text-[11px] font-normal normal-case flex items-center gap-1"
                title="Clear all chats"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear All</span>
              </button>
            )}
          </div>

          <AnimatePresence>
            {sessions.map(session => {
              const isActive = session.id === activeSessionId;
              const isEditing = editingId === session.id;

              return (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  onClick={() => onSelectSession(session.id)}
                  className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer text-xs font-medium transition-all duration-150 ${
                    isActive
                      ? theme === 'dark'
                        ? 'bg-gradient-to-r from-indigo-600/20 to-purple-600/20 text-indigo-300 border border-indigo-500/30'
                        : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                      : theme === 'dark'
                      ? 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <MessageSquare className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />

                  {isEditing ? (
                    <form onSubmit={(e) => saveRename(session.id, e)} className="flex-1 flex items-center gap-1">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        autoFocus
                        className="w-full bg-slate-950/80 border border-indigo-500 rounded px-2 py-1 text-xs text-slate-100 focus:outline-none"
                      />
                      <button type="submit" className="p-1 hover:text-green-400">
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  ) : (
                    <span className="truncate flex-1">{session.title}</span>
                  )}

                  {!isEditing && (
                    <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                      <button
                        onClick={(e) => startRename(session.id, session.title, e)}
                        className="p-1 hover:text-slate-200 text-slate-400 transition-colors"
                        title="Rename"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteSession(session.id);
                        }}
                        className="p-1 hover:text-rose-400 text-slate-400 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Footer / Settings */}
        <div className="p-3 border-t border-slate-800/50 space-y-1">
          {/* API Key Modal Button */}
          <button
            onClick={onOpenApiKeyModal}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              !hasApiKey
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30 animate-pulse'
                : 'hover:bg-slate-800/50 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-amber-400" />
              <span>Gemini API Key</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md ${hasApiKey ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/20 text-amber-300'}`}>
              {hasApiKey ? 'Configured' : 'Set Key'}
            </span>
          </button>

          {/* System Persona Button */}
          <button
            onClick={onOpenSystemPromptModal}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 transition-colors"
          >
            <Sliders className="w-4 h-4 text-indigo-400" />
            <span>AI System Instructions</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 transition-colors"
          >
            <div className="flex items-center gap-2">
              {theme === 'dark' ? <Moon className="w-4 h-4 text-sky-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
              <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
            </div>
            <span className="text-[10px] text-slate-500 capitalize">{theme}</span>
          </button>
        </div>
      </motion.aside>
    </>
  );
};
