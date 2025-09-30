// Speech utilities for multilingual support
export class SpeechManager {
  constructor() {
    this.supportedLanguages = {
      'en-US': 'English',
      'hi-IN': 'हिंदी (Hindi)',
      'ml-IN': 'മലയാളം (Malayalam)',
      'ta-IN': 'தமிழ் (Tamil)'
    };
    this.currentLanguage = 'en-US';
    this.recognition = null;
    this.synthesis = window.speechSynthesis;
  }

  // Initialize speech recognition
  initRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = this.currentLanguage;
      return true;
    }
    return false;
  }

  // Set language for speech recognition
  setLanguage(langCode) {
    this.currentLanguage = langCode;
    if (this.recognition) {
      this.recognition.lang = langCode;
    }
  }

  // Start listening
  startListening(onResult, onError, onStart, onEnd) {
    if (!this.recognition) {
      onError?.('Speech recognition not supported');
      return;
    }

    this.recognition.onstart = onStart;
    this.recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onResult?.(transcript);
    };
    this.recognition.onerror = (event) => {
      onError?.(event.error);
    };
    this.recognition.onend = onEnd;

    try {
      this.recognition.start();
    } catch (error) {
      onError?.(error.message);
    }
  }

  // Stop listening
  stopListening() {
    if (this.recognition) {
      this.recognition.stop();
    }
  }

  // Text to speech with language detection
  speak(text, options = {}) {
    if (!this.synthesis) {
      console.warn('Speech synthesis not supported');
      return Promise.reject('Speech synthesis not supported');
    }

    return new Promise((resolve, reject) => {
      // Cancel any ongoing speech
      this.synthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Set voice based on language
      const voices = this.synthesis.getVoices();
      const preferredVoice = this.getPreferredVoice(voices, text);
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      // Set speech parameters
      utterance.rate = options.rate || 0.8;
      utterance.pitch = options.pitch || 1;
      utterance.volume = options.volume || 1;

      utterance.onstart = () => {
        options.onStart?.();
      };

      utterance.onend = () => {
        options.onEnd?.();
        resolve();
      };

      utterance.onerror = (event) => {
        options.onError?.(event.error);
        reject(event.error);
      };

      this.synthesis.speak(utterance);
    });
  }

  // Get preferred voice for language
  getPreferredVoice(voices, text) {
    // Language detection based on script
    let preferredLang = 'en-US';
    
    // Check for Hindi (Devanagari script)
    if (/[\u0900-\u097F]/.test(text)) {
      preferredLang = 'hi-IN';
    }
    // Check for Malayalam script
    else if (/[\u0D00-\u0D7F]/.test(text)) {
      preferredLang = 'ml-IN';
    }
    // Check for Tamil script
    else if (/[\u0B80-\u0BFF]/.test(text)) {
      preferredLang = 'ta-IN';
    }

    // Find voice for preferred language
    return voices.find(voice => 
      voice.lang.startsWith(preferredLang.split('-')[0])
    ) || voices.find(voice => 
      voice.lang.startsWith('en')
    ) || voices[0];
  }

  // Stop speaking
  stopSpeaking() {
    if (this.synthesis) {
      this.synthesis.cancel();
    }
  }

  // Get available languages
  getAvailableLanguages() {
    return this.supportedLanguages;
  }

  // Check if speech is supported
  isSpeechSupported() {
    return !!(this.recognition && this.synthesis);
  }
}

// Singleton instance
export default new SpeechManager();