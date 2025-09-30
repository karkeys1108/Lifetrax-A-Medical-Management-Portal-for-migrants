import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageCircle, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Send, 
  X, 
  Minimize2, 
  Maximize2,
  Bot,
  User,
  Languages,
  Settings,
  Phone,
  MapPin,
  Heart,
  FileText
} from 'lucide-react';
import ClaudeAIService from '../services/ClaudeAIService';

// Language options with native scripts
const SUPPORTED_LANGUAGES = {
  'en-US': { name: 'English', native: 'English', flag: '🇺🇸' },
  'hi-IN': { name: 'Hindi', native: 'हिंदी', flag: '🇮🇳' },
  'ml-IN': { name: 'Malayalam', native: 'മലയാളം', flag: '🇮🇳' },
  'ta-IN': { name: 'Tamil', native: 'தமிழ்', flag: '🇮🇳' },
  'te-IN': { name: 'Telugu', native: 'తెలుగు', flag: '🇮🇳' },
  'kn-IN': { name: 'Kannada', native: 'ಕನ್ನಡ', flag: '🇮🇳' },
  'bn-IN': { name: 'Bengali', native: 'বাংলা', flag: '🇮🇳' },
  'gu-IN': { name: 'Gujarati', native: 'ગુજરાતી', flag: '🇮🇳' },
  'mr-IN': { name: 'Marathi', native: 'मराठी', flag: '🇮🇳' },
  'pa-IN': { name: 'Punjabi', native: 'ਪੰਜਾਬੀ', flag: '🇮🇳' }
};

// Quick action buttons for common queries
const QUICK_ACTIONS = {
  'en-US': [
    { icon: Heart, text: 'Health Help', query: 'I need medical assistance' },
    { icon: MapPin, text: 'Find Hospital', query: 'Where is the nearest hospital?' },
    { icon: Phone, text: 'Emergency', query: 'Emergency help needed!' },
    { icon: FileText, text: 'Registration', query: 'How to register as migrant?' }
  ],
  'hi-IN': [
    { icon: Heart, text: 'स्वास्थ्य सहायता', query: 'मुझे चिकित्सा सहायता चाहिए' },
    { icon: MapPin, text: 'अस्पताल खोजें', query: 'निकटतम अस्पताल कहाँ है?' },
    { icon: Phone, text: 'आपातकाल', query: 'आपातकालीन सहायता चाहिए!' },
    { icon: FileText, text: 'पंजीकरण', query: 'प्रवासी के रूप में पंजीकरण कैसे करें?' }
  ],
  'ml-IN': [
    { icon: Heart, text: 'ആരോഗ്യ സഹായം', query: 'എനിക്ക് വൈദ്യസഹായം വേണം' },
    { icon: MapPin, text: 'ആശുപത്രി കണ്ടെത്തുക', query: 'അടുത്തുള്ള ആശുപത്രി എവിടെയാണ്?' },
    { icon: Phone, text: 'അടിയന്തരാവസ്ഥ', query: 'അടിയന്തര സഹായം ആവശ്യം!' },
    { icon: FileText, text: 'രജിസ്ട്രേഷൻ', query: 'കുടിയേറ്റക്കാരനായി എങ്ങനെ രജിസ്റ്റർ ചെയ്യാം?' }
  ],
  'ta-IN': [
    { icon: Heart, text: 'உடல்நலம்', query: 'எനக்கு மருத்துவ உதவி வேண்டும்' },
    { icon: MapPin, text: 'மருத்துவமனை', query: 'அருகிலுள்ள மருத்துவமனை எங்கே?' },
    { icon: Phone, text: 'அவசரநிலை', query: 'அவசர உதவி தேவை!' },
    { icon: FileText, text: 'பதிவு', query: 'புலம்பெயர்ந்தவராக எப்படி பதிவு செய்வது?' }
  ]
};

