import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Mic, MicOff, Volume2, VolumeX, Send, Bot, User, Loader, ExternalLink } from 'lucide-react';
import ClaudeAIService from '../services/ClaudeAIService';

const MigrantAIAssistant = ({ migrantData, onClose }) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      text: `🙏 Namaste! I'm your AI assistant for migrant support in Kerala.

🗣️ Languages: English | हिंदी | മലയാളം

I can help you with:
🏥 Health & Medical Care
📍 Locations & Directions  
🚨 Emergency Services
📋 Registration & Documents
💼 Employment Rights
🗣️ Language Support

You can speak to me or type your questions. I'm here to help 24/7!`,
      actions: ['Health Help', 'Find Locations', 'Emergency Info', 'Registration Help'],
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  
  const recognitionRef = useRef(null);
  const synthRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Initialize speech recognition and synthesis
  useEffect(() => {
    // Check for speech recognition support
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onstart = () => {
        setIsListening(true);
      };

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      setSpeechSupported(true);
    }

    // Check for speech synthesis support
    if ('speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Start/stop speech recognition
  const toggleListening = () => {
    if (!speechSupported) {
      alert('Speech recognition is not supported in your browser');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
    }
  };

  // Text-to-speech function
  const speakText = (text) => {
    if (!synthRef.current) return;

    if (isSpeaking) {
      synthRef.current.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.8;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    synthRef.current.speak(utterance);
  };

  // Generate AI response using Claude service
  const generateAIResponse = async (userMessage) => {
    try {
      setIsLoading(true);

      // Use Claude AI service with migrant context
      const context = {
        migrantData: migrantData,
        location: 'Kerala, India',
        timestamp: new Date().toISOString()
      };

      const response = await ClaudeAIService.generateResponse(userMessage, context);
      return response;
    } catch (error) {
      console.error('Error generating AI response:', error);
      return {
        text: "I'm sorry, I'm having trouble processing your request right now. Please try again or contact local authorities for immediate assistance.\n\n🚨 Emergency: 108\n👮 Police: 100",
        actions: ['Try Again', 'Emergency Help'],
        priority: 'medium'
      };
    } finally {
      setIsLoading(false);
    }
  };

  // Send message function
  const sendMessage = async (text = inputText) => {
    if (!text.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      text: text.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');

    // Generate AI response
    const aiResponse = await generateAIResponse(text);
    
    const botMessage = {
      id: Date.now() + 1,
      type: 'bot',
      text: typeof aiResponse === 'string' ? aiResponse : aiResponse.text,
      actions: aiResponse.actions || [],
      priority: aiResponse.priority || 'normal',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, botMessage]);

    // Auto-speak the response
    setTimeout(() => {
      const textToSpeak = typeof aiResponse === 'string' ? aiResponse : aiResponse.text;
      speakText(textToSpeak);
    }, 500);
  };

  // Handle key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4" style={{ zIndex: 80000 }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl h-[600px] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-2xl">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white bg-opacity-20 rounded-full">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg">AI Migrant Assistant</h3>
              <p className="text-sm opacity-90">Powered by Claude AI</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                  message.type === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                <div className="flex items-start space-x-2">
                  {message.type === 'bot' && (
                    <Bot className="h-4 w-4 mt-1 text-blue-600" />
                  )}
                  {message.type === 'user' && (
                    <User className="h-4 w-4 mt-1 text-white" />
                  )}
                  <div className="flex-1">
                    <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                    
                    {/* Action buttons for bot messages */}
                    {message.type === 'bot' && message.actions && message.actions.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {message.actions.map((action, index) => (
                          <button
                            key={index}
                            onClick={() => sendMessage(action)}
                            className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors"
                          >
                            {action}
                          </button>
                        ))}
                      </div>
                    )}
                    
                    <p className={`text-xs mt-1 ${
                      message.type === 'user' ? 'text-blue-100' : 'text-gray-500'
                    }`}>
                      {message.timestamp.toLocaleTimeString()}
                      {message.priority === 'high' && (
                        <span className="ml-2 text-red-500 font-semibold">🚨 URGENT</span>
                      )}
                    </p>
                  </div>
                  {message.type === 'bot' && (
                    <button
                      onClick={() => speakText(message.text)}
                      className="p-1 hover:bg-gray-200 rounded transition-colors"
                      title="Read aloud"
                    >
                      {isSpeaking ? (
                        <VolumeX className="h-3 w-3 text-gray-600" />
                      ) : (
                        <Volume2 className="h-3 w-3 text-gray-600" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 text-gray-800 max-w-xs lg:max-w-md px-4 py-2 rounded-2xl">
                <div className="flex items-center space-x-2">
                  <Bot className="h-4 w-4 text-blue-600" />
                  <Loader className="h-4 w-4 animate-spin text-blue-600" />
                  <span className="text-sm">AI is thinking...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="flex-1 relative">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message or use voice..."
                className="w-full p-3 pr-12 border border-gray-300 rounded-full resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="1"
                style={{ minHeight: '44px', maxHeight: '100px' }}
              />
            </div>
            
            {/* Voice Input Button */}
            {speechSupported && (
              <button
                onClick={toggleListening}
                className={`p-3 rounded-full transition-colors ${
                  isListening
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
                title={isListening ? 'Stop listening' : 'Start voice input'}
              >
                {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </button>
            )}

            {/* Send Button */}
            <button
              onClick={() => sendMessage()}
              disabled={!inputText.trim() || isLoading}
              className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Send message"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>

          {/* Status indicators */}
          <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
            <div className="flex items-center space-x-4">
              {speechSupported && (
                <span className="flex items-center space-x-1">
                  <Mic className="h-3 w-3" />
                  <span>Voice enabled</span>
                </span>
              )}
              {isSpeaking && (
                <span className="flex items-center space-x-1 text-blue-600">
                  <Volume2 className="h-3 w-3" />
                  <span>Speaking...</span>
                </span>
              )}
              {isListening && (
                <span className="flex items-center space-x-1 text-red-600">
                  <MicOff className="h-3 w-3" />
                  <span>Listening...</span>
                </span>
              )}
            </div>
            <span>Press Enter to send</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MigrantAIAssistant;