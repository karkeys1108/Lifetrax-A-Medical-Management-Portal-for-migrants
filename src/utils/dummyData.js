// Comprehensive dummy data service for LifeTrax
// This provides realistic data for migrants, hospitals, medical camps, and hotspots

// Kerala Districts with coordinates
export const keralaDistricts = [
  { name: 'Thiruvananthapuram', lat: 8.5241, lng: 76.9366 },
  { name: 'Kochi', lat: 9.9312, lng: 76.2673 },
  { name: 'Kozhikode', lat: 11.2588, lng: 75.7804 },
  { name: 'Thrissur', lat: 10.5276, lng: 76.2144 },
  { name: 'Kannur', lat: 11.8745, lng: 75.3704 },
  { name: 'Kollam', lat: 8.8932, lng: 76.6141 },
  { name: 'Alappuzha', lat: 9.4981, lng: 76.3388 },
  { name: 'Kottayam', lat: 9.5916, lng: 76.5222 },
  { name: 'Palakkad', lat: 10.7867, lng: 76.6548 },
  { name: 'Malappuram', lat: 11.0737, lng: 76.0821 },
  { name: 'Pathanamthitta', lat: 9.2648, lng: 76.7870 },
  { name: 'Idukki', lat: 9.8547, lng: 76.8729 },
  { name: 'Wayanad', lat: 11.6054, lng: 76.0847 },
  { name: 'Kasaragod', lat: 12.4996, lng: 75.0073 }
];

// Source states for migrants
export const sourceStates = [
  'Bihar', 'Uttar Pradesh', 'West Bengal', 'Jharkhand', 'Odisha', 
  'Rajasthan', 'Madhya Pradesh', 'Chhattisgarh', 'Assam', 'Tamil Nadu'
];

// Common Indian names for realistic data
const maleNames = [
  'Rajesh Kumar', 'Mohammed Ali', 'Suresh Yadav', 'Ramesh Singh', 'Anil Sharma',
  'Vikash Kumar', 'Deepak Rai', 'Sanjay Gupta', 'Manoj Tiwari', 'Ravi Chandra',
  'Amit Verma', 'Santosh Kumar', 'Prakash Jha', 'Vinod Kumar', 'Ashok Singh'
];

const femaleNames = [
  'Priya Singh', 'Sunita Devi', 'Kavita Sharma', 'Rekha Kumari', 'Anita Yadav',
  'Meera Devi', 'Sushma Singh', 'Radha Kumari', 'Geeta Sharma', 'Pushpa Devi',
  'Usha Singh', 'Sarla Devi', 'Manju Kumari', 'Savita Sharma', 'Kamala Devi'
];

// Health symptoms
const symptoms = [
  ['Fever', 'Cough'], ['Headache', 'Body Pain'], ['Cold', 'Sore Throat'],
  ['Stomach Pain', 'Nausea'], ['Fatigue', 'Weakness'], ['Skin Rash', 'Itching'],
  ['High Fever', 'Breathing Difficulty'], ['Chest Pain', 'Dizziness'],
  ['Back Pain', 'Joint Pain'], ['Fever', 'Vomiting']
];

// Generate random migrant data
const generateMigrantData = (count = 50) => {
  const migrants = [];
  const healthStatuses = ['Healthy', 'Under Observation', 'Critical'];
  const vaccinations = ['Complete', 'Partial', 'None'];
  const schemes = ['Awaz', 'PMJAY', 'Rashtriya Swasthya Bima Yojana', 'None'];

  for (let i = 0; i < count; i++) {
    const isMale = Math.random() > 0.3; // 70% male, 30% female (realistic for migrant workers)
    const name = isMale 
      ? maleNames[Math.floor(Math.random() * maleNames.length)]
      : femaleNames[Math.floor(Math.random() * femaleNames.length)];
    
    const sourceState = sourceStates[Math.floor(Math.random() * sourceStates.length)];
    const currentLocation = keralaDistricts[Math.floor(Math.random() * keralaDistricts.length)].name;
    const healthStatus = healthStatuses[Math.floor(Math.random() * healthStatuses.length)];
    
    // Generate realistic symptoms based on health status
    let migrantSymptoms = [];
    if (healthStatus === 'Under Observation') {
      migrantSymptoms = symptoms[Math.floor(Math.random() * symptoms.length)];
    } else if (healthStatus === 'Critical') {
      migrantSymptoms = ['High Fever', 'Breathing Difficulty'];
    }

    // Generate dates within last 30 days
    const lastCheckupDate = new Date();
    lastCheckupDate.setDate(lastCheckupDate.getDate() - Math.floor(Math.random() * 30));

    const arrivalDate = new Date();
    arrivalDate.setDate(arrivalDate.getDate() - Math.floor(Math.random() * 180)); // Within last 6 months

    migrants.push({
      id: `MIG${String(i + 1000).padStart(6, '0')}`,
      name: name,
      age: 18 + Math.floor(Math.random() * 47), // Age 18-65
      gender: isMale ? 'Male' : 'Female',
      state: sourceState,
      district: getDistrictForState(sourceState),
      currentLocation: currentLocation,
      healthId: `HID${String(Math.floor(Math.random() * 1000000000)).padStart(12, '0')}`,
      lastCheckup: lastCheckupDate.toISOString().split('T')[0],
      arrivalDate: arrivalDate.toISOString().split('T')[0],
      status: healthStatus,
      symptoms: migrantSymptoms,
      vaccination: vaccinations[Math.floor(Math.random() * vaccinations.length)],
      scheme: schemes[Math.floor(Math.random() * schemes.length)],
      phone: `+91-${Math.floor(Math.random() * 9000000000) + 1000000000}`,
      occupation: getRandomOccupation(),
      employer: getRandomEmployer(currentLocation),
      emergencyContact: `+91-${Math.floor(Math.random() * 9000000000) + 1000000000}`,
      bloodGroup: getRandomBloodGroup(),
      allergies: getRandomAllergies(),
      chronicConditions: getRandomChronicConditions()
    });
  }

  return migrants;
};

