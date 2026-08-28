import React from 'react';
import { motion } from 'framer-motion';
import {
  Code,
  Sparkles,
  Lightbulb,
  Compass,
  GraduationCap,
} from 'lucide-react';

interface QuickPromptsProps {
  onSelectPrompt: (promptText: string) => void;
}

const SAMPLE_PROMPTS = [
  {
    icon: Code,
    title: 'Code & Refactor',
    description: 'Write a React custom hook for debouncing search input with TypeScript.',
    prompt: 'Write a React custom hook for debouncing search input with TypeScript and explain how it works.',
    color: 'from-blue-500/20 to-indigo-500/20 text-blue-400 border-blue-500/30',
  },
  {
    icon: Lightbulb,
    title: 'Brainstorm Ideas',
    description: '10 creative startup ideas leveraging AI and Web Browser APIs.',
    prompt: 'Brainstorm 10 creative startup ideas that combine generative AI and modern browser Web APIs.',
    color: 'from-amber-500/20 to-orange-500/20 text-amber-400 border-amber-500/30',
  },
  {
    icon: Compass,
    title: 'Explore & Explain',
    description: 'Explain Quantum Computing in simple terms using everyday analogies.',
    prompt: 'Explain how Quantum Computing works in simple terms using fun analogies for high school students.',
    color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30',
  },
  {
    icon: GraduationCap,
    title: 'Learning Guide',
    description: 'Structured 30-day roadmap to master Full-Stack Web Development.',
    prompt: 'Create a practical 30-day learning roadmap to master Full-Stack Web Development with React and Node.js.',
    color: 'from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30',
  },
];

export const QuickPrompts: React.FC<QuickPromptsProps> = ({ onSelectPrompt }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-3xl mx-auto space-y-8 my-auto">
      {/* Glow Center Badge */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="space-y-3"
      >
        <div className="w-16 h-16 mx-auto rounded-3xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-sky-400 p-0.5 shadow-glow-purple flex items-center justify-center">
          <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight gradient-text">
          How can I help you today?
        </h2>
        <p className="text-xs md:text-sm text-slate-400 max-w-md mx-auto">
          Choose a suggestion below or type your prompt to start an intelligent conversation with Gemini.
        </p>
      </motion.div>

      {/* Grid Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full">
        {SAMPLE_PROMPTS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.08 }}
              onClick={() => onSelectPrompt(item.prompt)}
              className="group text-left p-4 rounded-2xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all duration-200 shadow-lg hover:shadow-indigo-500/5 active:scale-[0.99] flex flex-col justify-between"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={`p-2 rounded-xl bg-gradient-to-br border ${item.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="font-semibold text-xs text-slate-200 group-hover:text-indigo-300 transition-colors">
                  {item.title}
                </span>
              </div>
              <p className="text-xs text-slate-400 line-clamp-2">{item.description}</p>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
