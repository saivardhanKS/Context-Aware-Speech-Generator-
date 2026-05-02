import { GoogleGenerativeAI } from "@google/generative-ai";

export class AIGenerator {
  constructor(provider, apiKey, modelName) {
    this.provider = provider;
    this.apiKey = apiKey;
    this.modelName = modelName;
    
    if (provider === 'gemini') {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.model = this.genAI.getGenerativeModel({ model: modelName }, { apiVersion: "v1" });
    }
  }

  async generateText(prompt) {
    if (this.provider === 'gemini') {
      try {
        const result = await this.model.generateContent(prompt);
        const response = await result.response;
        return response.text();
      } catch (error) {
        console.error("Gemini Error:", error);
        throw error;
      }
    }

    if (this.provider === 'groq') {
      try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`
          },
          body: JSON.stringify({
            model: this.modelName || 'llama-3.1-8b-instant',
            messages: [{ role: 'user', content: prompt }]
          })
        });
        const data = await response.json();
        if (data.error) throw new Error(data.error.message);
        return data.choices[0].message.content;
      } catch (error) {
        console.error("Groq Error:", error);
        throw error;
      }
    }

    if (this.provider === 'huggingface') {
      try {
        const response = await fetch(`https://api-inference.huggingface.co/models/${this.modelName || 'mistralai/Mistral-7B-Instruct-v0.3'}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`
          },
          body: JSON.stringify({ inputs: prompt })
        });
        const data = await response.json();
        if (data.error) throw new Error(data.error);
        // HF returns array with summary/text
        return data[0]?.generated_text || data.generated_text || JSON.stringify(data);
      } catch (error) {
        console.error("Hugging Face Error:", error);
        throw error;
      }
    }

    throw new Error("Invalid provider");
  }

  async transcribeAudio(audioBlob, apiKey) {
    // We specifically use Groq for Whisper as it is the most reliable fallback
    const formData = new FormData();
    formData.append('file', audioBlob, 'recording.webm');
    formData.append('model', 'whisper-large-v3-turbo');

    try {
      const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`
        },
        body: formData
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error.message);
      return data.text;
    } catch (error) {
      console.error("Transcription Error:", error);
      throw error;
    }
  }
}

export const createAIGenerator = (provider, apiKey, modelName) => new AIGenerator(provider, apiKey, modelName);
