# Gemini AI Studio - Premium AI Assistant Chatbot

An advanced, fully responsive AI Chatbot web application powered by **Google Gemini Free API Keys** (`gemini-2.0-flash`, `gemini-1.5-flash`, `gemini-1.5-pro`). Built with React, TypeScript, Vite, Tailwind CSS, and Framer Motion.

![Gemini AI Studio Verification](/home/jules/verification/screenshots/verification.png)

---

## ✨ Features

- ⚡ **Real-Time Streaming Responses:** Smooth chunk-by-chunk AI responses with loading state indicators.
- 🔑 **API Key Management:** Easily configure and validate your Gemini API key from Google AI Studio. Stored securely in `localStorage`.
- 🤖 **Multiple Model Support:** Switch seamlessly between `Gemini 2.0 Flash`, `Gemini 1.5 Flash`, and `Gemini 1.5 Pro`.
- 🖼️ **Multimodal Capabilities:** Attach images (JPEG, PNG, WebP) for AI visual reasoning and image analysis.
- 🗣️ **Voice Input & Text-to-Speech:** Speech-to-Text voice recognition and Text-to-Speech read-aloud support.
- 🎨 **Markdown & Code Highlighting:** High-contrast syntax highlighting with single-click "Copy Code" buttons.
- 🎭 **Custom AI Persona Instructions:** Choose preset system prompts (Senior Engineer, Creative Writer, Concise) or write custom instructions.
- 💬 **Multiple Chat Sessions:** Create, switch, rename, and clear chat sessions stored locally in your browser.
- 🌙 **Dark & Light Themes:** Premium glassmorphic interface with dark/light mode toggle.
- 📱 **Fully Responsive Design:** Optimized for mobile, tablet, and desktop viewports with animated sidebars.

---

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Start the local development server:

```bash
npm run dev
```

3. Open your browser at `http://localhost:5173`.

4. Enter your free **Gemini API Key** in the settings modal. You can get a free key from [Google AI Studio](https://aistudio.google.com/app/apikey).

---

## 🧪 Testing

Run unit tests with Vitest:

```bash
npm test
```

Build the production bundle:

```bash
npm run build
```
