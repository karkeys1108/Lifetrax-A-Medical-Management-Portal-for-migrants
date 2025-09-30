import React, { useState } from 'react';
import { 
  Calendar, 
  Plus, 
  Search, 
  Filter, 
  MapPin, 
  Users, 
  Building2, 
  Clock,
  Edit3,
  Eye,
  CheckCircle,
  AlertCircle,
  CalendarDays
} from 'lucide-react';
import { medicalCampsData } from '../utils/dummyData';

const MedicalCamps = () => {
  const [camps, setCamps] = useState(medicalCampsData.map(camp => ({
    ...camp,
    name: camp.title,
    hospital: camp.organizer,
    hospitalId: `HOSP${Math.floor(Math.random() * 10).toString().padStart(3, '0')}`,
    targetPopulation: camp.capacity,
    registeredParticipants: camp.registered,
    staff: ['Dr. Sharma', 'Dr. Kumar', 'Nurse Staff'],
    status: new Date(camp.date) > new Date() ? 'Upcoming' : 'Completed',
    description: `Health camp for ${camp.targetGroup}`,
    organizer: 'Health Department',
    contactPhone: camp.contact,
    services: camp.services
  })));

  const [filteredCamps, setFilteredCamps] = useState(camps);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCamp, setSelectedCamp] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const statusOptions = ['Upcoming', 'Ongoing', 'Completed', 'Cancelled'];
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  React.useEffect(() => {
    let filtered = camps;

    if (searchTerm) {
      filtered = filtered.filter(camp =>
        camp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        camp.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        camp.hospital.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedStatus) {
      filtered = filtered.filter(camp => camp.status === selectedStatus);
    }

    if (selectedMonth) {
      filtered = filtered.filter(camp => {
        const campDate = new Date(camp.date);
        const campMonth = campDate.toLocaleString('default', { month: 'long' });
        return campMonth === selectedMonth;
      });
    }

    setFilteredCamps(filtered);
  }, [searchTerm, selectedStatus, selectedMonth, camps]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Upcoming': return 'bg-yellow-100 text-yellow-800';
      case 'Ongoing': return 'bg-green-100 text-green-800';
      case 'Completed': return 'bg-gray-100 text-gray-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Upcoming': return <CalendarDays className="h-4 w-4" />;
      case 'Ongoing': return <Clock className="h-4 w-4" />;
      case 'Completed': return <CheckCircle className="h-4 w-4" />;
      case 'Cancelled': return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedStatus('');
    setSelectedMonth('');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const handleViewDetails = (camp) => {
    setSelectedCamp(camp);
    setShowDetails(true);
  };

  const AddCampModal = ({ onClose }) => {
    const [formData, setFormData] = useState({
      name: '',
      location: '',
      date: '',
      time: '',
      hospitalId: '',
      targetPopulation: '',
      services: [],
      description: '',
      organizer: '',
      contactPhone: ''
    });

    const availableServices = [
      'General Checkup', 'Vaccination', 'Blood Pressure Screening',
      'COVID-19 Vaccination', 'Flu Shots', 'Health Counseling',
      'Prenatal Care', 'Child Vaccination', 'Nutrition Counseling',
      'General Medicine', 'Basic Diagnostics', 'Health Education'
    ];

    const hospitals = [
      { id: 'HOSP001', name: 'City General Hospital' },
      { id: 'HOSP002', name: 'Metro Medical Center' },
      { id: 'HOSP003', name: 'Community Health Center' },
      { id: 'HOSP004', name: 'Rural Health Clinic' }
    ];

    const handleSubmit = (e) => {
      e.preventDefault();
      // Add camp logic here
      console.log('Adding camp:', formData);
      onClose();
    };

    const handleServiceChange = (service) => {
      setFormData(prev => ({
        ...prev,
        services: prev.services.includes(service)
          ? prev.services.filter(s => s !== service)
          : [...prev.services, service]
      }));
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Schedule New Medical Camp</h2>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Camp Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Health Screening Camp - Location"
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Location *</label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Community Center, Address"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Date *</label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Time *</label>
                <input
                  type="text"
                  required
                  value={formData.time}
                  onChange={(e) => setFormData({...formData, time: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  placeholder="09:00 AM - 05:00 PM"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Associated Hospital *</label>
                <select
                  required
                  value={formData.hospitalId}
                  onChange={(e) => setFormData({...formData, hospitalId: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Select Hospital</option>
                  {hospitals.map(hospital => (
                    <option key={hospital.id} value={hospital.id}>{hospital.name}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Target Population</label>
                <input
                  type="number"
                  value={formData.targetPopulation}
                  onChange={(e) => setFormData({...formData, targetPopulation: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Expected number of participants"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Organizer *</label>
                <input
                  type="text"
                  required
                  value={formData.organizer}
                  onChange={(e) => setFormData({...formData, organizer: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Dr. Name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Contact Phone *</label>
                <input
                  type="tel"
                  required
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({...formData, contactPhone: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  placeholder="+91-XX-XXXXXXXX"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={3}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                placeholder="Brief description of the camp and its objectives"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Services Offered</label>
              <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                {availableServices.map(service => (
                  <label key={service} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.services.includes(service)}
                      onChange={() => handleServiceChange(service)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">{service}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Schedule Camp
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const CampDetailsModal = ({ camp, onClose }) => {
    if (!camp) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Camp Details</h2>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
          </div>
          
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Basic Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Camp Name</label>
                  <p className="text-gray-900">{camp.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Camp ID</label>
                  <p className="text-gray-900">{camp.id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <div className="flex items-center space-x-2 mt-1">
                    {getStatusIcon(camp.status)}
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(camp.status)}`}>
                      {camp.status}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Organizer</label>
                  <p className="text-gray-900">{camp.organizer}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Schedule & Location</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Date</label>
                  <p className="text-gray-900">{formatDate(camp.date)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Time</label>
                  <p className="text-gray-900">{camp.time}</p>
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-500">Location</label>
                  <p className="text-gray-900">{camp.location}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Hospital & Staff</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Associated Hospital</label>
                  <p className="text-gray-900">{camp.hospital}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Contact Phone</label>
                  <p className="text-gray-900">{camp.contactPhone}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Assigned Staff</label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {camp.staff.map((member, index) => (
                      <span key={index} className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm">
                        {member}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Services & Participation</h3>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Target Population</label>
                  <p className="text-gray-900">{camp.targetPopulation} people</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Registered Participants</label>
                  <p className="text-gray-900">{camp.registeredParticipants} people</p>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Registration Rate</span>
                  <span>{Math.round((camp.registeredParticipants / camp.targetPopulation) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full" 
                    style={{ width: `${(camp.registeredParticipants / camp.targetPopulation) * 100}%` }}
                  ></div>
                </div>
              </div>
              <div className="mt-4">
                <label className="text-sm font-medium text-gray-500">Services Offered</label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {camp.services.map((service, index) => (
                    <span key={index} className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm">
                      {service}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {camp.description && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                <p className="text-gray-700">{camp.description}</p>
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
                Edit Camp
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Medical Camps</h1>
          <p className="text-gray-600">Schedule and manage medical camps for migrant populations</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 bg-white text-gray-700 border border-gray-300 px-4 py-2.5 rounded-lg hover:bg-gray-50 transition-colors shadow-sm font-medium"
        >
          <Plus className="h-4 w-4" />
          <span>Schedule Camp</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search camps..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
          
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
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">All Months</option>
                {months.map(month => (
                  <option key={month} value={month}>{month}</option>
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
          Showing {filteredCamps.length} of {camps.length} medical camps
        </p>
      </div>

      {/* Camps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCamps.map((camp) => (
          <div key={camp.id} className="bg-white rounded-lg shadow-md hover:shadow-lg border border-gray-200 overflow-hidden transition-all duration-200 h-auto">
            {/* Header */}
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-6 w-6 text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900 line-clamp-2">{camp.name}</h3>
                    <p className="text-sm text-gray-500">{formatDate(camp.date)}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(camp.status)}`}>
                  {camp.status}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="p-4 space-y-3">
              {/* Time & Location */}
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Clock className="h-3 w-3" />
                  <span>{camp.time}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <MapPin className="h-3 w-3" />
                  <span className="line-clamp-1">{camp.location}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Building2 className="h-3 w-3" />
                  <span className="line-clamp-1">{camp.hospital}</span>
                </div>
              </div>

              {/* Participation Stats */}
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Participants</span>
                  <span className="text-sm font-bold text-gray-900">
                    {camp.registeredParticipants}/{camp.targetPopulation}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${Math.min((camp.registeredParticipants / camp.targetPopulation) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>

              {/* Services */}
              <div>
                <div className="flex flex-wrap gap-1">
                  {camp.services.slice(0, 2).map((service, index) => (
                    <span key={index} className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                      {service}
                    </span>
                  ))}
                  {camp.services.length > 2 && (
                    <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                      +{camp.services.length - 2}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
              <span className="text-xs text-gray-500">
                By: {camp.organizer}
              </span>
              <div className="flex space-x-2">
                <button 
                  onClick={() => handleViewDetails(camp)}
                  className="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                >
                  View Details
                </button>
                <button className="p-1 text-gray-400 hover:text-gray-600">
                  <Edit3 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modals */}
      {showAddModal && <AddCampModal onClose={() => setShowAddModal(false)} />}
      {showDetails && (
        <CampDetailsModal
          camp={selectedCamp}
          onClose={() => setShowDetails(false)}
        />
      )}
    </div>
  );
};

export default MedicalCamps;