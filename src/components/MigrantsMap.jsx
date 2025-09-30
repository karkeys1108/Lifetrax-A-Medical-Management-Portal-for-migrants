import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, AlertTriangle, Users, Activity, Search, FileText, Download, Loader, CheckCircle } from 'lucide-react';

// Fix for default markers in React Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons for migrant health status
const createMigrantIcon = (healthStatus) => {
  const colors = {
    healthy: '#10b981',
    observation: '#f59e0b', 
    critical: '#ef4444',
    mixed: '#6366f1'
  };
  
  return L.divIcon({
    className: 'custom-div-icon',
    html: `
      <div style="
        background-color: ${colors[healthStatus] || colors.mixed}; 
        width: 24px; 
        height: 24px; 
        border-radius: 50%; 
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 12px;
      ">
        👥
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

const MigrantsMap = ({ migrantsData }) => {
  const [geoData, setGeoData] = useState(null);
  const [hoveredRegion, setHoveredRegion] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [analysisData, setAnalysisData] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const mapRef = useRef();
  
  // Kerala center coordinates
  const center = [10.8505, 76.2711];
  
  // Kerala district coordinates mapping
  const keralaDistrictCoordinates = {
    'Thiruvananthapuram': [8.5241, 76.9366],
    'Kollam': [8.8810, 76.5840],
    'Pathanamthitta': [9.2648, 76.7870],
    'Alappuzha': [9.4981, 76.3388],
    'Kottayam': [9.5916, 76.5222],
    'Idukki': [9.8590, 77.0245],
    'Ernakulam': [9.9312, 76.2673],
    'Thrissur': [10.5276, 76.2144],
    'Palakkad': [10.7867, 76.6548],
    'Malappuram': [11.0410, 76.0788],
    'Kozhikode': [11.2588, 75.7804],
    'Wayanad': [11.6854, 76.1320],
    'Kannur': [11.8745, 75.3704],
    'Kasaragod': [12.4996, 74.9869],
    // Additional common location names
    'Kochi': [9.9312, 76.2673],
    'Trivandrum': [8.5241, 76.9366],
    'Calicut': [11.2588, 75.7804],
    'Cochin': [9.9312, 76.2673]
  };

  // Function to close all popups
  const closeAllPopups = () => {
    if (mapRef.current) {
      mapRef.current.closePopup();
    }
  };

  // Function to find Kerala district coordinates
  const getKeralaCoordinates = (locationName) => {
    if (!locationName) return center;
    
    // Try exact match first
    if (keralaDistrictCoordinates[locationName]) {
      return keralaDistrictCoordinates[locationName];
    }
    
    // Try case-insensitive match
    const lowerLocation = locationName.toLowerCase();
    for (const [district, coords] of Object.entries(keralaDistrictCoordinates)) {
      if (district.toLowerCase() === lowerLocation) {
        return coords;
      }
    }
    
    // Try partial match
    for (const [district, coords] of Object.entries(keralaDistrictCoordinates)) {
      if (district.toLowerCase().includes(lowerLocation) || lowerLocation.includes(district.toLowerCase())) {
        return coords;
      }
    }
    
    // Fallback to center with small random offset
    return [center[0] + (Math.random() - 0.5) * 0.3, center[1] + (Math.random() - 0.5) * 0.3];
  };

  // Transform migrantsData into hotspot-like format for the map
  useEffect(() => {
    // Load Kerala district boundaries
    fetch('/kerala-districts.json')
      .then(res => res.json())
      .then(data => setGeoData(data))
      .catch(err => console.error('Error loading geo data:', err));
  }, []);

  // Mock function for migrant analysis
  const analyzeMigrantRegion = async (regionName) => {
    setIsAnalyzing(true);
    try {
      const regionMigrants = migrantsData?.filter(m => m.currentLocation === regionName) || [];
      const healthyCount = regionMigrants.filter(m => m.status === 'Healthy').length;
      const observationCount = regionMigrants.filter(m => m.status === 'Under Observation').length;
      const criticalCount = regionMigrants.filter(m => m.status === 'Critical').length;
      
      const mockAnalysis = {
        region: {
          state: "Kerala",
          district: regionName,
          totalMigrants: regionMigrants.length,
          registeredMigrants: Math.floor(regionMigrants.length * 0.8)
        },
        healthStatus: {
          healthy: healthyCount,
          observation: observationCount,
          critical: criticalCount
        },
        mlAnalysisNotes: `Migrant analysis completed for ${regionName}. Total migrants: ${regionMigrants.length}. Health status: ${healthyCount} healthy, ${observationCount} under observation, ${criticalCount} critical.`,
        recommendations: [
          criticalCount > 0 ? "Set up emergency medical camps" : null,
          observationCount > 0 ? "Increase health monitoring frequency" : null,
          "Ensure access to basic healthcare facilities"
        ].filter(Boolean)
      };
      
      setAnalysisData(mockAnalysis);
    } catch (error) {
      console.error('Error analyzing migrant region:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handle region click for analysis
  const handleRegionClick = (feature) => {
    closeAllPopups();
    const regionName = feature.properties.NAME_1 || feature.properties.DISTRICT || feature.properties.name;
    setSelectedRegion(regionName);
    analyzeMigrantRegion(regionName);
  };

  // Handle region mouseover
  const handleRegionMouseOver = (feature) => {
    setHoveredRegion(feature.properties.NAME_1 || feature.properties.DISTRICT || feature.properties.name);
  };

  // Handle region mouseout
  const handleRegionMouseOut = () => {
    setHoveredRegion(null);
  };

  // GeoJSON style function
  const geoJsonStyle = (feature) => {
    const regionName = feature.properties.NAME_1 || feature.properties.DISTRICT || feature.properties.name;
    const regionMigrants = migrantsData?.filter(m => m.currentLocation === regionName) || [];
    const isHovered = hoveredRegion === regionName;
    const isSelected = selectedRegion === regionName;
    
    let fillColor = '#f0f9ff'; // Default light blue
    if (regionMigrants.length > 0) {
      const criticalCount = regionMigrants.filter(m => m.status === 'Critical').length;
      const observationCount = regionMigrants.filter(m => m.status === 'Under Observation').length;
      
      if (criticalCount > 0) fillColor = '#fee2e2'; // Light red
      else if (observationCount > 0) fillColor = '#fef3c7'; // Light yellow
      else fillColor = '#dcfce7'; // Light green
    }

    return {
      fillColor: isSelected ? '#3b82f6' : fillColor,
      weight: isHovered ? 3 : 1,
      opacity: 1,
      color: isSelected ? '#1d4ed8' : isHovered ? '#2563eb' : '#6b7280',
      dashArray: '',
      fillOpacity: isSelected ? 0.8 : isHovered ? 0.6 : 0.4
    };
  };

  // Transform migrantsData into hotspot-like format for the map
  const migrantHotspots = React.useMemo(() => {
    if (!migrantsData || migrantsData.length === 0) return [];
    
    // Group by currentLocation and create hotspot-like data
    const groupedByLocation = migrantsData.reduce((acc, migrant) => {
      const location = migrant.currentLocation;
      if (!acc[location]) {
        acc[location] = [];
      }
      acc[location].push(migrant);
      return acc;
    }, {});

    return Object.entries(groupedByLocation).map(([location, locationMigrants], index) => {
      const healthyCount = locationMigrants.filter(m => m.status === 'Healthy').length;
      const observationCount = locationMigrants.filter(m => m.status === 'Under Observation').length;
      const criticalCount = locationMigrants.filter(m => m.status === 'Critical').length;
      
      // Determine severity based on health status
      let severity = 'healthy';
      if (criticalCount > 0) severity = 'critical';
      else if (observationCount > locationMigrants.length * 0.3) severity = 'critical';
      else if (observationCount > 0) severity = 'observation';

      // Get coordinates for this location from Kerala districts
      const coordinates = getKeralaCoordinates(location);

      return {
        id: `MIG-${index + 1}`,
        location: location,
        cases: locationMigrants.length,
        severity: severity,
        description: `${locationMigrants.length} migrants in ${location}. Health status: ${healthyCount} healthy, ${observationCount} under observation, ${criticalCount} critical.`,
        latitude: coordinates[0],
        longitude: coordinates[1],
        healthStatus: {
          healthy: healthyCount,
          observation: observationCount,
          critical: criticalCount
        }
      };
    });
  }, [migrantsData]);

  if (!migrantsData || migrantsData.length === 0) {
    return (
      <div className="w-full h-96 flex items-center justify-center bg-gray-50 rounded-lg border border-gray-200">
        <div className="text-center">
          <div className="text-gray-400 mb-2">👥</div>
          <p className="text-gray-600">No migrant data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      <div className="w-full h-96 rounded-lg overflow-hidden border border-gray-300 relative" style={{ zIndex: 1 }}>
        <MapContainer 
          center={center} 
          zoom={7} 
          style={{ height: '100%', width: '100%' }}
          className="leaflet-container"
          ref={mapRef}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* Kerala District Boundaries */}
          {geoData && (
            <GeoJSON 
              data={geoData} 
              style={geoJsonStyle}
              onEachFeature={(feature, layer) => {
                const regionName = feature.properties.NAME_1 || feature.properties.DISTRICT || feature.properties.name;
                
                layer.on({
                  mouseover: () => handleRegionMouseOver(feature),
                  mouseout: handleRegionMouseOut,
                  click: () => handleRegionClick(feature)
                });

                // Add popup with immediate data display 
                const regionMigrants = migrantsData?.filter(m => m.currentLocation === regionName) || [];
                const healthyCount = regionMigrants.filter(m => m.status === 'Healthy').length;
                const observationCount = regionMigrants.filter(m => m.status === 'Under Observation').length;
                const criticalCount = regionMigrants.filter(m => m.status === 'Critical').length;

                layer.bindPopup(`
                  <div class="p-3 min-w-[200px]">
                    <h4 class="font-semibold text-base mb-2">${regionName}</h4>
                    <div class="space-y-2 text-sm">
                      <div class="flex justify-between">
                        <span>Total Migrants:</span>
                        <span class="font-semibold">${regionMigrants.length}</span>
                      </div>
                      <div class="space-y-1">
                        <div class="flex justify-between">
                          <span class="flex items-center">
                            <span class="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
                            Healthy:
                          </span>
                          <span class="font-semibold">${healthyCount}</span>
                        </div>
                        <div class="flex justify-between">
                          <span class="flex items-center">
                            <span class="w-2 h-2 bg-yellow-500 rounded-full mr-1"></span>
                            Observation:
                          </span>
                          <span class="font-semibold">${observationCount}</span>
                        </div>
                        <div class="flex justify-between">
                          <span class="flex items-center">
                            <span class="w-2 h-2 bg-red-500 rounded-full mr-1"></span>
                            Critical:
                          </span>
                          <span class="font-semibold">${criticalCount}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                `);
              }}
            />
          )}

          {/* Migrant Location Markers */}
          {migrantHotspots.map((hotspot) => (
            <Marker
              key={hotspot.id}
              position={[hotspot.latitude, hotspot.longitude]}
              icon={createMigrantIcon(hotspot.severity)}
            >
              <Popup>
                <div className="p-2">
                  <h4 className="font-semibold">{hotspot.location}</h4>
                  <p className="text-sm text-gray-600">{hotspot.description}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
        
        {/* Control Buttons */}
        <div className="absolute top-4 right-4" style={{ zIndex: 1000 }}>
          {/* Relocate Button */}
          <button
            onClick={() => mapRef.current?.setView(center, 7)}
            className="bg-white border border-gray-300 rounded-lg p-2 shadow-md hover:bg-gray-50 transition-colors"
            title="Center map on Kerala"
          >
            <MapPin className="h-5 w-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Analysis Panel */}
      {analysisData && (
        <div 
          className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6"
          style={{ zIndex: 60000 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-800 flex items-center">
              <Activity className="h-6 w-6 text-blue-600 mr-2" />
              Migrant Health Analysis - {analysisData.region.district}
            </h3>
            <button
              onClick={() => setAnalysisData(null)}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">Region Overview</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Total Migrants:</span>
                    <span className="font-semibold">{analysisData.region.totalMigrants}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Registered:</span>
                    <span className="font-semibold">{analysisData.region.registeredMigrants}</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-semibold text-green-800 mb-2">Health Status</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
                      Healthy:
                    </span>
                    <span className="font-semibold">{analysisData.healthStatus.healthy}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-yellow-500 rounded-full mr-1"></span>
                      Under Observation:
                    </span>
                    <span className="font-semibold">{analysisData.healthStatus.observation}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-1"></span>
                      Critical:
                    </span>
                    <span className="font-semibold">{analysisData.healthStatus.critical}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-semibold text-purple-800 mb-2">AI Analysis Notes</h4>
                <p className="text-sm text-gray-700">{analysisData.mlAnalysisNotes}</p>
              </div>
              
              <div className="bg-orange-50 p-4 rounded-lg">
                <h4 className="font-semibold text-orange-800 mb-2">Recommendations</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  {analysisData.recommendations.map((rec, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isAnalyzing && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center"
          style={{ zIndex: 70000 }}
        >
          <div className="bg-white rounded-lg p-6 flex items-center space-x-3">
            <Loader className="h-6 w-6 animate-spin text-blue-600" />
            <span className="text-lg font-medium">Analyzing migrant data...</span>
          </div>
        </div>
      )}

    </div>
  );
};

export default MigrantsMap;