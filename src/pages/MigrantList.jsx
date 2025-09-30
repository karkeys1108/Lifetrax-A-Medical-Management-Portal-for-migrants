import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  Plus, 
  Edit3, 
  Eye, 
  MapPin,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  Map,
  List
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import MigrantsMap from '../components/MigrantsMap';
import { migrantsData, sourceStates, keralaDistricts } from '../utils/dummyData';

const MigrantList = () => {
  const { user } = useAuth();
  const [migrants, setMigrants] = useState(migrantsData);

  const [filteredMigrants, setFilteredMigrants] = useState(migrants);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedScheme, setSelectedScheme] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMigrant, setSelectedMigrant] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'

  const states = sourceStates;
  const keralaDistrictNames = keralaDistricts.map(d => d.name);
  const statuses = ['Healthy', 'Under Observation', 'Critical'];
  const schemes = ['Awaz', 'PMJAY', 'None'];

  useEffect(() => {
    let filtered = migrants;

    if (searchTerm) {
      filtered = filtered.filter(migrant =>
        migrant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        migrant.healthId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        migrant.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedState) {
      filtered = filtered.filter(migrant => migrant.state === selectedState);
    }

    if (selectedStatus) {
      filtered = filtered.filter(migrant => migrant.status === selectedStatus);
    }

    if (selectedScheme) {
      filtered = filtered.filter(migrant => migrant.scheme === selectedScheme);
    }

    setFilteredMigrants(filtered);
  }, [searchTerm, selectedState, selectedStatus, selectedScheme, migrants]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Healthy': return 'bg-green-100 text-green-800';
      case 'Under Observation': return 'bg-yellow-100 text-yellow-800';
      case 'Critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Healthy': return <CheckCircle className="h-4 w-4" />;
      case 'Under Observation': return <Clock className="h-4 w-4" />;
      case 'Critical': return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedState('');
    setSelectedStatus('');
    setSelectedScheme('');
  };

  const handleViewDetails = (migrant) => {
    setSelectedMigrant(migrant);
    setShowDetails(true);
  };

  const MigrantDetailsModal = ({ migrant, onClose }) => {
    if (!migrant) return null;

    return (
      <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">Migrant Details</h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
          </div>
          
          <div className="p-6 space-y-6">
            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Basic Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Name</label>
                  <p className="text-gray-800">{migrant.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Health ID</label>
                  <p className="text-gray-800">{migrant.healthId}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Age</label>
                  <p className="text-gray-900">{migrant.age} years</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Gender</label>
                  <p className="text-gray-900">{migrant.gender}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">State</label>
                  <p className="text-gray-900">{migrant.state}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">District</label>
                  <p className="text-gray-900">{migrant.district}</p>
                </div>
              </div>
            </div>

            {/* Health Status */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Health Status</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Current Status</label>
                  <div className="flex items-center space-x-2 mt-1">
                    {getStatusIcon(migrant.status)}
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(migrant.status)}`}>
                      {migrant.status}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Last Checkup</label>
                  <p className="text-gray-900">{migrant.lastCheckup}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Vaccination Status</label>
                  <p className="text-gray-900">{migrant.vaccination}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Applied Scheme</label>
                  <p className="text-gray-900">{migrant.scheme}</p>
                </div>
              </div>
            </div>

            {/* Symptoms */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Current Symptoms</h3>
              {migrant.symptoms.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {migrant.symptoms.map((symptom, index) => (
                    <span key={index} className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-sm">
                      {symptom}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No symptoms reported</p>
              )}
            </div>

            {/* Contact Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Contact Information</h3>
              <div>
                <label className="text-sm font-medium text-gray-500">Phone Number</label>
                <p className="text-gray-900">{migrant.phone}</p>
              </div>
            </div>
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
                Update Record
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-full overflow-hidden">
      <div className="space-y-4 lg:space-y-6 w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 truncate">Migrant Records</h1>
          <p className="text-gray-600 mt-1">Search and manage migrant health records</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:space-x-4">
          <div className="flex items-center space-x-1 bg-white rounded-xl p-1 border-2 border-gray-200 shadow-sm w-full sm:w-auto">
            <button
              onClick={() => setViewMode('list')}
              className={`flex-1 sm:flex-none flex items-center justify-center space-x-2 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                viewMode === 'list' 
                  ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md' 
                  : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
              }`}
            >
              <List className="h-4 w-4" />
              <span className="hidden xs:inline sm:inline">List View</span>
              <span className="xs:hidden sm:hidden">List</span>
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`flex-1 sm:flex-none flex items-center justify-center space-x-2 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                viewMode === 'map' 
                  ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md' 
                  : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
              }`}
            >
              <Map className="h-4 w-4" />
              <span className="hidden xs:inline sm:inline">Map View</span>
              <span className="xs:hidden sm:hidden">Map</span>
            </button>
          </div>
          {user?.role === 'admin' && (
            <button className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5 font-semibold">
              <Plus className="h-4 w-4" />
              <span>Add Migrant</span>
            </button>
          )}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-3 sm:p-4 lg:p-6 rounded-2xl shadow-lg border border-gray-100 overflow-hidden w-full">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 gap-4 w-full">
          <div className="flex-1 max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, Health ID, or Migrant ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 pr-4 py-3 w-full border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 placeholder-gray-500"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center space-x-2 px-4 py-2 border-2 rounded-lg transition-all duration-200 bg-white ${
                showFilters 
                  ? 'border-green-400 text-green-700' 
                  : 'border-green-200 hover:border-green-300 text-gray-700'
              }`}
            >
              <Filter className="h-4 w-4" style={{ color: '#5CB338' }} />
              <span>Filters</span>
            </button>
            
            <button className="flex items-center space-x-2 px-4 py-2 border-2 border-orange-200 rounded-lg hover:border-orange-300 transition-all duration-200 bg-white">
              <Download className="h-4 w-4" style={{ color: '#FFC145' }} />
              <span>Export</span>
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">All States</option>
                {states.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
              
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">All Status</option>
                {statuses.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              
              <select
                value={selectedScheme}
                onChange={(e) => setSelectedScheme(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">All Schemes</option>
                {schemes.map(scheme => (
                  <option key={scheme} value={scheme}>{scheme}</option>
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
          Showing {filteredMigrants.length} of {migrants.length} migrants
        </p>
      </div>

      {/* Migrants View */}
      {viewMode === 'list' ? (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden w-full">
          <div className="overflow-x-auto w-full">
          <table className="w-full min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Migrant Details
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Origin & Current
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Health Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredMigrants.map((migrant) => (
                <tr key={migrant.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-800">{migrant.name}</div>
                      <div className="text-xs text-gray-500">{migrant.age} years, {migrant.gender}</div>
                      <div className="text-xs text-gray-500">ID: {migrant.id}</div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div>
                      <div className="text-sm text-gray-700">{migrant.state}, {migrant.district}</div>
                      <div className="text-sm font-medium" style={{ color: '#5CB338' }}>{migrant.currentLocation}, Kerala</div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(migrant.status)}
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(migrant.status)}`}>
                        {migrant.status}
                      </span>
                    </div>
                    {migrant.symptoms.length > 0 && (
                      <div className="text-xs text-red-600 mt-1">
                        {migrant.symptoms.slice(0, 2).join(', ')}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <button 
                      onClick={() => handleViewDetails(migrant)}
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-md text-sm font-medium transition-colors"
                    >
                      Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <MigrantsMap migrantsData={filteredMigrants} />
        </div>
      )}

      {/* Details Modal */}
      {showDetails && (
        <MigrantDetailsModal
          migrant={selectedMigrant}
          onClose={() => setShowDetails(false)}
        />
      )}
      </div>
    </div>
  );
};

export default MigrantList;