// Helper functions
const getDistrictForState = (state) => {
  const districts = {
    'Bihar': ['Patna', 'Gaya', 'Muzaffarpur', 'Bhagalpur', 'Darbhanga'],
    'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Allahabad'],
    'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri'],
    'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Deoghar'],
    'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Brahmapur', 'Sambalpur'],
    'Rajasthan': ['Jaipur', 'Jodhpur', 'Kota', 'Bikaner', 'Udaipur'],
    'Madhya Pradesh': ['Bhopal', 'Indore', 'Gwalior', 'Jabalpur', 'Ujjain'],
    'Chhattisgarh': ['Raipur', 'Bhilai', 'Korba', 'Bilaspur', 'Durg'],
    'Assam': ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Nagaon'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem']
  };
  const stateDistricts = districts[state] || ['Unknown'];
  return stateDistricts[Math.floor(Math.random() * stateDistricts.length)];
};

const getRandomOccupation = () => {
  const occupations = [
    'Construction Worker', 'Domestic Helper', 'Security Guard', 'Delivery Person',
    'Factory Worker', 'Cleaner', 'Cook', 'Driver', 'Gardener', 'Electrician',
    'Plumber', 'Painter', 'Carpenter', 'Welder', 'Mechanic'
  ];
  return occupations[Math.floor(Math.random() * occupations.length)];
};

const getRandomEmployer = (location) => {
  const employers = [
    `${location} Construction Ltd`, `${location} Services Pvt Ltd`,
    `Metro ${location} Corp`, `${location} Industries`, `Green ${location} Ltd`,
    `Royal ${location} Hotel`, `${location} Security Services`, `${location} Transport Co`,
    `Modern ${location} Builders`, `${location} Cleaning Services`
  ];
  return employers[Math.floor(Math.random() * employers.length)];
};

const getRandomBloodGroup = () => {
  const groups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  return groups[Math.floor(Math.random() * groups.length)];
};

const getRandomAllergies = () => {
  const allergies = [
    [], ['Dust'], ['Pollen'], ['Food Allergy'], ['Drug Allergy'],
    ['Dust', 'Pollen'], ['Seafood'], ['Nuts'], ['None']
  ];
  return allergies[Math.floor(Math.random() * allergies.length)];
};

const getRandomChronicConditions = () => {
  const conditions = [
    [], ['Hypertension'], ['Diabetes'], ['Asthma'], ['Heart Disease'],
    ['Arthritis'], ['Hypertension', 'Diabetes'], ['Back Pain'], ['None']
  ];
  return conditions[Math.floor(Math.random() * conditions.length)];
};

// Generate hospital data
export const generateHospitalData = () => {
  return [
    {
      id: 'HOSP001',
      name: 'Medical College Hospital',
      location: 'Thiruvananthapuram',
      type: 'Government',
      specialties: ['General Medicine', 'Emergency', 'Surgery', 'Pediatrics'],
      beds: 500,
      availableBeds: 45,
      contact: '+91-471-2528300',
      address: 'Medical College, Thiruvananthapuram, Kerala 695011',
      coordinates: { lat: 8.5241, lng: 76.9366 },
      migrantFriendly: true,
      languages: ['Malayalam', 'English', 'Hindi', 'Tamil']
    },
    {
      id: 'HOSP002',
      name: 'Ernakulam Medical Centre',
      location: 'Kochi',
      type: 'Private',
      specialties: ['Cardiology', 'Neurology', 'Orthopedics'],
      beds: 200,
      availableBeds: 28,
      contact: '+91-484-2391000',
      address: 'Palarivattom, Kochi, Kerala 682025',
      coordinates: { lat: 9.9312, lng: 76.2673 },
      migrantFriendly: true,
      languages: ['Malayalam', 'English', 'Hindi']
    },
    {
      id: 'HOSP003',
      name: 'Government District Hospital',
      location: 'Kozhikode',
      type: 'Government',
      specialties: ['General Medicine', 'Emergency', 'Maternity'],
      beds: 300,
      availableBeds: 52,
      contact: '+91-495-2353157',
      address: 'Beach Road, Kozhikode, Kerala 673032',
      coordinates: { lat: 11.2588, lng: 75.7804 },
      migrantFriendly: true,
      languages: ['Malayalam', 'English', 'Hindi', 'Urdu']
    },
    {
      id: 'HOSP004',
      name: 'Jubilee Mission Hospital',
      location: 'Thrissur',
      type: 'Private',
      specialties: ['Multi-specialty', 'Emergency', 'ICU'],
      beds: 400,
      availableBeds: 33,
      contact: '+91-487-2420207',
      address: 'Thrissur, Kerala 680005',
      coordinates: { lat: 10.5276, lng: 76.2144 },
      migrantFriendly: true,
      languages: ['Malayalam', 'English', 'Hindi']
    }
  ];
};

