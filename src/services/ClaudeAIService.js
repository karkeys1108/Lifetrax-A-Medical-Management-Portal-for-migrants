// Claude AI Service for Migrant Assistance
class ClaudeAIService {
  constructor() {
    this.apiKey = import.meta.env.VITE_CLAUDE_API_KEY || 'your-claude-api-key';
    this.baseURL = 'https://api.anthropic.com/v1/messages';
  }

  async generateResponse(userMessage, context = {}) {
    try {
      // For MVP, we'll use mock responses with intelligent routing
      // In production, replace with actual Claude API call
      return this.mockClaudeResponse(userMessage, context);
    } catch (error) {
      console.error('Claude AI Error:', error);
      return this.getErrorResponse(context.language);
    }
  }

  async mockClaudeResponse(userMessage, context) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

    const message = userMessage.toLowerCase();
    const language = context.language || 'en-US';
    
    // Health-related queries
    if (this.isHealthQuery(message)) {
      return this.getHealthResponse(message, context, language);
    }
    
    // Location/Navigation queries
    if (this.isLocationQuery(message)) {
      return this.getLocationResponse(message, context, language);
    }
    
    // Emergency queries
    if (this.isEmergencyQuery(message)) {
      return this.getEmergencyResponse(message, context, language);
    }
    
    // Registration/Documentation queries
    if (this.isRegistrationQuery(message)) {
      return this.getRegistrationResponse(message, context, language);
    }
    
    // Language/Communication help
    if (this.isLanguageQuery(message)) {
      return this.getLanguageResponse(message, context, language);
    }
    
    // Employment/Work queries
    if (this.isEmploymentQuery(message)) {
      return this.getEmploymentResponse(message, context);
    }
    
