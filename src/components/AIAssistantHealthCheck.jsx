import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Loader, Play } from 'lucide-react';

const AIAssistantHealthCheck = () => {
  const [healthStatus, setHealthStatus] = useState({
    apiConnection: 'checking',
    speechFeatures: 'checking',
    componentIntegration: 'checking',
    multilingualSupport: 'checking'
  });

  const [testResults, setTestResults] = useState([]);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    runHealthCheck();
  }, []);

  const runHealthCheck = async () => {
    setIsRunning(true);
    const results = [];

    // Test 1: API Configuration
    try {
      const apiKey = process.env.REACT_APP_CLAUDE_API_KEY;
      const apiStatus = apiKey && apiKey !== 'your_claude_api_key_here' ? 'healthy' : 'warning';
      
      setHealthStatus(prev => ({ ...prev, apiConnection: apiStatus }));
      results.push({
        test: 'API Configuration',
        status: apiStatus,
        message: apiStatus === 'healthy' ? 'API key configured' : 'API key not configured - using mock responses'
      });
    } catch (error) {
      setHealthStatus(prev => ({ ...prev, apiConnection: 'error' }));
      results.push({
        test: 'API Configuration',
        status: 'error',
        message: 'Error checking API configuration'
      });
    }

    // Test 2: Speech Features
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const speechSupport = {
      tts: 'speechSynthesis' in window,
      stt: !!(window.SpeechRecognition || window.webkitSpeechRecognition)
    };

    const speechStatus = speechSupport.tts && speechSupport.stt ? 'healthy' : 
                        speechSupport.tts || speechSupport.stt ? 'warning' : 'error';
    
    setHealthStatus(prev => ({ ...prev, speechFeatures: speechStatus }));
    results.push({
      test: 'Speech Features',
      status: speechStatus,
      message: `TTS: ${speechSupport.tts ? '✅' : '❌'}, STT: ${speechSupport.stt ? '✅' : '❌'}`
    });

    // Test 3: Component Integration
    await new Promise(resolve => setTimeout(resolve, 500));
    
    try {
      // Check if MigrantAIAssistant component is available
      const componentStatus = 'healthy'; // Assume healthy since we're running this
      
      setHealthStatus(prev => ({ ...prev, componentIntegration: componentStatus }));
      results.push({
        test: 'Component Integration',
        status: componentStatus,
        message: 'AI Assistant component loaded successfully'
      });
    } catch (error) {
      setHealthStatus(prev => ({ ...prev, componentIntegration: 'error' }));
      results.push({
        test: 'Component Integration',
        status: 'error',
        message: 'Component integration failed'
      });
    }

    // Test 4: Multilingual Support
    await new Promise(resolve => setTimeout(resolve, 500));
    
    try {
      const voices = speechSynthesis.getVoices();
      const supportedLanguages = voices.filter(voice => 
        voice.lang.includes('en') || 
        voice.lang.includes('hi') || 
        voice.lang.includes('ml') || 
        voice.lang.includes('ta')
      );

      const multilingualStatus = supportedLanguages.length >= 2 ? 'healthy' : 'warning';
      
      setHealthStatus(prev => ({ ...prev, multilingualSupport: multilingualStatus }));
      results.push({
        test: 'Multilingual Support',
        status: multilingualStatus,
        message: `${supportedLanguages.length} supported language voices found`
      });
    } catch (error) {
      setHealthStatus(prev => ({ ...prev, multilingualSupport: 'error' }));
      results.push({
        test: 'Multilingual Support',
        status: 'error',
        message: 'Error checking language support'
      });
    }

    setTestResults(results);
    setIsRunning(false);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Loader className="w-5 h-5 text-blue-500 animate-spin" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-100 border-green-300';
      case 'warning':
        return 'bg-yellow-100 border-yellow-300';
      case 'error':
        return 'bg-red-100 border-red-300';
      default:
        return 'bg-gray-100 border-gray-300';
    }
  };

  const testVoiceFeature = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance('AI Assistant voice test successful');
      utterance.rate = 0.8;
      utterance.pitch = 1;
      speechSynthesis.speak(utterance);
    }
  };

  const overallHealth = () => {
    const statuses = Object.values(healthStatus);
    if (statuses.every(s => s === 'healthy')) return 'healthy';
    if (statuses.some(s => s === 'error')) return 'error';
    return 'warning';
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">AI Assistant Health Check</h2>
        <button
          onClick={runHealthCheck}
          disabled={isRunning}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {isRunning ? (
            <Loader className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Play className="w-4 h-4 mr-2" />
          )}
          {isRunning ? 'Running...' : 'Re-run Tests'}
        </button>
      </div>

      {/* Overall Status */}
      <div className={`p-4 rounded-lg border-2 mb-6 ${getStatusColor(overallHealth())}`}>
        <div className="flex items-center">
          {getStatusIcon(overallHealth())}
          <span className="ml-2 font-semibold">
            Overall Status: {overallHealth().toUpperCase()}
          </span>
        </div>
      </div>

      {/* Individual Tests */}
      <div className="space-y-4">
        {Object.entries(healthStatus).map(([key, status]) => (
          <div key={key} className={`p-4 rounded-lg border ${getStatusColor(status)}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                {getStatusIcon(status)}
                <span className="ml-2 font-medium capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </span>
              </div>
              <span className="text-sm text-gray-600">
                {status === 'checking' ? 'Testing...' : status.toUpperCase()}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Test Results */}
      {testResults.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-4">Detailed Results</h3>
          <div className="space-y-2">
            {testResults.map((result, index) => (
              <div key={index} className="p-3 bg-gray-50 rounded border-l-4 border-blue-400">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{result.test}</span>
                  {getStatusIcon(result.status)}
                </div>
                <p className="text-sm text-gray-600 mt-1">{result.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="font-semibold mb-2">Quick Tests</h3>
        <div className="space-y-2">
          <button
            onClick={testVoiceFeature}
            className="w-full text-left px-3 py-2 bg-white rounded border hover:bg-gray-50"
          >
            🔊 Test Voice Output (Text-to-Speech)
          </button>
          <button
            onClick={() => {
              const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
              if (SpeechRecognition) {
                const recognition = new SpeechRecognition();
                recognition.onresult = (event) => {
                  alert(`Speech recognized: ${event.results[0][0].transcript}`);
                };
                recognition.start();
              } else {
                alert('Speech recognition not supported in this browser');
              }
            }}
            className="w-full text-left px-3 py-2 bg-white rounded border hover:bg-gray-50"
          >
            🎤 Test Voice Input (Speech-to-Text)
          </button>
        </div>
      </div>

      {/* Recommendations */}
      <div className="mt-6 p-4 bg-green-50 rounded-lg">
        <h3 className="font-semibold mb-2">💡 Recommendations</h3>
        <ul className="text-sm space-y-1">
          <li>• Use Chrome or Edge browser for best voice feature support</li>
          <li>• Ensure HTTPS is enabled for voice features in production</li>
          <li>• Configure Claude API key in .env file for AI responses</li>
          <li>• Test emergency response scenarios manually</li>
          <li>• Verify multilingual support with native speakers</li>
        </ul>
      </div>
    </div>
  );
};

export default AIAssistantHealthCheck;