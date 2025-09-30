import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Building2, 
  Calendar, 
  TrendingUp, 
  AlertTriangle, 
  MapPin,
  Activity,
  ChevronRight,
  Clock,
  Plus,
  Search,
  Thermometer,
  Weight,
  Ruler,
  Stethoscope,
  Syringe,
  FileText,
  CheckCircle,
  X,
  Upload,
  Eye,
  AlertCircle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { migrantsData, hospitalsData, medicalCampsData, hotspotsData } from '../utils/dummyData';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalMigrants: migrantsData.length,
    totalHospitals: hospitalsData.length,
    medicalCamps: medicalCampsData.length,
    activeAlerts: hotspotsData.filter(h => h.severity === 'high').length
  });

  const [showHealthUpdate, setShowHealthUpdate] = useState(false);
  const [healthUpdateStep, setHealthUpdateStep] = useState(1); // 1: Verify ID, 2: Update Health

  const [recentActivity, setRecentActivity] = useState([
    { id: 1, type: 'migrant', action: 'Health record updated', subject: 'Migrant ID: MIG001234', time: '2 hours ago' },
    { id: 2, type: 'camp', action: 'Medical camp scheduled', subject: 'Camp at Sector 15', time: '4 hours ago' },
    { id: 3, type: 'alert', action: 'Hotspot identified', subject: 'Fever cluster in Zone A', time: '6 hours ago' },
    { id: 4, type: 'hospital', action: 'Hospital registered', subject: 'City General Hospital', time: '1 day ago' }
  ]);

  const [migrantData, setMigrantData] = useState([
    { name: 'Jan', migrants: 245 },
    { name: 'Feb', migrants: 312 },
    { name: 'Mar', migrants: 289 },
    { name: 'Apr', migrants: 421 },
    { name: 'May', migrants: 387 },
    { name: 'Jun', migrants: 502 }
  ]);

  const [symptomsData, setSymptomsData] = useState([
    { name: 'Fever', value: 35, color: '#ef4444' },
    { name: 'Cough', value: 28, color: '#f97316' },
    { name: 'Headache', value: 22, color: '#eab308' },
    { name: 'Fatigue', value: 15, color: '#22c55e' }
  ]);

  const [hotspots, setHotspots] = useState(hotspotsData.slice(0, 3));

  const StatCard = ({ icon: Icon, title, value, change, color }) => (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
          {change && (
            <p className={`text-sm mt-2 flex items-center ${change.positive ? 'text-green-600' : 'text-red-600'}`}>
              <TrendingUp className="h-4 w-4 mr-1" />
              {change.value}% from last month
            </p>
          )}
        </div>
        <div className={`p-4 rounded-2xl ${color} shadow-lg`}>
          <Icon className="h-7 w-7 text-white" />
        </div>
      </div>
    </div>
  );

  const ActivityItem = ({ activity }) => (
    <div className="flex items-center space-x-3 p-3 border-b border-gray-100 last:border-b-0">
      <div className={`p-2 rounded-full ${
        activity.type === 'migrant' ? 'bg-green-100' :
        activity.type === 'camp' ? 'bg-green-100' :
        activity.type === 'alert' ? 'bg-red-100' : 'bg-purple-100'
      }`}>
        {activity.type === 'migrant' && <Users className="h-4 w-4" style={{ color: '#5CB338' }} />}
        {activity.type === 'camp' && <Calendar className="h-4 w-4 text-green-600" />}
        {activity.type === 'alert' && <AlertTriangle className="h-4 w-4 text-red-600" />}
        {activity.type === 'hospital' && <Building2 className="h-4 w-4 text-purple-600" />}
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-900">{activity.action}</p>
        <p className="text-xs text-gray-500">{activity.subject}</p>
      </div>
      <div className="flex items-center text-xs text-gray-400">
        <Clock className="h-3 w-3 mr-1" />
        {activity.time}
      </div>
    </div>
  );

  const HotspotCard = ({ hotspot }) => (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <MapPin className="h-4 w-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-900">{hotspot.location}</span>
        </div>
        <span className={`px-2 py-1 text-xs rounded-full ${
          hotspot.severity === 'high' ? 'bg-red-100 text-red-800' :
          hotspot.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
          'bg-green-100 text-green-800'
        }`}>
          {hotspot.severity}
        </span>
      </div>
      <p className="text-xs text-gray-600 mb-1">{hotspot.symptom}</p>
      <p className="text-lg font-bold text-gray-900">{hotspot.cases} cases</p>
    </div>
  );

  // Health Status Update Modal Component
  const HealthUpdateModal = ({ onClose }) => {
    const [modalStep, setModalStep] = useState(1); // Local state for modal steps
    const [healthId, setHealthId] = useState('');
    const [verifiedPatient, setVerifiedPatient] = useState(null);
    const [isVerifying, setIsVerifying] = useState(false);

    // Helper function to get current date in YYYY-MM-DD format
    const getCurrentDate = () => {
      const today = new Date();
      return today.toISOString().split('T')[0];
    };

    // Helper function to get a future date (for follow-up, default to 1 week from now)
    const getFollowUpDate = () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7); // 1 week from today
      return futureDate.toISOString().split('T')[0];
    };

    const [healthData, setHealthData] = useState({
      checkupDate: getCurrentDate(), // Default to current date
      bodyTemperature: '',
      weight: '',
      height: '',
      bloodPressure: { systolic: '', diastolic: '' },
      heartRate: '',
      symptoms: [],
      diagnosis: '',
      treatment: '',
      medications: [],
      vaccination: {
        given: false,
        vaccine: '',
        date: getCurrentDate(), // Default to current date
        nextDue: ''
      },
      notes: '',
      followUpDate: getFollowUpDate(), // Default to 1 week from now
      customFields: {}
    });
    const [customFieldName, setCustomFieldName] = useState('');
    const [customFieldValue, setCustomFieldValue] = useState('');
    const [showAdditionalInfo, setShowAdditionalInfo] = useState(false);
    const [uploadedFiles, setUploadedFiles] = useState([]);

    const commonSymptoms = [
      'Fever', 'Cough', 'Headache', 'Body Pain', 'Nausea', 'Fatigue', 
      'Shortness of Breath', 'Chest Pain', 'Abdominal Pain', 'Diarrhea', 
      'Vomiting', 'Dizziness', 'Skin Rash', 'Joint Pain'
    ];

    const commonTreatments = [
      'Rest and Medication', 'Antibiotics Prescribed', 'Pain Management', 
      'Physiotherapy', 'Surgery Recommended', 'Hospitalization Required',
      'Outpatient Care', 'Emergency Treatment', 'Preventive Care'
    ];

    const commonVaccines = [
      'COVID-19', 'Hepatitis B', 'Tetanus', 'Influenza', 'Typhoid', 
      'Hepatitis A', 'Pneumococcal', 'Meningococcal', 'MMR'
    ];

    const verifyHealthId = async () => {
      if (!healthId.trim()) return;
      
      setIsVerifying(true);
      setTimeout(() => {
        if (healthId === 'HID123456789' || healthId === 'HID123456790' || healthId === 'HID123456791') {
          const patientData = {
            'HID123456789': {
              healthId: 'HID123456789',
              name: 'Rajesh Kumar',
              age: 32,
              gender: 'Male',
              migrantId: 'MIG001234',
              state: 'Bihar',
              district: 'Patna',
              currentLocation: 'Thiruvananthapuram',
              lastCheckup: '2024-09-20'
            },
            'HID123456790': {
              healthId: 'HID123456790',
              name: 'Priya Singh',
              age: 28,
              gender: 'Female',
              migrantId: 'MIG001235',
              state: 'Uttar Pradesh',
              district: 'Lucknow',
              currentLocation: 'Kochi',
              lastCheckup: '2024-09-18'
            },
            'HID123456791': {
              healthId: 'HID123456791',
              name: 'Amit Sharma',
              age: 35,
              gender: 'Male',
              migrantId: 'MIG001236',
              state: 'West Bengal',
              district: 'Kolkata',
              currentLocation: 'Kozhikode',
              lastCheckup: '2024-09-16'
            }
          };
          
          setVerifiedPatient(patientData[healthId]);
          setModalStep(2); // Use local modal state
        } else {
          alert('Health ID not found. Please check the ID and try again.');
        }
        setIsVerifying(false);
      }, 1500);
    };

    const handleSymptomToggle = (symptom) => {
      setHealthData(prev => ({
        ...prev,
        symptoms: prev.symptoms.includes(symptom)
          ? prev.symptoms.filter(s => s !== symptom)
          : [...prev.symptoms, symptom]
      }));
    };

    const addCustomField = () => {
      if (customFieldName && customFieldValue) {
        setHealthData(prev => ({
          ...prev,
          customFields: {
            ...prev.customFields,
            [customFieldName]: customFieldValue
          }
        }));
        setCustomFieldName('');
        setCustomFieldValue('');
      }
    };

    const handleFileUpload = (event) => {
      const files = Array.from(event.target.files);
      const newFiles = files.map(file => ({
        id: Date.now() + Math.random(),
        name: file.name,
        size: file.size,
        type: file.type,
        file: file,
        uploadDate: new Date().toISOString()
      }));
      setUploadedFiles(prev => [...prev, ...newFiles]);
    };

    const removeFile = (fileId) => {
      setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
    };

    const handleSubmit = () => {
      // Validate required fields
      const requiredFields = [];
      if (!healthData.bodyTemperature) requiredFields.push('Body Temperature');
      if (healthData.symptoms.length === 0) requiredFields.push('At least one Symptom');
      if (!healthData.diagnosis) requiredFields.push('Diagnosis');
      
      if (requiredFields.length > 0) {
        alert(`Please fill in the following required fields:\n• ${requiredFields.join('\n• ')}`);
        return;
      }

      // Create update record
      const updateRecord = {
        patientInfo: verifiedPatient,
        healthData: healthData,
        updatedBy: 'Current Medical Professional', // This would come from auth context
        updateDate: new Date().toISOString(),
        updateTime: new Date().toLocaleString()
      };

      console.log('Health update submitted:', updateRecord);
      
      // Show success message with details
      const filledFields = [];
      if (healthData.checkupDate) filledFields.push('Checkup Date');
      if (healthData.bodyTemperature) filledFields.push('Body Temperature');
      if (healthData.weight) filledFields.push('Weight');
      if (healthData.height) filledFields.push('Height');
      if (healthData.bloodPressure.systolic && healthData.bloodPressure.diastolic) filledFields.push('Blood Pressure');
      if (healthData.heartRate) filledFields.push('Heart Rate');
      if (healthData.symptoms.length > 0) filledFields.push(`${healthData.symptoms.length} Symptoms`);
      if (healthData.diagnosis) filledFields.push('Diagnosis');
      if (healthData.treatment) filledFields.push('Treatment');
      if (healthData.vaccination.given) filledFields.push('Vaccination');
      if (healthData.followUpDate) filledFields.push('Follow-up Date');
      if (Object.keys(healthData.customFields).length > 0) filledFields.push(`${Object.keys(healthData.customFields).length} Custom Fields`);
      
      alert(`✅ Health status updated successfully for ${verifiedPatient.name}!\n\nUpdated fields: ${filledFields.join(', ')}`);
      onClose();
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white p-6 border-b border-gray-200 rounded-t-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Health Status Update</h2>
                <p className="text-gray-600 mt-1">
                  {modalStep === 1 ? 'Verify patient Health ID' : 'Update patient health records'}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-6 w-6 text-gray-500" />
              </button>
            </div>
            
            {/* Progress Indicator */}
            <div className="flex items-center space-x-4">
              <div className={`flex items-center space-x-2 ${modalStep >= 1 ? 'text-green-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${modalStep >= 1 ? 'bg-green-600 text-white' : 'bg-gray-200'}`}>
                  1
                </div>
                <span className="font-medium">Verify Patient</span>
              </div>
              <div className={`h-0.5 flex-1 ${modalStep >= 2 ? 'bg-green-600' : 'bg-gray-200'}`}></div>
              <div className={`flex items-center space-x-2 ${modalStep >= 2 ? 'text-green-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${modalStep >= 2 ? 'bg-green-600 text-white' : 'bg-gray-200'}`}>
                  2
                </div>
                <span className="font-medium">Update Health Data</span>
              </div>
            </div>
          </div>

          <div className="p-6">
            {modalStep === 1 && (
              <div className="space-y-6">
                <div className="text-center py-8">
                  <div className="bg-green-100 p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                    <Search className="h-10 w-10 text-green-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Verify Patient Identity</h3>
                  <p className="text-gray-600 mb-6">Enter the patient's Health ID to verify their identity</p>
                  
                  <div className="max-w-md mx-auto">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Enter Health ID (e.g., HID123456789)"
                        value={healthId}
                        onChange={(e) => setHealthId(e.target.value.toUpperCase())}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 text-center text-lg font-mono"
                        disabled={isVerifying}
                      />
                    </div>
                    <div className="mt-3 text-sm text-gray-500 bg-blue-50 p-3 rounded-lg">
                      <p className="font-medium text-blue-800 mb-1">Demo Health IDs for testing:</p>
                      <p>• HID123456789 - Rajesh Kumar</p>
                      <p>• HID123456790 - Priya Singh</p>
                      <p>• HID123456791 - Amit Sharma</p>
                    </div>
                    <button
                      onClick={verifyHealthId}
                      disabled={!healthId.trim() || isVerifying}
                      className="w-full mt-4 bg-green-600 text-white py-3 px-6 rounded-xl hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center space-x-2"
                    >
                      {isVerifying ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                          <span>Verifying...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-5 w-5" />
                          <span>Verify Health ID</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {modalStep === 2 && verifiedPatient && (
              <div className="space-y-6">
                <div className="bg-green-50 p-4 rounded-xl border-2 border-green-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{verifiedPatient.name}</h3>
                      <p className="text-gray-600">Health ID: {verifiedPatient.healthId} | Age: {verifiedPatient.age} | {verifiedPatient.gender}</p>
                      <p className="text-sm text-gray-500">Last checkup: {verifiedPatient.lastCheckup}</p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                </div>

                {/* Checkup Date */}
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
                  <div className="max-w-md">
                    <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                      <Calendar className="h-4 w-4 text-blue-600" />
                      <span>Checkup Date</span>
                    </label>
                    <input
                      type="date"
                      value={healthData.checkupDate}
                      onChange={(e) => setHealthData(prev => ({ ...prev, checkupDate: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    />
                  </div>
                </div>

                {/* Vital Signs */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                    <Activity className="h-5 w-5 text-green-600" />
                    <span>Vital Signs</span>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                        <Thermometer className="h-4 w-4 text-red-500" />
                        <span>Body Temperature (°C)</span>
                        <span className="text-red-500 text-xs">*Required</span>
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="36.5"
                        value={healthData.bodyTemperature}
                        onChange={(e) => setHealthData(prev => ({ ...prev, bodyTemperature: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 required:border-red-300"
                        required
                      />
                    </div>                  <div className="space-y-2">
                    <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                      <Weight className="h-4 w-4 text-blue-500" />
                      <span>Weight (kg)</span>
                      <span className="text-gray-400 text-xs">Optional</span>
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="70.5"
                      value={healthData.weight}
                      onChange={(e) => setHealthData(prev => ({ ...prev, weight: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                      <Ruler className="h-4 w-4 text-purple-500" />
                      <span>Height (cm)</span>
                      <span className="text-gray-400 text-xs">Optional</span>
                    </label>
                    <input
                      type="number"
                      placeholder="175"
                      value={healthData.height}
                      onChange={(e) => setHealthData(prev => ({ ...prev, height: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                  </div>
                </div>

                {/* Blood Pressure & Heart Rate */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                    <Activity className="h-5 w-5 text-red-600" />
                    <span>Blood Pressure & Heart Rate</span>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                        <Activity className="h-4 w-4 text-red-500" />
                        <span>Blood Pressure (mmHg)</span>
                      </label>
                    <div className="flex space-x-2">
                      <input
                        type="number"
                        placeholder="120"
                        value={healthData.bloodPressure.systolic}
                        onChange={(e) => setHealthData(prev => ({ 
                          ...prev, 
                          bloodPressure: { ...prev.bloodPressure, systolic: e.target.value }
                        }))}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      />
                      <span className="self-center text-gray-500">/</span>
                      <input
                        type="number"
                        placeholder="80"
                        value={healthData.bloodPressure.diastolic}
                        onChange={(e) => setHealthData(prev => ({ 
                          ...prev, 
                          bloodPressure: { ...prev.bloodPressure, diastolic: e.target.value }
                        }))}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                      <Activity className="h-4 w-4 text-green-500" />
                      <span>Heart Rate (bpm)</span>
                    </label>
                    <input
                      type="number"
                      placeholder="72"
                      value={healthData.heartRate}
                      onChange={(e) => setHealthData(prev => ({ ...prev, heartRate: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                  </div>
                </div>

                {/* Symptoms */}
                <div className="space-y-3">
                  <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                    <AlertCircle className="h-4 w-4 text-orange-500" />
                    <span>Symptoms (Select all that apply)</span>
                    <span className="text-red-500 text-xs">*Required</span>
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                    {commonSymptoms.map(symptom => (
                      <button
                        key={symptom}
                        onClick={() => handleSymptomToggle(symptom)}
                        className={`p-2 text-sm rounded-lg border transition-all duration-200 ${
                          healthData.symptoms.includes(symptom)
                            ? 'bg-orange-100 text-orange-800 border-orange-300'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-orange-300'
                        }`}
                      >
                        {symptom}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                      <Stethoscope className="h-4 w-4 text-blue-500" />
                      <span>Diagnosis</span>
                      <span className="text-red-500 text-xs">*Required</span>
                    </label>
                    <textarea
                      placeholder="Enter diagnosis..."
                      value={healthData.diagnosis}
                      onChange={(e) => setHealthData(prev => ({ ...prev, diagnosis: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 h-20"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                      <FileText className="h-4 w-4 text-green-500" />
                      <span>Treatment</span>
                    </label>
                    <select
                      value={healthData.treatment}
                      onChange={(e) => setHealthData(prev => ({ ...prev, treatment: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    >
                      <option value="">Select treatment type</option>
                      {commonTreatments.map(treatment => (
                        <option key={treatment} value={treatment}>{treatment}</option>
                      ))}
                      <option value="other">Other (specify below)</option>
                    </select>
                    {healthData.treatment === 'other' && (
                      <textarea
                        placeholder="Specify other treatment..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 h-16 mt-2"
                      />
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                    <Syringe className="h-4 w-4 text-purple-500" />
                    <span>Vaccination</span>
                  </label>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center space-x-3 mb-3">
                      <input
                        type="checkbox"
                        id="vaccination-given"
                        checked={healthData.vaccination.given}
                        onChange={(e) => setHealthData(prev => ({
                          ...prev,
                          vaccination: { ...prev.vaccination, given: e.target.checked }
                        }))}
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />
                      <label htmlFor="vaccination-given" className="text-sm font-medium text-gray-700">
                        Vaccination administered
                      </label>
                    </div>
                    
                    {healthData.vaccination.given && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <select
                          value={healthData.vaccination.vaccine}
                          onChange={(e) => setHealthData(prev => ({
                            ...prev,
                            vaccination: { ...prev.vaccination, vaccine: e.target.value }
                          }))}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        >
                          <option value="">Select vaccine</option>
                          {commonVaccines.map(vaccine => (
                            <option key={vaccine} value={vaccine}>{vaccine}</option>
                          ))}
                        </select>
                        <input
                          type="date"
                          value={healthData.vaccination.date}
                          onChange={(e) => setHealthData(prev => ({
                            ...prev,
                            vaccination: { ...prev.vaccination, date: e.target.value }
                          }))}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        />
                        <input
                          type="date"
                          placeholder="Next due date"
                          value={healthData.vaccination.nextDue}
                          onChange={(e) => setHealthData(prev => ({
                            ...prev,
                            vaccination: { ...prev.vaccination, nextDue: e.target.value }
                          }))}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Additional Information - Expandable Section */}
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowAdditionalInfo(!showAdditionalInfo)}
                    className="w-full px-6 py-4 bg-gray-50 hover:bg-gray-100 flex items-center justify-between transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <Plus className={`h-5 w-5 text-blue-600 transition-transform ${showAdditionalInfo ? 'rotate-45' : ''}`} />
                      <span className="text-lg font-semibold text-gray-900">Additional Information</span>
                      <span className="text-sm text-gray-500">(Optional)</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      {uploadedFiles.length > 0 && (
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                          {uploadedFiles.length} file{uploadedFiles.length > 1 ? 's' : ''}
                        </span>
                      )}
                      <span>{showAdditionalInfo ? 'Hide' : 'Show'} Details</span>
                    </div>
                  </button>

                  {showAdditionalInfo && (
                    <div className="p-6 bg-white space-y-6">
                      {/* File Upload Section */}
                      <div className="space-y-4">
                        <h4 className="text-md font-semibold text-gray-900 flex items-center space-x-2">
                          <Upload className="h-4 w-4 text-green-600" />
                          <span>Upload Medical Reports</span>
                        </h4>
                        
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-400 transition-colors">
                          <input
                            type="file"
                            id="file-upload"
                            multiple
                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                            onChange={handleFileUpload}
                            className="hidden"
                          />
                          <label htmlFor="file-upload" className="cursor-pointer">
                            <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                            <p className="text-sm text-gray-600 mb-1">
                              <span className="text-green-600 font-medium">Click to upload</span> or drag and drop
                            </p>
                            <p className="text-xs text-gray-500">
                              Blood test reports, X-rays, prescriptions, etc. (PDF, JPG, PNG, DOC)
                            </p>
                          </label>
                        </div>

                        {/* Uploaded Files List */}
                        {uploadedFiles.length > 0 && (
                          <div className="space-y-2">
                            <h5 className="text-sm font-medium text-gray-700">Uploaded Files:</h5>
                            {uploadedFiles.map((file) => (
                              <div key={file.id} className="flex items-center justify-between bg-green-50 p-3 rounded-lg border border-green-200">
                                <div className="flex items-center space-x-3">
                                  <FileText className="h-4 w-4 text-green-600" />
                                  <div>
                                    <span className="text-sm font-medium text-gray-900">{file.name}</span>
                                    <p className="text-xs text-gray-500">
                                      {(file.size / 1024 / 1024).toFixed(2)} MB • {new Date(file.uploadDate).toLocaleString()}
                                    </p>
                                  </div>
                                </div>
                                <button
                                  onClick={() => removeFile(file.id)}
                                  className="text-red-500 hover:text-red-700 p-1"
                                  title="Remove file"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Custom Fields Section */}
                      <div className="space-y-4">
                        <h4 className="text-md font-semibold text-gray-900 flex items-center space-x-2">
                          <Plus className="h-4 w-4 text-blue-600" />
                          <span>Custom Health Fields</span>
                        </h4>
                        
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <div className="flex space-x-2 mb-3">
                            <input
                              type="text"
                              placeholder="Field name (e.g., Blood Sugar)"
                              value={customFieldName}
                              onChange={(e) => setCustomFieldName(e.target.value)}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            />
                            <input
                              type="text"
                              placeholder="Value (e.g., 120 mg/dL)"
                              value={customFieldValue}
                              onChange={(e) => setCustomFieldValue(e.target.value)}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            />
                            <button
                              onClick={addCustomField}
                              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                              Add
                            </button>
                          </div>
                          
                          {Object.keys(healthData.customFields).length > 0 && (
                            <div className="space-y-2">
                              {Object.entries(healthData.customFields).map(([key, value]) => (
                                <div key={key} className="flex items-center justify-between bg-white p-3 rounded border">
                                  <span className="text-sm"><strong>{key}:</strong> {value}</span>
                                  <button
                                    onClick={() => setHealthData(prev => {
                                      const newFields = { ...prev.customFields };
                                      delete newFields[key];
                                      return { ...prev, customFields: newFields };
                                    })}
                                    className="text-red-500 hover:text-red-700"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Additional Notes</label>
                    <textarea
                      placeholder="Any additional observations or notes..."
                      value={healthData.notes}
                      onChange={(e) => setHealthData(prev => ({ ...prev, notes: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 h-20"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                      <Calendar className="h-4 w-4 text-green-600" />
                      <span>Follow-up Date</span>
                    </label>
                    <input
                      type="date"
                      value={healthData.followUpDate}
                      onChange={(e) => setHealthData(prev => ({ ...prev, followUpDate: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                  <button
                    onClick={() => {
                      setModalStep(1);
                      setVerifiedPatient(null);
                      setHealthId('');
                    }}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Back to Verification
                  </button>
                  <button
                    onClick={handleSubmit}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                  >
                    <CheckCircle className="h-4 w-4" />
                    <span>Update Health Status</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="px-1">
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1">Overview of migrant health management system</p>
      </div>

      {/* Health Status Update Feature */}
      <div className="bg-gradient-to-r from-green-500 to-blue-600 rounded-2xl shadow-xl p-6 text-white">
        <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="bg-white/20 p-4 rounded-xl">
              <Stethoscope className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold mb-1">Health Status Update</h3>
              <p className="text-green-100">Update patient health records with comprehensive medical data</p>
            </div>
          </div>
          <button
            onClick={() => {
              setShowHealthUpdate(true);
            }}
            className="bg-white text-green-700 px-6 py-3 rounded-xl font-semibold hover:bg-green-50 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Update Health Status</span>
          </button>
        </div>
        
        {/* Feature Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/20">
          <div className="flex items-center space-x-3">
            <Thermometer className="h-5 w-5 text-green-200" />
            <span className="text-sm text-green-100">Vital Signs Tracking</span>
          </div>
          <div className="flex items-center space-x-3">
            <Syringe className="h-5 w-5 text-green-200" />
            <span className="text-sm text-green-100">Vaccination Records</span>
          </div>
          <div className="flex items-center space-x-3">
            <FileText className="h-5 w-5 text-green-200" />
            <span className="text-sm text-green-100">Treatment History</span>
          </div>
          <div className="flex items-center space-x-3">
            <Plus className="h-5 w-5 text-green-200" />
            <span className="text-sm text-green-100">Custom Fields</span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
        <StatCard
          icon={Users}
          title="Total Migrants"
          value={stats.totalMigrants.toLocaleString()}
          change={{ positive: true, value: 12 }}
          color="bg-green-500"
        />
        <StatCard
          icon={Building2}
          title="Hospitals"
          value={stats.totalHospitals}
          change={{ positive: true, value: 5 }}
          color="bg-purple-500"
        />
        <StatCard
          icon={Calendar}
          title="Medical Camps"
          value={stats.medicalCamps}
          change={{ positive: true, value: 8 }}
          color="bg-green-500"
        />
        <StatCard
          icon={AlertTriangle}
          title="Active Alerts"
          value={stats.activeAlerts}
          color="bg-red-500"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
        {/* Migrant Registration Trend */}
        <div className="bg-white p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Migrant Registration Trend</h3>
          <ResponsiveContainer width="100%" height={250} className="sm:!h-[300px]">
            <BarChart data={migrantData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip />
              <Bar dataKey="migrants" fill="#5CB338" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Common Symptoms */}
        <div className="bg-white p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Common Symptoms</h3>
          <ResponsiveContainer width="100%" height={250} className="sm:!h-[300px]">
            <PieChart>
              <Pie
                data={symptomsData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {symptomsData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hotspots and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
        {/* Active Hotspots */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">Active Hotspots</h3>
              <button className="flex items-center text-xs sm:text-sm text-green-600 hover:text-green-700">
                View all
                <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1" />
              </button>
            </div>
          </div>
          <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
            {hotspots.map((hotspot) => (
              <HotspotCard key={hotspot.id} hotspot={hotspot} />
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">Recent Activity</h3>
              <button className="flex items-center text-xs sm:text-sm text-green-600 hover:text-green-700">
                View all
                <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1" />
              </button>
            </div>
          </div>
          <div className="divide-y divide-gray-100">
            {recentActivity.map((activity) => (
              <ActivityItem key={activity.id} activity={activity} />
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-4 sm:p-6 rounded-xl shadow-lg border border-gray-100">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <button className="flex items-center space-x-3 p-3 sm:p-4 border-2 border-green-200 rounded-lg hover:border-green-300 transition-all duration-200 bg-white">
            <Users className="h-5 w-5 sm:h-6 sm:w-6 flex-shrink-0" style={{ color: '#5CB338' }} />
            <div className="text-left min-w-0">
              <p className="font-medium text-gray-900 text-sm sm:text-base">Add New Migrant</p>
              <p className="text-xs sm:text-sm text-gray-500">Register a new migrant</p>
            </div>
          </button>
          <button className="flex items-center space-x-3 p-3 sm:p-4 border-2 border-yellow-200 rounded-lg hover:border-yellow-300 transition-all duration-200 bg-white">
            <Calendar className="h-5 w-5 sm:h-6 sm:w-6 flex-shrink-0" style={{ color: '#ECE852' }} />
            <div className="text-left min-w-0">
              <p className="font-medium text-gray-900 text-sm sm:text-base">Schedule Camp</p>
              <p className="text-xs sm:text-sm text-gray-500">Create a medical camp</p>
            </div>
          </button>
          <button className="flex items-center space-x-3 p-3 sm:p-4 border-2 border-orange-200 rounded-lg hover:border-orange-300 transition-all duration-200 bg-white sm:col-span-2 lg:col-span-1">
            <Building2 className="h-5 w-5 sm:h-6 sm:w-6 flex-shrink-0" style={{ color: '#FFC145' }} />
            <div className="text-left min-w-0">
              <p className="font-medium text-gray-900 text-sm sm:text-base">Add Hospital</p>
              <p className="text-xs sm:text-sm text-gray-500">Register new hospital</p>
            </div>
          </button>
        </div>
      </div>

      {/* Health Update Modal */}
      {showHealthUpdate && (
        <HealthUpdateModal onClose={() => setShowHealthUpdate(false)} />
      )}
    </div>
  );
};

export default Dashboard;