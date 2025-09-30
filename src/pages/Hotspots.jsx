import React, { useState } from 'react';
import { 
  MapPin, 
  AlertTriangle, 
  TrendingUp, 
  Users, 
  Filter,
  Search,
  Eye,
  AlertCircle,
  Calendar,
  Activity,
  Map,
  List
} from 'lucide-react';
import HotspotsMap from '../components/HotspotsMap';
import { hotspotsData, migrantsData } from '../utils/dummyData';

const Hotspots = () => {
  const [hotspots, setHotspots] = useState(hotspotsData.map(hotspot => ({
    ...hotspot,
    coordinates: { lat: hotspot.latitude, lng: hotspot.longitude },
    primarySymptom: 'Fever',
    symptoms: ['Fever', 'Headache', 'Body Pain'],
    affectedPopulation: hotspot.cases,
    firstReported: '2024-09-18',
    lastUpdated: hotspot.lastUpdated,
    trend: hotspot.severity === 'high' ? 'increasing' : hotspot.severity === 'medium' ? 'stable' : 'decreasing',
    status: hotspot.severity === 'high' ? 'Active' : 'Monitoring',
    nearbyHospitals: [`${hotspot.location} Hospital`],
    medicalCamps: [`CAMP${Math.floor(Math.random() * 10).toString().padStart(3, '0')}`],
    riskLevel: hotspot.severity === 'high' ? 85 : hotspot.severity === 'medium' ? 60 : 35
  })));

  const [filteredHotspots, setFilteredHotspots] = useState(hotspots);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedHotspot, setSelectedHotspot] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'

  const severityOptions = ['high', 'medium', 'low'];
  const statusOptions = ['Active', 'Monitoring', 'Resolved', 'Critical'];

  React.useEffect(() => {
    let filtered = hotspots;

    if (searchTerm) {
      filtered = filtered.filter(hotspot =>
        hotspot.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hotspot.primarySymptom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hotspot.symptoms.some(symptom => 
          symptom.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    if (selectedSeverity) {
      filtered = filtered.filter(hotspot => hotspot.severity === selectedSeverity);
    }

    if (selectedStatus) {
      filtered = filtered.filter(hotspot => hotspot.status === selectedStatus);
    }

    setFilteredHotspots(filtered);
  }, [searchTerm, selectedSeverity, selectedStatus, hotspots]);

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'bg-orange-100 text-orange-800';
      case 'Monitoring': return 'bg-yellow-100 text-yellow-800';
      case 'Resolved': return 'bg-green-100 text-green-800';
      case 'Critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'increasing': return <TrendingUp className="h-4 w-4 text-red-600" />;
      case 'decreasing': return <TrendingUp className="h-4 w-4 text-green-600 transform rotate-180" />;
      case 'stable': return <div className="h-4 w-4 border-t-2 border-yellow-600"></div>;
      default: return <div className="h-4 w-4"></div>;
    }
  };

  const getRiskLevelColor = (riskLevel) => {
    if (riskLevel >= 80) return 'bg-red-500';
    if (riskLevel >= 60) return 'bg-yellow-500';
    if (riskLevel >= 40) return 'bg-orange-500';
    return 'bg-green-500';
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedSeverity('');
    setSelectedStatus('');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const handleViewDetails = (hotspot) => {
    setSelectedHotspot(hotspot);
    setShowDetails(true);
  };

  const HotspotDetailsModal = ({ hotspot, onClose }) => {
    if (!hotspot) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Hotspot Details</h2>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
          </div>
          
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Basic Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Location</label>
                  <p className="text-gray-900">{hotspot.location}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Hotspot ID</label>
                  <p className="text-gray-900">{hotspot.id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(hotspot.status)}`}>
                    {hotspot.status}
                  </span>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Severity</label>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(hotspot.severity)}`}>
                    {hotspot.severity.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Health Impact</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Active Cases</label>
                  <p className="text-2xl font-bold text-red-600">{hotspot.cases}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Affected Population</label>
                  <p className="text-2xl font-bold text-orange-600">{hotspot.affectedPopulation}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Primary Symptom</label>
                  <p className="text-gray-900">{hotspot.primarySymptom}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Trend</label>
                  <div className="flex items-center space-x-2">
                    {getTrendIcon(hotspot.trend)}
                    <span className="text-gray-900 capitalize">{hotspot.trend}</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Risk Assessment</h3>
              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Risk Level</span>
                  <span>{hotspot.riskLevel}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className={`h-3 rounded-full ${getRiskLevelColor(hotspot.riskLevel)}`}
                    style={{ width: `${hotspot.riskLevel}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Symptoms Reported</h3>
              <div className="flex flex-wrap gap-2">
                {hotspot.symptoms.map((symptom, index) => (
                  <span key={index} className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm">
                    {symptom}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Timeline</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">First Reported</label>
                  <p className="text-gray-900">{formatDate(hotspot.firstReported)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Last Updated</label>
                  <p className="text-gray-900">{formatDate(hotspot.lastUpdated)}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Response</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Nearby Hospitals</label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {hotspot.nearbyHospitals.map((hospital, index) => (
                      <span key={index} className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm">
                        {hospital}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Associated Medical Camps</label>
                  {hotspot.medicalCamps.length > 0 ? (
                    <div className="flex flex-wrap gap-2 mt-1">
                      {hotspot.medicalCamps.map((camp, index) => (
                        <span key={index} className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm">
                          {camp}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm mt-1">No medical camps scheduled</p>
                  )}
                </div>
              </div>
            </div>

            {hotspot.description && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                <p className="text-gray-700">{hotspot.description}</p>
              </div>
            )}
          </div>

          <div className="p-6 border-t border-gray-200">
            <div className="flex justify-end space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
              <button className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50">
                Create Alert
              </button>
              <button className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50">
                Schedule Camp
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Statistics summary
  const totalCases = hotspots.reduce((sum, hotspot) => sum + hotspot.cases, 0);
  const totalAffected = hotspots.reduce((sum, hotspot) => sum + hotspot.affectedPopulation, 0);
  const activeHotspots = hotspots.filter(h => h.status === 'Active' || h.status === 'Critical').length;
  const criticalHotspots = hotspots.filter(h => h.status === 'Critical').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Health Hotspots</h1>
          <p className="text-gray-600">Monitor and respond to health clusters and outbreak patterns</p>
        </div>
        <div className="flex items-center space-x-2 bg-white rounded-lg p-1 border border-gray-300">
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'list' 
                ? 'bg-gray-100 text-gray-900' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <List className="h-4 w-4" />
            <span>List View</span>
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'map' 
                ? 'bg-gray-100 text-gray-900' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Map className="h-4 w-4" />
            <span>Map View</span>
          </button>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Active Cases</p>
              <p className="text-2xl font-bold text-red-600 mt-2">{totalCases}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-500" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Affected Population</p>
              <p className="text-2xl font-bold text-orange-600 mt-2">{totalAffected}</p>
            </div>
            <Users className="h-8 w-8 text-orange-500" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Hotspots</p>
              <p className="text-2xl font-bold mt-2" style={{ color: '#FB4141' }}>{activeHotspots}</p>
            </div>
            <MapPin className="h-8 w-8" style={{ color: '#FB4141' }} />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Critical Alerts</p>
              <p className="text-2xl font-bold text-red-600 mt-2">{criticalHotspots}</p>
            </div>
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search hotspots by location or symptoms..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <Filter className="h-4 w-4" />
            <span>Filters</span>
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">All Severities</option>
                {severityOptions.map(severity => (
                  <option key={severity} value={severity}>{severity.toUpperCase()}</option>
                ))}
              </select>
              
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">All Status</option>
                {statusOptions.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-gray-600 hover:text-gray-900"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-gray-600">
          Showing {filteredHotspots.length} of {hotspots.length} hotspots
        </p>
      </div>

      {/* Hotspots View */}
      {viewMode === 'list' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHotspots.map((hotspot) => (
            <div key={hotspot.id} className="bg-white rounded-lg shadow-md hover:shadow-lg border border-gray-200 overflow-hidden transition-all duration-200 h-auto">
              {/* Header */}
              <div className="p-4 border-b border-gray-100">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className={`h-6 w-6 ${
                      hotspot.severity === 'critical' ? 'text-red-600' :
                      hotspot.severity === 'high' ? 'text-orange-600' :
                      hotspot.severity === 'medium' ? 'text-blue-600' :
                      'text-green-600'
                    }`} />
                    <div>
                      <h3 className="font-semibold text-gray-900 line-clamp-2">{hotspot.location}</h3>
                      <p className="text-sm text-gray-500">{hotspot.primarySymptom}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(hotspot.severity)}`}>
                    {hotspot.severity}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-4 space-y-3">
                {/* Key Stats */}
                <div className="grid grid-cols-3 gap-2 bg-gray-50 rounded-lg p-3">
                  <div className="text-center">
                    <p className="text-lg font-bold text-red-600">{hotspot.cases}</p>
                    <p className="text-xs text-gray-600">Cases</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-orange-600">{hotspot.affectedPopulation}</p>
                    <p className="text-xs text-gray-600">Affected</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-blue-600">{hotspot.riskLevel}%</p>
                    <p className="text-xs text-gray-600">Risk</p>
                  </div>
                </div>

                {/* Status & Trend */}
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-700">Status:</span>
                    <span className="text-sm text-blue-600">{hotspot.status}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    {getTrendIcon(hotspot.trend)}
                    <span className="text-sm text-gray-600 capitalize">{hotspot.trend}</span>
                  </div>
                </div>

                {/* Description */}
                <div className="text-sm text-gray-600 line-clamp-2">
                  {hotspot.description}
                </div>
              </div>

              {/* Actions */}
              <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                <span className="text-xs text-gray-500">
                  Updated: {formatDate(hotspot.lastUpdated)}
                </span>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => handleViewDetails(hotspot)}
                    className="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
        ))}  
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Kerala Health Hotspots Map</h3>
            <p className="text-gray-600">Interactive map showing health clusters across Kerala districts</p>
          </div>
          
          {/* Interactive Map */}
          <HotspotsMap 
            hotspots={filteredHotspots}
            onHotspotClick={(hotspot) => {
              setSelectedHotspot(hotspot);
              setShowDetails(true);
            }}
          />
          
          {/* Map Legend */}
          <div className="mt-4 flex justify-center space-x-6">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-sm text-gray-600">High Risk</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Medium Risk</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Low Risk</span>
            </div>
          </div>
          
          {/* Summary Stats */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <div>
                  <p className="text-sm font-medium text-red-800">Critical</p>
                  <p className="text-lg font-bold text-red-900">
                    {filteredHotspots.filter(h => h.severity === 'high').length}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
              <div className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-yellow-600" />
                <div>
                  <p className="text-sm font-medium text-yellow-800">Medium</p>
                  <p className="text-lg font-bold text-yellow-900">
                    {filteredHotspots.filter(h => h.severity === 'medium').length}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-green-800">Low Risk</p>
                  <p className="text-lg font-bold text-green-900">
                    {filteredHotspots.filter(h => h.severity === 'low').length}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-blue-800">Total Cases</p>
                  <p className="text-lg font-bold text-blue-900">
                    {filteredHotspots.reduce((sum, h) => sum + h.cases, 0)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {showDetails && (
        <HotspotDetailsModal
          hotspot={selectedHotspot}
          onClose={() => setShowDetails(false)}
        />
      )}
    </div>
  );
};

export default Hotspots;