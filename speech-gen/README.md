# VoxAura - Multimodal AI Speech Generator

**VoxAura** is a premium, web-based AI Text-to-Speech (TTS) and Speech-to-Text (STT) generator designed with accessibility at its core. It allows users to generate high-quality speech from text prompts and vice-versa, utilizing free AI models from Google, Groq, and Hugging Face.

## ✨ Key Features

-   **Glassmorphic Design**: A stunning, modern UI with vibrant colors, smooth gradients, and micro-animations.
-   **Voice-to-Prompt (AI Whisper)**: Record your voice and transcribe it into prompts using Groq's super-fast Whisper API.
-   **Accessibility-First**: 
    -   **Procedural Audio Feedback**: High/low beeps for start/stop recording.
    -   **Screen Reader Optimization**: ARIA-live regions and semantic HTML.
    -   **Aura Highlighting**: Word-by-word visual highlighting during speech playback.
-   **Multi-Provider AI**: 
    -   **Google Gemini**: For intelligent content generation.
    -   **Groq**: For near-instant text and transcription results.
    -   **Hugging Face**: Access to a vast library of open-source models.
-   **Local TTS**: Leverages the browser's high-quality synthesis with pitch and rate controls.

## 🚀 Getting Started

### 1. Prerequisites
-   Node.js (latest LTS recommended)
-   API Keys (Optional but recommended):
    -   [Google AI Studio](https://aistudio.google.com/app/apikey)
    -   [Groq Cloud](https://console.groq.com/keys)
    -   [Hugging Face Tokens](https://huggingface.co/settings/tokens)

### 2. Installation
```powershell
npm install
```

### 3. Run Locally
```powershell
npm run dev
```

## 🎙️ Speech Input Mode
To provide inputs through speaking, simply click the **Microphone icon** next to the prompt area.
-   **High Beep**: Start speaking.
-   **Low Beep**: Stop recording.
-   **Spinning Icon**: The AI is transcribing your voice.

## 🛠️ Built With
-   [React](https://reactjs.org/)
-   [Vite](https://vitejs.dev/)
-   [Lucide React](https://lucide.dev/) (Icons)
-   [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
-   [Native CSS](https://developer.mozilla.org/en-US/docs/Web/CSS)

## 📄 License
MIT
