export class SpeechManager {
  constructor() {
    this.synth = window.speechSynthesis;
    this.voices = [];
    this.utterance = null;
    this.onWordBoundary = null;
    this.onEnd = null;
    this.onError = null;
    this.onStart = null;
    
    // Load voices
    this._loadVoices();
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = () => this._loadVoices();
    }
  }

  _loadVoices() {
    this.voices = this.synth.getVoices();
  }

  getVoices() {
    // Filter common high-quality voices or just return all
    return this.voices.sort((a, b) => a.name.localeCompare(b.name));
  }

  speak(text, { voice, pitch = 1, rate = 1 }) {
    this.stop();

    this.utterance = new SpeechSynthesisUtterance(text);
    if (voice) this.utterance.voice = voice;
    this.utterance.pitch = pitch;
    this.utterance.rate = rate;

    this.utterance.onboundary = (event) => {
      if (this.onWordBoundary && event.name === 'word') {
        // Find the word index by character offset
        const startIndex = event.charIndex;
        // Find the end of the word
        const nextSpace = text.indexOf(' ', startIndex);
        const wordLength = nextSpace !== -1 ? nextSpace - startIndex : text.length - startIndex;
        
        // Count words before this one
        const wordsBefore = text.substring(0, startIndex).trim().split(/\s+/).filter(x => x).length;
        this.onWordBoundary(wordsBefore);
      }
    };

    this.utterance.onstart = () => {
      if (this.onStart) this.onStart();
    };

    this.utterance.onend = () => {
      if (this.onEnd) this.onEnd();
    };

    this.utterance.onerror = (err) => {
      if (this.onError) this.onError(err);
    };

    this.synth.speak(this.utterance);
  }

  pause() {
    this.synth.pause();
  }

  resume() {
    this.synth.resume();
  }

  stop() {
    this.synth.cancel();
  }

  isSpeaking() {
    return this.synth.speaking;
  }

  isPaused() {
    return this.synth.paused;
  }

  // Audio feedback for accessibility
  playFeedback(type = 'start') {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    if (type === 'start') {
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // High beep
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    } else {
      oscillator.frequency.setValueAtTime(440, audioCtx.currentTime); // Low beep
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    }

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.1);
  }
}

export class AudioRecorder {
  constructor() {
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.onStop = null;
    this.onStart = null;
    this.onError = null;
    this.stream = null;
  }

  async start() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(this.stream);
      this.audioChunks = [];

      this.mediaRecorder.ondataavailable = (event) => {
        this.audioChunks.push(event.data);
      };

      this.mediaRecorder.onstart = () => {
        if (this.onStart) this.onStart();
      };

      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
        if (this.onStop) this.onStop(audioBlob);
        
        // Stop all tracks to release microphone
        this.stream.getTracks().forEach(track => track.stop());
      };

      this.mediaRecorder.onerror = (err) => {
        if (this.onError) this.onError(err);
      };

      this.mediaRecorder.start();
    } catch (err) {
      console.error("Microphone access error:", err);
      if (this.onError) this.onError(err);
    }
  }

  stop() {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
  }
}

export const speechManager = new SpeechManager();
export const audioRecorder = new AudioRecorder();