    // Default helpful response
    return this.getDefaultResponse(message, context);
  }

  isHealthQuery(message) {
    const healthKeywords = ['health', 'sick', 'doctor', 'hospital', 'medicine', 'pain', 'fever', 'cough', 'medical', 'treatment'];
    return healthKeywords.some(keyword => message.includes(keyword));
  }

  isLocationQuery(message) {
    const locationKeywords = ['where', 'location', 'find', 'near', 'direction', 'address', 'map', 'go to', 'how to reach'];
    return locationKeywords.some(keyword => message.includes(keyword));
  }

  isEmergencyQuery(message) {
    const emergencyKeywords = ['emergency', 'urgent', 'help', 'danger', 'police', 'fire', 'accident', 'urgent', 'crisis'];
    return emergencyKeywords.some(keyword => message.includes(keyword));
  }

  isRegistrationQuery(message) {
    const registrationKeywords = ['register', 'registration', 'document', 'id', 'visa', 'permit', 'form', 'application'];
    return registrationKeywords.some(keyword => message.includes(keyword));
  }

  isLanguageQuery(message) {
    const languageKeywords = ['translate', 'language', 'speak', 'understand', 'communicate', 'hindi', 'english', 'malayalam'];
    return languageKeywords.some(keyword => message.includes(keyword));
  }

  isEmploymentQuery(message) {
    const employmentKeywords = ['job', 'work', 'employment', 'salary', 'wages', 'employer', 'labor', 'rights'];
    return employmentKeywords.some(keyword => message.includes(keyword));
  }

  getHealthResponse(message, context, language = 'en-US') {
    return this.getMultilingualResponse('health', language);
  }

  getLocationResponse(message, context, language = 'en-US') {
    // Check if asking for nearest hospital
    if (message.includes('hospital') || message.includes('medical') || message.includes('doctor')) {
      return this.getNearestHospitalResponse(language);
    }
    return this.getMultilingualResponse('location', language);
  }

  getNearestHospitalResponse(language = 'en-US') {
    const hospitalResponses = {
      'en-US': `🏥 **Nearest Hospitals to Your Location:**
      
**1. General Hospital Thiruvananthapuram**
📍 Address: Medical College, Thiruvananthapuram
📞 Phone: 0471-2528300
🚗 Distance: 2.3 km (5 mins drive)

**2. KIMS Hospital**
📍 Address: PB No. 1, Thiruvananthapuram
📞 Phone: 0471-3041000  
🚗 Distance: 3.8 km (8 mins drive)

**3. Sree Chitra Tirunal Institute**
📍 Address: Sree Chitra Tirunal Institute, Thiruvananthapuram
📞 Phone: 0471-2524266
🚗 Distance: 4.2 km (10 mins drive)

🚨 **Emergency**: Call 108 for ambulance
💡 **Tip**: Show this message to auto-rickshaw drivers for directions.`,

      'hi-IN': `🏥 **आपके स्थान के निकटतम अस्पताल:**
      
**1. जनरल हॉस्पिटल तिरुवनंतपुरम**
📍 पता: मेडिकल कॉलेज, तिरुवनंतपुरम
📞 फोन: 0471-2528300
🚗 दूरी: 2.3 किमी (5 मिनट ड्राइव)

**2. किम्स हॉस्पिटल**
📍 पता: पीबी नंबर 1, तिरुवनंतपुरम
📞 फोन: 0471-3041000
🚗 दूरी: 3.8 किमी (8 मिनट ड्राइव)

🚨 **आपातकाल**: एंबुलेंस के लिए 108 पर कॉल करें`,

      'ml-IN': `🏥 **നിങ്ങളുടെ സ്ഥലത്തിനടുത്തുള്ള ആശുപത്രികൾ:**
      
**1. ജനറൽ ആശുപത്രി തിരുവനന്തപുരം**
📍 വിലാസം: മെഡിക്കൽ കോളേജ്, തിരുവനന്തപുരം
📞 ഫോൺ: 0471-2528300
🚗 ദൂരം: 2.3 കിമി (5 മിനിറ്റ് ഡ്രൈവ്)

**2. കിംസ് ആശുപത്രി**
📍 വിലാസം: പി.ബി നമ്പർ 1, തിരുവനന്തപുരം
📞 ഫോൺ: 0471-3041000
🚗 ദൂരം: 3.8 കിമി (8 മിനിറ്റ് ഡ്രൈവ്)

🚨 **അടിയന്തിരം**: ആംബുലൻസിനായി 108 വിളിക്കുക`
    };
    
    return hospitalResponses[language] || hospitalResponses['en-US'];
  }

  getEmergencyResponse(message, context, language = 'en-US') {
    return this.getMultilingualResponse('emergency', language);
  }

  getRegistrationResponse(message, context, language = 'en-US') {
    return this.getRegistrationStepsResponse(language);
  }

  getRegistrationStepsResponse(language = 'en-US') {
    const registrationSteps = {
      'en-US': `📋 **MIGRANT REGISTRATION CHECKLIST**

**✅ STEP 1: PREPARE DOCUMENTS**
□ Original Passport with valid visa
□ Work permit/Employment visa  
□ Passport-size photographs (4 copies)
□ Medical certificate (if required)
□ Proof of accommodation

**✅ STEP 2: VISIT REGISTRATION OFFICE**
□ Go to: Foreigners Registration Office
□ Address: Police Commissioner Office, Thiruvananthapuram  
□ Phone: 0471-2721547
□ Hours: 10:00 AM - 5:00 PM (Monday to Friday)
□ Bring all original documents + photocopies

**✅ STEP 3: FILL APPLICATION FORM**  
□ Get Form C (for hotels/accommodations)
□ Complete within 24 hours of arrival
□ Fill all details accurately
□ Attach required photographs

**✅ STEP 4: SUBMIT & PAY FEES**
□ Submit completed form with documents
□ Pay registration fee: ₹200-500  
□ Get acknowledgment receipt
□ Note processing time: 1-3 days

**✅ STEP 5: COLLECT CERTIFICATE**
□ Return with receipt after processing time
□ Collect your registration certificate
□ Verify all details are correct
□ Keep certificate safe - needed for job, bank account

🚨 **IMPORTANT REMINDERS:**
• Registration must be done within 24 hours of arrival
• Keep photocopies of all documents
• Certificate is mandatory for employment and banking
• Contact office if any issues arise

💡 **QUICK TIP:** Say "registration documents" for detailed document checklist!`,

      'hi-IN': `📋 **प्रवासी पंजीकरण प्रक्रिया - चरणबद्ध गाइड:**

**चरण 1: दस्तावेज तैयार करें** 📄
• वैध वीजा के साथ मूल पासपोर्ट
• वर्क परमिट/रोजगार वीजा
• पासपोर्ट साइज फोटो (4 प्रतियां)
• मेडिकल सर्टिफिकेट (यदि आवश्यक हो)

**चरण 2: पंजीकरण कार्यालय जाएं** 🏢
📍 **निकटतम कार्यालय**: विदेशी पंजीकरण कार्यालय
📍 **पता**: पुलिस आयुक्त कार्यालय, तिरुवनंतपुरम
📞 **फोन**: 0471-2721547

**चरण 3: आवेदन फॉर्म भरें** ✍️
• फॉर्म सी (होटल/आवास के लिए)
• आगमन के 24 घंटे के भीतर आव��्यक

**चरण 4: जमा करें और फीस दें** 💰
• पंजीकरण शुल्क: ₹200-500
• प्रसंस्करण समय: 1-3 दिन

❓ **सहायता चाहिए?** "पंजीकरण दस्तावेज" कहें!`,

      'ml-IN': `📋 **കുടിയേറ്റ രജിസ്ട്രേഷൻ ചെക്ക്‌ലിസ്റ്റ്**

**✅ ഘട്ടം 1: രേഖകൾ തയ്യാറാക്കുക**
□ സാധുവായ വിസയുള്ള യഥാർത്ഥ പാസ്പോർട്ട്
□ വർക്ക് പെർമിറ്റ്/തൊഴിൽ വിസ
□ പാസ്പോർട്ട് സൈസ് ഫോട്ടോ (4 കോപ്പികൾ)
□ മെഡിക്കൽ സർട്ടിഫിക്കറ്റ് (ആവശ്യമെങ്കിൽ)
□ താമസ തെളിവ്

**✅ ഘട്ടം 2: രജിസ്ട്രേഷൻ ഓഫീസ് സന്ദർശിക്കുക**
□ പോകുക: വിദേശികളുടെ രജിസ്ട്രേഷൻ ഓഫീസ്
□ വിലാസം: പോലീസ് കമ്മിഷണർ ഓഫീസ്, തിരുവനന്തപുരം
□ ഫോൺ: 0471-2721547
□ സമയം: രാവിലെ 10:00 - വൈകുന്നേരം 5:00 (തിങ്കൾ മുതൽ വെള്ളി വരെ)

**✅ ഘട്ടം 3: അപേക്ഷാ ഫോം പൂരിപ്പിക്കുക**
□ ഫോം സി എടുക്കുക
□ എത്തിയതിന് ശേഷം 24 മണിക്കൂറിനുള്ളിൽ പൂർത്തിയാക്കുക
□ എല്ലാ വിവരങ്ങളും കൃത്യമായി പൂരിപ്പിക്കുക

**✅ ഘട്ടം 4: സമർപ്പിക്കുകയും ഫീസ് നൽകുകയും ചെയ്യുക**
□ രജിസ്ട്രേഷൻ ഫീസ് നൽകുക: ₹200-500
□ രസീത് വാങ്ങുക
□ പ്രോസസ്സിംഗ് സമയം: 1-3 ദിവസം

🚨 **പ്രധാനം:** എത്തിയതിന് ശേഷം 24 മണിക്കൂറിനുള്ളിൽ രജിസ്ട്രേഷൻ ആവശ്യം
💡 **ടിപ്പ്:** "രജിസ്ട്രേഷൻ രേഖകൾ" എന്ന് പറയുക വിശദമായ ലിസ്റ്റിനായി!`
    };
    
    return registrationSteps[language] || registrationSteps['en-US'];
  }

  getLanguageResponse(message, context, language = 'en-US') {
    return this.getMultilingualResponse('greeting', language);
  }

  getEmploymentResponse(message, context, language = 'en-US') {
    return this.getMultilingualResponse('greeting', language);
  }

  getDefaultResponse(message, context, language = 'en-US') {
    return this.getMultilingualResponse('greeting', language);
  }

  // Real Claude API call (for production)
  async callClaudeAPI(userMessage, context) {
    const headers = {
      'Content-Type': 'application/json',
      'x-api-key': this.apiKey,
      'anthropic-version': '2023-06-01'
    };

    const systemPrompt = `You are a helpful AI assistant specifically designed to help migrants in Kerala, India. You provide:
    1. Health and medical guidance
    2. Location and navigation help
    3. Emergency assistance information
    4. Registration and documentation help
    5. Employment rights and opportunities
    6. Language and communication support
    
    Always be empathetic, practical, and provide specific actionable advice. Include relevant phone numbers and addresses when helpful. Respond in a friendly, supportive tone.`;

    const body = {
      model: 'claude-3-sonnet-20240229',
      max_tokens: 1000,
      messages: [
        {
          role: 'user',
          content: userMessage
        }
      ],
      system: systemPrompt
    };

    try {
      const response = await fetch(this.baseURL, {
        method: 'POST',
        headers,
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        throw new Error(`Claude API error: ${response.status}`);
      }

      const data = await response.json();
      return {
        text: data.content[0].text,
        actions: ['More Help', 'Other Questions'],
        source: 'claude-api'
      };
    } catch (error) {
      console.error('Claude API call failed:', error);
      return this.getErrorResponse();
    }
  }

  // Multilingual Response Templates
  getMultilingualResponse(responseKey, language = 'en-US', params = {}) {
    const responses = {
      emergency: {
        'en-US': `🚨 EMERGENCY CONTACTS - Save these numbers:

📞 Emergency Services: 108
👮 Police: 100
🚒 Fire: 101
👩‍⚕️ Women Helpline: 1091

🏥 For immediate medical help, call 108 or visit the nearest hospital.`,
        'hi-IN': `🚨 आपातकालीन संपर्क - ये नंबर सेव करें:

📞 आपातकालीन सेवाएं: 108
👮 पुलिस: 100
🚒 अग्निशमन: 101
👩‍⚕️ महिला हेल्पलाइन: 1091

🏥 तुरंत चिकित्सा सहायता के लिए 108 पर कॉल करें या निकटतम अस्पताल जाएं।`,
        'ml-IN': `🚨 അടിയന്തര സമ്പർക്കങ്ങൾ - ഈ നമ്പറുകൾ സേവ് ചെയ്യുക:

📞 അടിയന്തര സേവനങ്ങൾ: 108
👮 പോലീസ്: 100
🚒 അഗ്നിശമന: 101
👩‍⚕️ വനിതാ ഹെൽപ്‌ലൈൻ: 1091

🏥 ഉടനടി വൈദ്യസഹായത്തിന് 108 ൽ വിളിക്കുക അല്ലെങ്കിൽ അടുത്തുള്ള ആശുപത്രിയിൽ പോകുക।`,
        'ta-IN': `🚨 அவசர தொடர்புகள் - இந்த எண்களை சேமிக்கவும்:

📞 அவசர சேவைகள்: 108
👮 காவல்துறை: 100
🚒 தீயணைப்பு: 101
👩‍⚕️ பெண்கள் உதவி எண்: 1091

🏥 உடனடி மருத்துவ உதவிக்கு 108 ஐ அழைக்கவும் அல்லது அருகிலுள்ள மருத்துவமனைக்கு செல்லவும்।`
      },
      health: {
        'en-US': `🏥 For your health concern, here are your options:

• Emergency: Call 108 for ambulance
• Nearest Hospital: Based on your location
• Free health checkups available at government facilities
• Medical camps organized regularly

Would you like me to help you find the nearest hospital?`,
        'hi-IN': `🏥 आपकी स्वास्थ्य समस्या के लिए, यहां आपके विकल्प हैं:

• आपातकाल: एम्बुलेंस के लिए 108 पर कॉल करें
• निकटतम अस्पताल: आपके स्थान के आधार पर
• सरकारी सुविधाओं में मुफ्त स्वास्थ्य जांच उपलब्ध
• नियमित रूप से मेडिकल कैंप आयोजित किए जाते हैं

क्या आप चाहते हैं कि मैं निकटतम अस्पताल खोजने में आपकी सहायता करूं?`,
        'ml-IN': `🏥 നിങ്ങളുടെ ആരോഗ്യ പ്രശ്നത്തിന്, ഇവയാണ് നിങ്ങളുടെ ഓപ്ഷനുകൾ:

• അടിയന്തരാവസ്ഥ: ആംബുലൻസിനായി 108 ൽ വിളിക്കുക
• അടുത്തുള്ള ആശുപത്രി: നിങ്ങളുടെ സ്ഥാനത്തെ അടിസ്ഥാനമാക്കി
• സർക്കാർ സൗകര്യങ്ങളിൽ സൗജന്യ ആരോഗ്യ പരിശോധന ലഭ്യം
• പതിവായി മെഡിക്കൽ ക്യാമ്പുകൾ സംഘടിപ്പിക്കുന്നു

അടുത്തുള്ള ആശുപത്രി കണ്ടെത്താൻ ഞാൻ സഹായിക്കട്ടെ?`,
        'ta-IN': `🏥 உங்கள் உடல்நலக் கவலைக்கு, இங்கே உங்கள் விருப்பங்கள்:

• அவசரநிலை: ஆம்புலன்ஸுக்கு 108 ஐ அழைக்கவும்
• அருகிலுள்ள மருத்துவமனை: உங்கள் இருப்பிடத்தின் அடிப்படையில்
• அரசு வசதிகளில் இலவச உடல்நலப் பரிசோதனைகள் கிடைக்கின்றன
• மருத்துவ முகாம்கள் தொடர்ந்து ஏற்பாடு செய்யப்படுகின்றன

அருகிலுள்ள மருத்துவமனையைக் கண்டறிய நான் உதவட்டுமா?`
      },
      location: {
        'en-US': `📍 I can help you find important locations:

🏥 Healthcare: Hospitals, clinics, pharmacies
🚌 Transport: Bus stops, railway stations
🏢 Government: Registration offices, police stations
🛒 Daily needs: Markets, ATMs, shops

What specific location are you looking for?`,
        'hi-IN': `📍 मैं आपको महत्वपूर्ण स्थान खोजने में मदद कर सकता हूं:

🏥 स्वास्थ्य सेवा: अस्पताल, क्लिनिक, फार्मेसी
🚌 परिवहन: बस स्टॉप, रेलवे स्टेशन
🏢 सरकारी: पंजीकरण कार्यालय, पुलिस स्टेशन
🛒 दैनिक जरूरतें: बाजार, एटीएम, दुकानें

आप किस विशिष्ट स्थान की तलाश कर रहे हैं?`,
        'ml-IN': `📍 പ്രധാനപ്പെട്ട സ്ഥലങ്ങൾ കണ്ടെത്താൻ എനിക്ക് നിങ്ങളെ സഹായിക്കാം:

🏥 ആരോഗ്യപരിചരണം: ആശുപത്രികൾ, ക്ലിനിക്കുകൾ, ഫാർമസികൾ
🚌 ഗതാഗതം: ബസ് സ്റ്റോപ്പുകൾ, റെയിൽവേ സ്റ്റേഷനുകൾ
🏢 സർക്കാർ: രജിസ്ട്രേഷൻ ഓഫീസുകൾ, പോലീസ് സ്റ്റേഷനുകൾ
🛒 ദൈനംദിന ആവശ്യങ്ങൾ: മാർക്കറ്റുകൾ, എടിഎമ്മുകൾ, കടകൾ

നിങ്ങൾ എന്ത് പ്രത്യേക സ്ഥലമാണ് തിരയുന്നത്?`,
        'ta-IN': `📍 முக்கியமான இடங்களைக் கண்டறிய நான் உதவ முடியும்:

🏥 சுகாதாரம்: மருத்துவமனைகள், கிளினிக்குகள், மருந்தகங்கள்
🚌 போக்குவரத்து: பேருந்து நிறுத்தங்கள், ரயில் நிலையங்கள்
🏢 அரசு: பதிவு அலுவலகங்கள், காவல் நிலையங்கள்
🛒 தினசரி தேவைகள்: சந்தைகள், ATM கள், கடைகள்

நீங்கள் எந்த குறிப்பிட்ட இடத்தைத் தேடுகிறீர்கள்?`
      },
      registration: {
        'en-US': `📋 For migrant registration, here's what you need:

📄 Required Documents:
• Identity proof (Aadhaar, Voter ID)
• Address proof
• Passport-size photos

📍 Registration Process:
1. Visit nearest registration center
2. Fill application form
3. Submit documents
4. Get health checkup if required

Would you like help finding the nearest registration center?`,
        'hi-IN': `📋 प्रवासी पंजीकरण के लिए, आपको यह चाहिए:

📄 आवश्यक दस्तावेज:
• पहचान प्रमाण (आधार, वोटर आईडी)
• पता प्रमाण
• पासपोर्ट साइज फोटो

📍 पंजीकरण प्रक्रिया:
1. निकटतम पंजीकरण केंद्र जाएं
2. आवेदन फॉर्म भरें
3. दस्तावेज जमा करें
4. यदि आवश्यक हो तो स्वास्थ्य जांच कराएं

क्या आप निकटतम पंजीकरण केंद्र खोजने में सहायता चाहते हैं?`,
        'ml-IN': `📋 കുടിയേറ്റക്കാരുടെ രജിസ്ട്രേഷനായി നിങ്ങൾക്ക് ഇവ ആവശ്യമാണ്:

📄 ആവശ്യമായ രേഖകൾ:
• തിരിച്ചറിയൽ തെളിവ് (ആധാർ, വോട്ടർ ഐഡി)
• വിലാസ തെളിവ്
• പാസ്‌പോർട്ട് സൈസ് ഫോട്ടോകൾ

📍 രജിസ്ട്രേഷൻ പ്രക്രിയ:
1. അടുത്തുള്ള രജിസ്ട്രേഷൻ സെന്റർ സന്ദർശിക്കുക
2. അപേക്ഷാ ഫോം പൂരിപ്പിക്കുക
3. രേഖകൾ സമർപ്പിക്കുക
4. ആവശ്യമെങ്കിൽ ആരോഗ്യ പരിശോധന നടത്തുക

അടുത്തുള്ള രജിസ്ട്രേഷൻ സെന്റർ കണ്ടെത്താൻ സഹായം വേണോ?`,
        'ta-IN': `📋 புலம்பெயர்ந்தோர் பதிவுக்கு, உங்களுக்கு இவை தேவை:

📄 தேவையான ஆவணங்கள்:
• அடையாள ஆதாரம் (ஆதார், வாக்காளர் அடையாள அட்டை)
• முகவரி ஆதாரம்
• பாஸ்போர்ட் அளவு புகைப்படங்கள்

📍 பதிவு செயல்முறை:
1. அருகிலுள்ள பதிவு மையத்தைப் பார்வையிடவும்
2. விண்ணப்ப படிவத்தை நிரப்பவும்
3. ஆவணங்களை சமர்ப்பிக்கவும்
4. தேவைப்பட்டால் உடல்நலப் பரிசோதனை செய்யவும்

அருகிலுள்ள பதிவு மையத்தைக் கண்டறிய உதவி வேண்டுமா?`
      },
      greeting: {
        'en-US': `🙏 Hello! I'm your AI assistant for migrant support in Kerala. I can help you with:

• Health and medical assistance
• Finding hospitals and clinics
• Emergency contacts and support
• Registration and documentation
• Location guidance
• Language translation

How can I assist you today?`,
        'hi-IN': `🙏 नमस्ते! मैं केरल में प्रवासी सहायता के लिए आपका AI सहायक हूं। मैं आपकी इन चीजों में मदद कर सकता हूं:

• स्वास्थ्य और चिकित्सा सहायता
• अस्पताल और क्लिनिक खोजना
• आपातकालीन संपर्क और सहायता
• पंजीकरण और दस्तावेज
• स्थान मार्गदर्शन
• भाषा अनुवाद

आज मैं आपकी कैसे सहायता कर सकूं?`,
        'ml-IN': `🙏 ഹലോ! കേരളത്തിലെ കുടിയേറ്റ സഹായത്തിനുള്ള നിങ്ങളുടെ AI സഹായകനാണ് ഞാൻ. ഇനി പറയുന്നവയിൽ എനിക്ക് നിങ്ങളെ സഹായിക്കാൻ കഴിയും:

• ആരോഗ്യ, വൈദ്യ സഹായം
• ആശുപത്രികളും ക്ലിനിക്കുകളും കണ്ടെത്തുക
• അടിയന്തര സമ്പർക്കങ്ങളും സഹായവും
• രജിസ്ട്രേഷനും ഡോക്യുമെന്റേഷനും
• സ്ഥല നിർദ്ദേശം
• ഭാഷാ വിവർത്തനം

ഇന്ന് ഞാൻ എങ്ങനെ സഹായിക്കാം?`,
        'ta-IN': `🙏 வணக்கம்! கேரளாவில் புலம்பெயர்ந்தோர் ஆதரவுக்கான உங்கள் AI உதவியாளர் நான். இவற்றில் நான் உங்களுக்கு உதவ முடியும்:

• உடல்நலம் மற்றும் மருத்துவ உதவி
• மருத்துவமனைகள் மற்றும் கிளினிக்குகளைக் கண்டறிதல்
• அவசர தொடர்புகள் மற்றும் ஆதரவு
• பதிவு மற்றும் ஆவணங்கள்
• இட வழிகாட்டுதல்
• மொழி மொழிபெயர்ப்பு

இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?`
      }
    };

    return responses[responseKey]?.[language] || responses[responseKey]?.['en-US'] || 'I can help you with your query.';
  }

  getErrorResponse(language = 'en-US') {
    const errorMessages = {
      'en-US': "I'm sorry, I'm having trouble right now. Please try again or contact support.",
      'hi-IN': "मुझे खुशी है, मुझे अभी परेशानी हो रही है। कृपया फिर से कोशिश करें या सहायता से संपर्क करें।",
      'ml-IN': "ക്ഷമിക്കണം, എനിക്ക് ഇപ്പോൾ പ്രശ്നമുണ്ട്. ദയവായി വീണ്ടും ശ്രമിക്കുക അല്ലെങ്കിൽ സപ്പോർട്ടുമായി ബന്ധപ്പെടുക।",
      'ta-IN': "மன்னிக்கவும், எനக்கு இப்போது சிக்கல் உள்ளது. தயவுசெய்து மீண்டும் முயற்சிக்கவும் அல்லது ஆதரவைத் தொடர்பு கொள்ளவும்।"
    };
    
    return errorMessages[language] || errorMessages['en-US'];
  }
}

export default new ClaudeAIService();