// Generate medical camp data
export const generateMedicalCampData = () => {
  const today = new Date();
  const camps = [];
  
  for (let i = 0; i < 10; i++) {
    const campDate = new Date(today);
    campDate.setDate(today.getDate() + Math.floor(Math.random() * 30)); // Next 30 days
    
    const district = keralaDistricts[Math.floor(Math.random() * keralaDistricts.length)];
    
    camps.push({
      id: `CAMP${String(i + 1).padStart(3, '0')}`,
      title: `Health Screening Camp - ${district.name}`,
      location: district.name,
      date: campDate.toISOString().split('T')[0],
      time: '09:00 AM - 04:00 PM',
      organizer: `${district.name} Health Department`,
      services: ['General Health Checkup', 'Blood Test', 'Blood Pressure Screening', 'Diabetes Screening'],
      targetGroup: 'Migrant Workers',
      registration: 'Free',
      contact: `+91-${Math.floor(Math.random() * 9000000000) + 1000000000}`,
      address: `Community Hall, ${district.name}, Kerala`,
      coordinates: { lat: district.lat, lng: district.lng },
      capacity: 100,
      registered: Math.floor(Math.random() * 80),
      languages: ['Malayalam', 'Hindi', 'English', 'Tamil']
    });
  }
  
  return camps;
};

// Generate hotspot data based on migrant concentration
export const generateHotspotData = (migrantsData) => {
  if (!migrantsData || migrantsData.length === 0) return [];

  // Group migrants by location
  const locationGroups = migrantsData.reduce((acc, migrant) => {
    const location = migrant.currentLocation;
    if (!acc[location]) {
      acc[location] = [];
    }
    acc[location].push(migrant);
    return acc;
  }, {});

  return Object.entries(locationGroups).map(([location, locationMigrants], index) => {
    const healthyCount = locationMigrants.filter(m => m.status === 'Healthy').length;
    const observationCount = locationMigrants.filter(m => m.status === 'Under Observation').length;
    const criticalCount = locationMigrants.filter(m => m.status === 'Critical').length;
    
    // Determine severity based on health status distribution
    let severity = 'low';
    const criticalPercentage = (criticalCount / locationMigrants.length) * 100;
    const observationPercentage = (observationCount / locationMigrants.length) * 100;
    
    if (criticalPercentage > 10 || observationPercentage > 30) {
      severity = 'high';
    } else if (criticalPercentage > 5 || observationPercentage > 15) {
      severity = 'medium';
    }

    const district = keralaDistricts.find(d => d.name === location) || keralaDistricts[0];

    return {
      id: `HOTSPOT-${index + 1}`,
      location: location,
      cases: locationMigrants.length,
      severity: severity,
      description: `${locationMigrants.length} migrants registered. Health status: ${healthyCount} healthy, ${observationCount} under observation, ${criticalCount} critical.`,
      latitude: district.lat + (Math.random() - 0.5) * 0.1, // Add small random offset
      longitude: district.lng + (Math.random() - 0.5) * 0.1,
      healthStats: {
        healthy: healthyCount,
        observation: observationCount,
        critical: criticalCount
      },
      lastUpdated: new Date().toISOString().split('T')[0],
      riskFactors: getRiskFactors(severity),
      recommendations: getRecommendations(severity)
    };
  });
};

const getRiskFactors = (severity) => {
  const factors = {
    low: ['Regular health monitoring needed'],
    medium: ['Increased health surveillance', 'Potential disease spread'],
    high: ['High disease transmission risk', 'Immediate intervention required', 'Resource strain possible']
  };
  return factors[severity] || factors.low;
};

const getRecommendations = (severity) => {
  const recommendations = {
    low: ['Continue routine health checks', 'Maintain hygiene protocols'],
    medium: ['Increase testing frequency', 'Enhanced contact tracing', 'Additional medical support'],
    high: ['Immediate medical intervention', 'Isolation protocols', 'Emergency response activation', 'Additional resources deployment']
  };
  return recommendations[severity] || recommendations.low;
};

// Main data export
export const migrantsData = generateMigrantData(75); // Generate 75 realistic migrant records
export const hospitalsData = generateHospitalData();
export const medicalCampsData = generateMedicalCampData();
export const hotspotsData = generateHotspotData(migrantsData);

// Export utility functions
export {
  generateMigrantData
};