// Welcome messages in different languages
const WELCOME_MESSAGES = {
  'en-US': "🙏 Namaste! I'm your AI assistant. How can I help you today?",
  'hi-IN': "🙏 नमस्ते! मैं आपका AI सहायक हूँ। आज मैं आपकी कैसे सहायता कर सकूँ?",
  'ml-IN': "🙏 നമസ്തേ! ഞാൻ നിങ്ങളുടെ AI സഹായകനാണ്. ഇന്ന് ഞാൻ എങ്ങനെ സഹായിക്കാം?",
  'ta-IN': "🙏 வணக்கம்! நான் உங்கள் AI உதவியாளர். இன்று நான் எப்படி உதவ முடியும்?",
  'te-IN': "🙏 నమస్తే! నేను మీ AI సహాయకుడను. ఈరోజు నేను ఎలా సహాయం చేయగలను?",
  'kn-IN': "🙏 ನಮಸ್ತೆ! ನಾನು ನಿಮ್ಮ AI ಸಹಾಯಕ. ಇಂದು ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
  'bn-IN': "🙏 নমস্তে! আমি আপনার AI সহায়ক। আজ আমি কীভাবে সাহায্য করতে পারি?",
  'gu-IN': "🙏 નમસ્તે! હું તમારો AI સહાયક છું. આજે હું કેવી રીતે મદદ કરી શકું?",
  'mr-IN': "🙏 नमस्कार! मी तुमचा AI सहाय्यक आहे. आज मी कशी मदत करू शकतो?",
  'pa-IN': "🙏 ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ AI ਸਹਾਇਕ ਹਾਂ। ਅੱਜ ਮੈਂ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?"
};

const GlobalAIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState('en-US');
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  
  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);
  const aiService = ClaudeAIService;

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = currentLanguage;

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };
    }
  }, [currentLanguage]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initialize welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        id: Date.now(),
        text: WELCOME_MESSAGES[currentLanguage],
        sender: 'ai',
        timestamp: new Date(),
        language: currentLanguage
      }]);
    }
  }, [isOpen, currentLanguage]);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setIsListening(true);
      recognitionRef.current.lang = currentLanguage;
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const speakText = (text, language = currentLanguage) => {
    if ('speechSynthesis' in window && !isSpeaking) {
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language;
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;

      utterance.onend = () => {
        setIsSpeaking(false);
      };

      speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const sendMessage = async (text = inputText) => {
    if (!text.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: text.trim(),
      sender: 'user',
      timestamp: new Date(),
      language: currentLanguage
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      const response = await aiService.generateResponse(text, {
        language: currentLanguage,
        context: 'global_assistant',
        migrantData: null
      });

      const aiMessage = {
        id: Date.now() + 1,
        text: response,
        sender: 'ai',
        timestamp: new Date(),
        language: currentLanguage
      };

      setMessages(prev => [...prev, aiMessage]);
      
      // Auto-speak AI response if it's an emergency or important
      if (text.toLowerCase().includes('emergency') || text.toLowerCase().includes('urgent')) {
        speakText(response, currentLanguage);
      }
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        text: currentLanguage === 'hi-IN' ? 'क्षमा करें, कुछ त्रुटि हुई है।' : 
              currentLanguage === 'ml-IN' ? 'ക്ഷമിക്കണം, എന്തോ പിശക് സംഭവിച്ചു।' :
              'Sorry, something went wrong. Please try again.',
        sender: 'ai',
        timestamp: new Date(),
        language: currentLanguage
      };
      setMessages(prev => [...prev, errorMessage]);
    }

    setIsTyping(false);
  };

  const handleQuickAction = (query) => {
    sendMessage(query);
  };

  const changeLanguage = (langCode) => {
    setCurrentLanguage(langCode);
    setShowLanguageSelector(false);
    
    // Update speech recognition language
    if (recognitionRef.current) {
      recognitionRef.current.lang = langCode;
    }

    // Add language change message
    const changeMessage = {
      id: Date.now(),
      text: WELCOME_MESSAGES[langCode],
      sender: 'ai',
      timestamp: new Date(),
      language: langCode
    };
    setMessages(prev => [...prev, changeMessage]);
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setIsMinimized(false);
    }
  };

  const minimizeChat = () => {
    setIsMinimized(!isMinimized);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Floating Chat Button - Fixed at RIGHT corner */}
      {!isOpen && (
        <div className="fixed right-6 bottom-6 z-50">
          <button
            onClick={toggleChat}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 rounded-full shadow-2xl hover:shadow-3xl transform hover:scale-110 transition-all duration-300 animate-pulse"
            title="AI Assistant - Alexa Style"
          >
            <Bot className="h-6 w-6" />
          </button>
          
          {/* Floating notification */}
          <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center animate-bounce">
            AI
          </div>
        </div>
      )}

      {/* Chat Interface */}
      {isOpen && (
        <div className={`fixed right-6 bottom-6 z-50 bg-white rounded-2xl shadow-2xl border border-gray-200 transition-all duration-300 ${
          isMinimized ? 'h-16 w-80' : 'h-[600px] w-96'
        }`}>
          
          {/* Header */}
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-t-2xl">
            <div className="flex items-center space-x-3">
              <Bot className="h-6 w-6" />
              <div>
                <h3 className="font-semibold">AI Assistant</h3>
                <p className="text-xs opacity-90">{SUPPORTED_LANGUAGES[currentLanguage].native}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {/* Language Selector */}
              <div className="relative">
                <button
                  onClick={() => setShowLanguageSelector(!showLanguageSelector)}
                  className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                  title="Change Language"
                >
                  <Languages className="h-4 w-4" />
                </button>
                
                {showLanguageSelector && (
                  <div className="absolute top-8 right-0 bg-white rounded-lg shadow-lg border border-gray-200 py-2 w-48 max-h-60 overflow-y-auto z-10">
                    {Object.entries(SUPPORTED_LANGUAGES).map(([code, lang]) => (
                      <button
                        key={code}
                        onClick={() => changeLanguage(code)}
                        className={`w-full text-left px-4 py-2 hover:bg-gray-100 text-gray-800 text-sm ${
                          currentLanguage === code ? 'bg-indigo-50 text-indigo-600' : ''
                        }`}
                      >
                        <span className="mr-2">{lang.flag}</span>
                        {lang.native}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Minimize/Maximize - Enhanced visibility */}
              <button
                onClick={minimizeChat}
                className="p-2 hover:bg-white/30 rounded-lg transition-all duration-200 hover:scale-110 bg-white/10"
                title={isMinimized ? "Maximize" : "Minimize"}
              >
                {isMinimized ? <Maximize2 className="h-5 w-5 text-white" /> : <Minimize2 className="h-5 w-5 text-white" />}
              </button>

              {/* Close - Enhanced visibility */}
              <button
                onClick={toggleChat}
                className="p-2 hover:bg-red-500/30 rounded-lg transition-all duration-200 hover:scale-110 bg-white/10"
                title="Close"
              >
                <X className="h-5 w-5 text-white" />
              </button>
            </div>
          </div>

          {/* Chat Content - Hidden when minimized */}
          {!isMinimized && (
            <>
              {/* Messages */}
              <div className="h-80 overflow-y-auto p-4 space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] p-3 rounded-2xl ${
                        message.sender === 'user'
                          ? 'bg-indigo-600 text-white rounded-br-md'
                          : 'bg-gray-100 text-gray-800 rounded-bl-md'
                      }`}
                    >
                      <div className="flex items-start space-x-2">
                        {message.sender === 'ai' && <Bot className="h-4 w-4 mt-1 text-indigo-600" />}
                        {message.sender === 'user' && <User className="h-4 w-4 mt-1" />}
                        <div className="flex-1">
                          <p className="text-sm">{message.text}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {message.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                        {message.sender === 'ai' && (
                          <button
                            onClick={() => speakText(message.text, message.language)}
                            className="p-1 hover:bg-gray-200 rounded"
                            disabled={isSpeaking}
                          >
                            {isSpeaking ? (
                              <VolumeX className="h-3 w-3" />
                            ) : (
                              <Volume2 className="h-3 w-3" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 p-3 rounded-2xl rounded-bl-md">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Actions */}
              <div className="px-4 py-2 border-t border-gray-200">
                <div className="grid grid-cols-2 gap-2">
                  {(QUICK_ACTIONS[currentLanguage] || QUICK_ACTIONS['en-US']).map((action, index) => (
                    <button
                      key={index}
                      onClick={() => handleQuickAction(action.query)}
                      className="flex items-center space-x-2 p-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-xs transition-colors"
                    >
                      <action.icon className="h-3 w-3 text-indigo-600" />
                      <span className="truncate">{action.text}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Input Area */}
              <div className="p-4 border-t border-gray-200">
                <div className="flex items-center space-x-2">
                  <div className="flex-1 relative">
                    <textarea
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder={
                        currentLanguage === 'hi-IN' ? 'यहाँ लिखें...' :
                        currentLanguage === 'ml-IN' ? 'ഇവിടെ ടൈപ് ചെയ്യുക...' :
                        currentLanguage === 'ta-IN' ? 'இங்கே தட்டச்சு செய்யுங்கள்...' :
                        'Type your message...'
                      }
                      className="w-full p-2 pr-8 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows="2"
                    />
                  </div>
                  
                  {/* Voice Input */}
                  <button
                    onClick={isListening ? stopListening : startListening}
                    disabled={!recognitionRef.current}
                    className={`p-2 rounded-lg transition-colors ${
                      isListening
                        ? 'bg-red-500 text-white animate-pulse'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                    }`}
                  >
                    {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </button>

                  {/* Send Button */}
                  <button
                    onClick={() => sendMessage()}
                    disabled={!inputText.trim()}
                    className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default GlobalAIAssistant;