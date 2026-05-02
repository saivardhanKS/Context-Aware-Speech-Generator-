import React, { useState, useEffect, useRef } from 'react'
import { 
  Play, 
  Pause, 
  Square, 
  RotateCcw, 
  Sparkles, 
  Mic2, 
  Settings, 
  Globe,
  HelpCircle,
  Key,
  ShieldCheck,
  Zap,
  Cpu,
  BarChart2,
  Home
} from 'lucide-react'
import { speechManager, audioRecorder } from './speechLogic'
import { createAIGenerator } from './aiLogic'
import Metrics from './Metrics'
import './index.css'

function App() {
  const [prompt, setPrompt] = useState('')
  const [generatedText, setGeneratedText] = useState('')
  const [provider, setProvider] = useState(() => localStorage.getItem('ai_provider') || 'gemini')
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(`api_key_${provider}`) || '')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [interimPrompt, setInterimPrompt] = useState('')
  const [activeWordIndex, setActiveWordIndex] = useState(-1)
  const [voices, setVoices] = useState([])
  const [selectedVoice, setSelectedVoice] = useState(null)
  const [pitch, setPitch] = useState(1)
  const [rate, setRate] = useState(1)
  const [mode, setMode] = useState('direct') // 'direct' or 'ai'
  const [currentView, setCurrentView] = useState('generator') // 'generator' or 'metrics'
  const [selectedModel, setSelectedModel] = useState(() => {
    if (provider === 'gemini') return 'gemini-1.5-flash'
    if (provider === 'groq') return 'llama-3.1-8b-instant'
    if (provider === 'huggingface') return 'mistralai/Mistral-7B-Instruct-v0.3'
    return 'gemini-1.5-flash'
  })

  const voicesRef = useRef([])

  useEffect(() => {
    // Initial voices load
    const loadVoices = () => {
      const v = speechManager.getVoices()
      setVoices(v)
      if (v.length > 0 && !selectedVoice) {
        const defaultVoice = v.find(v => v.default) || v[0]
        setSelectedVoice(defaultVoice)
      }
    }

    loadVoices()
    window.speechSynthesis.onvoiceschanged = loadVoices

    speechManager.onWordBoundary = (index) => setActiveWordIndex(index)
    speechManager.onEnd = () => {
      setIsSpeaking(false)
      setIsPaused(false)
      setActiveWordIndex(-1)
    }
    speechManager.onStart = () => {
      setIsSpeaking(true)
      setIsPaused(false)
    }
    speechManager.onError = (err) => {
      console.error('Speech error:', err)
      setIsSpeaking(false)
      setIsPaused(false)
    }

    // Audio Recorder Setup
    audioRecorder.onStart = () => {
      setIsListening(true)
      speechManager.playFeedback('start')
    }

    audioRecorder.onStop = async (blob) => {
      setIsListening(false)
      speechManager.playFeedback('stop')
      
      // Call AI Transcription
      const groqKey = localStorage.getItem('api_key_groq')
      if (!groqKey) {
        alert("Transcription requires a Groq API Key. Please switch to Groq temporarily to save an API key.")
        return
      }

      setIsTranscribing(true)
      try {
        const gen = createAIGenerator('groq', groqKey)
        const text = await gen.transcribeAudio(blob, groqKey)
        if (text) {
          setPrompt(prev => (prev ? prev + ' ' : '') + text.trim())
        }
      } catch (err) {
        console.error("Transcription failed:", err)
        alert("Transcription failed: " + err.message)
      } finally {
        setIsTranscribing(false)
      }
    }

    audioRecorder.onError = (err) => {
      console.error('Recorder error:', err)
      setIsListening(false)
      alert("Microphone error. Please ensure you've allowed access.")
    }

    return () => {
      speechManager.stop()
      audioRecorder.stop()
    }
  }, [])

  // Update logic when provider changes
  useEffect(() => {
    const savedKey = localStorage.getItem(`api_key_${provider}`) || ''
    setApiKey(savedKey)
    
    // Set default models for each provider
    if (provider === 'gemini') setSelectedModel('gemini-1.5-flash')
    else if (provider === 'groq') setSelectedModel('llama-3.1-8b-instant')
    else if (provider === 'huggingface') setSelectedModel('mistralai/Mistral-7B-Instruct-v0.3')
    
    localStorage.setItem('ai_provider', provider)
  }, [provider])

  const handleGenerate = async () => {
    if (mode === 'direct') {
      setGeneratedText(prompt)
      return
    }

    if (!apiKey) {
      alert(`Please enter your ${provider.charAt(0).toUpperCase() + provider.slice(1)} API key.`)
      return
    }

    setIsGenerating(true)
    try {
      const gen = createAIGenerator(provider, apiKey, selectedModel)
      const text = await gen.generateText(prompt)
      setGeneratedText(text.trim())
    } catch (err) {
      alert(`Error generating text (${provider}): ` + err.message)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSpeak = () => {
    if (!generatedText) return
    if (isPaused) {
      speechManager.resume()
      setIsPaused(false)
      return
    }
    speechManager.speak(generatedText, {
      voice: selectedVoice,
      pitch,
      rate
    })
  }

  const handlePause = () => {
    speechManager.pause()
    setIsPaused(true)
  }

  const handleStop = () => {
    speechManager.stop()
    setIsSpeaking(false)
    setIsPaused(false)
    setActiveWordIndex(-1)
  }

  const saveApiKey = (key) => {
    setApiKey(key)
    localStorage.setItem(`api_key_${provider}`, key)
  }

  const toggleListening = () => {
    if (isListening) {
      audioRecorder.stop()
    } else {
      audioRecorder.start()
    }
  }

  const words = generatedText ? generatedText.split(/\s+/) : []

  return (
    <div style={{width: '100%', maxWidth: '800px', margin: '0 auto'}}>
      
      {/* Navigation Tabs */}
      <div style={{display: 'flex', gap: '1rem', marginBottom: '1.5rem', justifyContent: 'center'}}>
        <button 
          className={currentView === 'generator' ? 'secondary active' : 'secondary'} 
          style={currentView === 'generator' ? {background: 'rgba(56, 189, 248, 0.2)', border: '1px solid var(--primary)'} : {}}
          onClick={() => setCurrentView('generator')}
        >
          <Home size={18} /> Generator
        </button>
        <button 
          className={currentView === 'metrics' ? 'secondary active' : 'secondary'} 
          style={currentView === 'metrics' ? {background: 'rgba(56, 189, 248, 0.2)', border: '1px solid var(--primary)'} : {}}
          onClick={() => setCurrentView('metrics')}
        >
          <BarChart2 size={18} /> Performance Metrics
        </button>
      </div>

      {currentView === 'metrics' ? (
        <Metrics />
      ) : (
        <div className="glass-card">
          <h1>VoxAura <Sparkles size={32} style={{verticalAlign: 'middle', color: 'var(--primary)'}} /></h1>
          <p className="subtitle">Multimodal Speech Intelligence</p>

          {/* Mode Switches */}
      <div style={{display: 'flex', gap: '0.5rem', marginBottom: '2rem', background: 'rgba(15, 23, 42, 0.5)', padding: '0.4rem', borderRadius: '12px'}}>
        <button 
          className={mode === 'direct' ? 'secondary active' : 'secondary'} 
          style={mode === 'direct' ? {background: 'rgba(56, 189, 248, 0.2)', border: '1px solid var(--primary)'} : {}}
          onClick={() => setMode('direct')}
        >
          <Mic2 size={18} /> Direct Echo (Free)
        </button>
        <button 
          className={mode === 'ai' ? 'secondary active' : 'secondary'} 
          style={mode === 'ai' ? {background: 'rgba(56, 189, 248, 0.2)', border: '1px solid var(--primary)'} : {}}
          onClick={() => setMode('ai')}
        >
          <ShieldCheck size={18} /> AI Generator (Free Key)
        </button>
      </div>

      {/* Provider Selection */}
      {mode === 'ai' && (
        <div style={{marginBottom: '2rem'}}>
          <label style={{color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '0.5rem', display: 'block'}}>Choose AI Provider</label>
          <div style={{display: 'flex', gap: '0.5rem'}}>
            <button 
              className={provider === 'gemini' ? 'secondary active' : 'secondary'} 
              style={provider === 'gemini' ? {border: '1px solid var(--primary)', flex: 1} : {flex: 1}}
              onClick={() => setProvider('gemini')}
            >
              Google
            </button>
            <button 
              className={provider === 'groq' ? 'secondary active' : 'secondary'} 
              style={provider === 'groq' ? {border: '1px solid var(--primary)', flex: 1} : {flex: 1}}
              onClick={() => setProvider('groq')}
            >
              Groq (Fast)
            </button>
            <button 
              className={provider === 'huggingface' ? 'secondary active' : 'secondary'} 
              style={provider === 'huggingface' ? {border: '1px solid var(--primary)', flex: 1} : {flex: 1}}
              onClick={() => setProvider('huggingface')}
            >
              Hu. Face
            </button>
          </div>

          <div className="input-group" style={{background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '12px', marginTop: '1rem', border: '1px dashed var(--border)' }}>
            <label style={{fontSize: '0.7rem'}}>{provider.toUpperCase()} API Key</label>
            <input 
              type="password" 
              placeholder={`Enter your free ${provider} key...`} 
              value={apiKey}
              onChange={(e) => saveApiKey(e.target.value)}
              style={{width: '100%', padding: '0.8rem', borderRadius: '8px', background: '#0f172a', color: 'white', border: '1px solid var(--border)'}}
            />
            {provider === 'gemini' && <p style={{fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.5rem'}}>Get free key: <a href="https://aistudio.google.com/app/apikey" target="_blank" style={{color: 'var(--primary)'}}>Google AI Studio</a></p>}
            {provider === 'groq' && <p style={{fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.5rem'}}>Get free key: <a href="https://console.groq.com/keys" target="_blank" style={{color: 'var(--primary)'}}>Groq Cloud</a></p>}
            {provider === 'huggingface' && <p style={{fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.5rem'}}>Get free key: <a href="https://huggingface.co/settings/tokens" target="_blank" style={{color: 'var(--primary)'}}>HF Settings</a></p>}
            
            <div style={{marginTop: '0.75rem'}}>
              <label style={{fontSize: '0.7rem'}}>Select Model</label>
              <select 
                value={selectedModel} 
                onChange={(e) => setSelectedModel(e.target.value)}
                style={{width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#0f172a', color: 'white', border: '1px solid var(--border)', fontSize: '0.8rem'}}
              >
                {provider === 'gemini' && (
                  <>
                    <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                    <option value="gemini-1.0-pro">Gemini 1.0 Pro</option>
                  </>
                )}
                {provider === 'groq' && (
                  <>
                    <option value="llama-3.1-8b-instant">Llama 3.1 8B (Fast)</option>
                    <option value="llama-3.3-70b-versatile">Llama 3.3 70B (Versatile)</option>
                  </>
                )}
                {provider === 'huggingface' && (
                  <>
                    <option value="mistralai/Mistral-7B-Instruct-v0.3">Mistral 7B v0.3</option>
                    <option value="meta-llama/Llama-3-8b-chat-hf">Llama 3 8B Chat</option>
                  </>
                )}
              </select>
            </div>
          </div>
        </div>
      )}

      <div className="input-group">
        <label htmlFor="prompt-input">Enter Prompt</label>
        <div className="input-container">
          <textarea 
            id="prompt-input"
            placeholder={mode === 'direct' ? "Type text to speak directly..." : "Briefly describe the speech you want AI to generate..."}
            value={isListening ? prompt + (interimPrompt ? (prompt ? ' ' : '') + interimPrompt : '') : prompt}
            onChange={(e) => !isListening && !isTranscribing && setPrompt(e.target.value)}
            aria-describedby="voice-hint"
            readOnly={isListening || isTranscribing}
          />
          <button 
            type="button"
            className={`mic-button ${isListening ? 'active' : ''} ${isTranscribing ? 'transcribing' : ''}`}
            onClick={toggleListening}
            disabled={isTranscribing}
            title={isListening ? "Stop Recording" : "Record with Voice"}
            aria-label={isListening ? "Stop recording voice prompt" : "Start recording voice prompt"}
          >
            {isTranscribing ? <RotateCcw className="spinning" size={24} /> : <Mic2 size={24} />}
          </button>
        </div>
        <span id="voice-hint" className="accessibility-hint">
          {isTranscribing ? (
            <span style={{color: 'var(--primary)'}}>Transcribing your voice... <span className="loading-pulse"></span></span>
          ) : (
            isListening ? "Listening... Click to stop." : "Click the microphone to speak your prompt."
          )}
        </span>
        
        <div aria-live="polite" className="sr-only">
          {isListening ? "Microphone active. Recording your voice." : ""}
          {isTranscribing ? "Transcribing voice to text." : ""}
          {isSpeaking ? "Speaking generated text." : ""}
        </div>

        <button 
          className="primary" 
          onClick={handleGenerate} 
          disabled={isGenerating || !prompt || isTranscribing}
          style={{marginTop: '1rem'}}
        >
          {isGenerating ? (
            <>Generating... <span className="loading-pulse"></span></>
          ) : (
            <> {mode === 'direct' ? 'Load for Speech' : 'AI Generate'} <Zap size={18} /></>
          )}
        </button>
      </div>

      {generatedText && (
        <div className="generated-text-container">
          <label>Ready to Speak</label>
          <div style={{fontSize: '1.2rem', lineHeight: '1.8', color: 'var(--text)'}}>
            {words.map((word, i) => (
              <span key={i} className={`word ${i === activeWordIndex ? 'active' : ''}`}>
                {word} 
              </span>
            ))}
          </div>

          <div className="controls-row" style={{marginTop: '2rem'}}>
            <div className="control-item">
              <label><Settings size={14} /> Voice</label>
              <select value={selectedVoice?.name || ''} onChange={(e) => setSelectedVoice(voices.find(v => v.name === e.target.value))}>
                {voices.map(v => <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>)}
              </select>
            </div>
            <div className="control-item" style={{display: 'flex', gap: '1rem'}}>
              <div style={{flex: 1}}><label>Pitch</label><input type="range" min="0.5" max="2" step="0.1" value={pitch} onChange={(e) => setPitch(parseFloat(e.target.value))} /></div>
              <div style={{flex: 1}}><label>Speed</label><input type="range" min="0.5" max="2" step="0.1" value={rate} onChange={(e) => setRate(parseFloat(e.target.value))} /></div>
            </div>
          </div>

          <div className="button-group">
            {!isSpeaking || isPaused ? (
              <button className="primary" onClick={handleSpeak}><Play size={20} /> Play</button>
            ) : (
              <button className="secondary" onClick={handlePause}><Pause size={20} /> Pause</button>
            )}
            <button className="secondary" onClick={handleStop} disabled={!isSpeaking && !isPaused}><Square size={20} /> Stop</button>
          </div>
        </div>
      )}
    </div>
    )}
    </div>
  )
}

export default App
