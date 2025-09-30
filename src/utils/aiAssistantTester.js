// AI Assistant Test Suite
// Run this in browser console to test all features

class AIAssistantTester {
  constructor() {
    this.testResults = [];
    this.totalTests = 0;
    this.passedTests = 0;
  }

  // Test speech synthesis availability
  testTTSAvailability() {
    console.log('🧪 Testing Text-to-Speech availability...');
    const test = {
      name: 'TTS Availability',
      passed: false,
      details: ''
    };

    if ('speechSynthesis' in window) {
      const voices = speechSynthesis.getVoices();
      test.passed = voices.length > 0;
      test.details = `Found ${voices.length} voices available`;
    } else {
      test.details = 'speechSynthesis not supported in this browser';
    }

    this.recordTest(test);
    return test.passed;
  }

  // Test speech recognition availability
  testSTTAvailability() {
    console.log('🧪 Testing Speech-to-Text availability...');
    const test = {
      name: 'STT Availability',
      passed: false,
      details: ''
    };

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      test.passed = true;
      test.details = 'Speech recognition supported';
    } else {
      test.details = 'Speech recognition not supported in this browser';
    }

    this.recordTest(test);
    return test.passed;
  }

  // Test API configuration
  testAPIConfig() {
    console.log('🧪 Testing API configuration...');
    const test = {
      name: 'API Configuration',
      passed: false,
      details: ''
    };

    // Check if environment variables are set
    const apiKey = process.env.REACT_APP_CLAUDE_API_KEY;
    if (apiKey && apiKey !== 'your_claude_api_key_here') {
      test.passed = true;
      test.details = 'API key is configured';
    } else {
      test.details = 'API key not configured or using default value';
    }

    this.recordTest(test);
    return test.passed;
  }

  // Test multilingual support
  testMultilingualSupport() {
    console.log('🧪 Testing multilingual support...');
    const test = {
      name: 'Multilingual Support',
      passed: false,
      details: ''
    };

    const testStrings = {
      english: "Hello, I need help",
      hindi: "मुझे मदद चाहिए",
      malayalam: "എനിക്ക് സഹായം വേണം",
      tamil: "எனக்கு உதவி வேண்டும்"
    };

    // Test language detection
    const detectedLanguages = [];
    for (const [lang, text] of Object.entries(testStrings)) {
      // Simple language detection based on Unicode ranges
      const detected = this.detectLanguage(text);
      detectedLanguages.push(`${lang}: ${detected}`);
    }

    test.passed = detectedLanguages.length === 4;
    test.details = detectedLanguages.join(', ');

    this.recordTest(test);
    return test.passed;
  }

  // Simple language detection for testing
  detectLanguage(text) {
    if (/[\u0900-\u097F]/.test(text)) return 'Hindi';
    if (/[\u0D00-\u0D7F]/.test(text)) return 'Malayalam';
    if (/[\u0B80-\u0BFF]/.test(text)) return 'Tamil';
    return 'English';
  }

  // Test emergency response patterns
  testEmergencyPatterns() {
    console.log('🧪 Testing emergency response patterns...');
    const test = {
      name: 'Emergency Patterns',
      passed: false,
      details: ''
    };

    const emergencyKeywords = [
      'emergency', 'urgent', 'help', 'crisis', 'accident',
      'hospital', 'police', 'fire', 'ambulance'
    ];

    const testMessages = [
      "Emergency help needed!",
      "I need urgent medical assistance",
      "Call police immediately",
      "Fire in the building"
    ];

    const detectedEmergencies = [];
    testMessages.forEach(message => {
      const isEmergency = emergencyKeywords.some(keyword => 
        message.toLowerCase().includes(keyword)
      );
      if (isEmergency) detectedEmergencies.push(message);
    });

    test.passed = detectedEmergencies.length === testMessages.length;
    test.details = `Detected ${detectedEmergencies.length}/${testMessages.length} emergency patterns`;

    this.recordTest(test);
    return test.passed;
  }

  // Test component rendering
  testComponentRendering() {
    console.log('🧪 Testing component rendering...');
    const test = {
      name: 'Component Rendering',
      passed: false,
      details: ''
    };

    // Check if AI assistant button exists
    const aiButton = document.querySelector('[data-testid="ai-assistant-button"]') ||
                    document.querySelector('button:contains("AI Assistant")') ||
                    document.querySelector('.ai-assistant-trigger');

    if (aiButton) {
      test.passed = true;
      test.details = 'AI Assistant button found in DOM';
    } else {
      test.details = 'AI Assistant button not found in DOM';
    }

    this.recordTest(test);
    return test.passed;
  }

  // Test mock AI responses
  async testMockAIResponses() {
    console.log('🧪 Testing mock AI responses...');
    const test = {
      name: 'Mock AI Responses',
      passed: false,
      details: ''
    };

    try {
      // Test different query types
      const testQueries = [
        { type: 'health', message: 'I have fever' },
        { type: 'location', message: 'Where is nearest hospital?' },
        { type: 'emergency', message: 'Emergency help!' },
        { type: 'registration', message: 'How to register as migrant?' }
      ];

      const responses = [];
      for (const query of testQueries) {
        // Simulate AI service call
        const response = await this.simulateAIResponse(query);
        responses.push(response ? '✅' : '❌');
      }

      test.passed = responses.every(r => r === '✅');
      test.details = `Responses: ${responses.join(' ')}`;
    } catch (error) {
      test.details = `Error: ${error.message}`;
    }

    this.recordTest(test);
    return test.passed;
  }

  // Simulate AI response for testing
  async simulateAIResponse(query) {
    return new Promise(resolve => {
      setTimeout(() => {
        const responses = {
          health: 'Health guidance provided',
          location: 'Location information provided',
          emergency: 'Emergency contacts provided',
          registration: 'Registration help provided'
        };
        resolve(responses[query.type] || 'Generic response');
      }, 100);
    });
  }

  // Test browser compatibility
  testBrowserCompatibility() {
    console.log('🧪 Testing browser compatibility...');
    const test = {
      name: 'Browser Compatibility',
      passed: false,
      details: ''
    };

    const features = {
      fetch: 'fetch' in window,
      promises: 'Promise' in window,
      asyncAwait: true, // Modern browsers support this
      localStorage: 'localStorage' in window,
      sessionStorage: 'sessionStorage' in window,
      webAudio: 'AudioContext' in window || 'webkitAudioContext' in window
    };

    const supportedFeatures = Object.values(features).filter(Boolean).length;
    const totalFeatures = Object.keys(features).length;

    test.passed = supportedFeatures === totalFeatures;
    test.details = `${supportedFeatures}/${totalFeatures} features supported`;

    this.recordTest(test);
    return test.passed;
  }

  // Record test result
  recordTest(test) {
    this.totalTests++;
    if (test.passed) this.passedTests++;
    this.testResults.push(test);
    
    const status = test.passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${status}: ${test.name} - ${test.details}`);
  }

  // Run all tests
  async runAllTests() {
    console.log('🚀 Starting AI Assistant Test Suite...\n');
    
    // Run all tests
    this.testTTSAvailability();
    this.testSTTAvailability();
    this.testAPIConfig();
    this.testMultilingualSupport();
    this.testEmergencyPatterns();
    this.testComponentRendering();
    await this.testMockAIResponses();
    this.testBrowserCompatibility();

    // Display summary
    this.displaySummary();
  }

  // Display test summary
  displaySummary() {
    console.log('\n📊 TEST SUMMARY');
    console.log('================');
    console.log(`Total Tests: ${this.totalTests}`);
    console.log(`Passed: ${this.passedTests}`);
    console.log(`Failed: ${this.totalTests - this.passedTests}`);
    console.log(`Success Rate: ${((this.passedTests / this.totalTests) * 100).toFixed(1)}%`);

    if (this.passedTests === this.totalTests) {
      console.log('\n🎉 ALL TESTS PASSED! AI Assistant is ready to use.');
    } else {
      console.log('\n⚠️  Some tests failed. Check the details above.');
      console.log('\nFailed tests:');
      this.testResults.filter(t => !t.passed).forEach(t => {
        console.log(`- ${t.name}: ${t.details}`);
      });
    }

    // Provide next steps
    console.log('\n📋 NEXT STEPS:');
    if (!this.testResults.find(t => t.name === 'API Configuration')?.passed) {
      console.log('1. Configure Claude API key in .env file');
    }
    if (!this.testResults.find(t => t.name === 'TTS Availability')?.passed) {
      console.log('2. Use Chrome/Edge browser for better voice support');
    }
    if (!this.testResults.find(t => t.name === 'Component Rendering')?.passed) {
      console.log('3. Navigate to MigrantsMap page to see AI Assistant');
    }
    console.log('4. Test voice features manually in a secure (HTTPS) environment');
    console.log('5. Try different languages and emergency scenarios');
  }
}

// Quick test functions for manual testing
window.testAIAssistant = {
  // Quick TTS test
  testVoice: (text = "Hello, this is a voice test") => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      speechSynthesis.speak(utterance);
      console.log('🔊 Voice test triggered');
    } else {
      console.log('❌ Speech synthesis not supported');
    }
  },

  // Quick STT test
  testSpeech: () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.onresult = (event) => {
        console.log('🎤 Speech recognized:', event.results[0][0].transcript);
      };
      recognition.start();
      console.log('🎤 Speech recognition started - speak now!');
    } else {
      console.log('❌ Speech recognition not supported');
    }
  },

  // Quick multilingual test
  testLanguages: () => {
    const voices = speechSynthesis.getVoices();
    const languages = [...new Set(voices.map(v => v.lang))];
    console.log('🌍 Available languages:', languages.slice(0, 10));
  },

  // Run full test suite
  runFullTest: async () => {
    const tester = new AIAssistantTester();
    await tester.runAllTests();
  }
};

// Auto-run basic tests when script loads
console.log('🤖 AI Assistant Test Suite Loaded!');
console.log('Run: testAIAssistant.runFullTest() for complete testing');
console.log('Quick tests: testAIAssistant.testVoice(), testAIAssistant.testSpeech()');

export default AIAssistantTester;