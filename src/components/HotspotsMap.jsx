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

// Custom marker icons for different severity levels
const createCustomIcon = (severity) => {
  const colors = {
    high: '#ef4444',
    medium: '#f59e0b', 
    low: '#10b981',
    critical: '#dc2626'
  };
  
  return L.divIcon({
    className: 'custom-div-icon',
    html: `
      <div style="
        background-color: ${colors[severity] || colors.medium}; 
        width: 24px; 
        height: 24px; 
        border-radius: 50%; 
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          width: 8px; 
          height: 8px; 
          background-color: white; 
          border-radius: 50%;
        "></div>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

const HotspotsMap = ({ hotspots, onHotspotClick }) => {
  const [geoData, setGeoData] = useState(null);
  const [hoveredRegion, setHoveredRegion] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [analysisData, setAnalysisData] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [detailsModalData, setDetailsModalData] = useState(null);
  const [modalAnalysisData, setModalAnalysisData] = useState(null);
  const [isModalAnalyzing, setIsModalAnalyzing] = useState(false);
  const mapRef = useRef();
  
  // Kerala center coordinates
  const center = [10.8505, 76.2711];

  // Function to close all popups
  const closeAllPopups = () => {
    if (mapRef.current) {
      mapRef.current.closePopup();
    }
  };
  
  useEffect(() => {
    // Load Kerala district boundaries
    fetch('/kerala-districts.json')
      .then(res => res.json())
      .then(data => setGeoData(data))
      .catch(err => console.error('Error loading geo data:', err));
  }, []);

  // Mock function for backend API call
  const analyzeRegionHealth = async (regionId, regionName) => {
    setIsAnalyzing(true);
    try {
      // Simulate API call to backend with ML analysis
      const response = await fetch('/api/analyze-region', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          regionId, 
          regionName,
          hotspots: hotspots.filter(h => h.location.includes(regionName))
        }),
      });
      
      if (!response.ok) {
        // Fallback to mock data if API not available
        const mockAnalysis = generateMockAnalysis(regionName);
        setAnalysisData(mockAnalysis);
        return;
      }
      
      const analysisResult = await response.json();
      setAnalysisData(analysisResult);
    } catch (error) {
      console.log('Using mock data for analysis');
      // Generate mock analysis data
      const mockAnalysis = generateMockAnalysis(regionName);
      setAnalysisData(mockAnalysis);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateMockAnalysis = (regionName) => {
    const regionHotspots = hotspots.filter(h => h.location.includes(regionName));
    const totalCases = regionHotspots.reduce((sum, h) => sum + h.cases, 0);
    const totalAffected = regionHotspots.reduce((sum, h) => sum + h.affectedPopulation, 0);
    
    return {
      region: {
        state: "Kerala",
        district: regionName,
        totalPopulation: totalAffected + Math.floor(Math.random() * 1000) + 500,
        totalChecked: totalAffected + Math.floor(totalCases * 1.2)
      },
      symptomClusters: regionHotspots.map((hotspot, index) => ({
        clusterId: `C${index + 1}`,
        symptoms: [hotspot.primarySymptom, "Fever"],
        peopleCount: hotspot.cases,
        reason: hotspot.description,
        severity: hotspot.severity,
        location: hotspot.location,
        needsCamp: hotspot.severity === 'high' || hotspot.cases > 50,
        criticalPatients: hotspot.severity === 'critical' ? Math.floor(hotspot.cases * 0.3) : 0,
        affectedWorkers: Array.from({ length: Math.min(hotspot.cases, 3) }, (_, i) => ({
          healthId: `WKR-${Math.floor(Math.random() * 9000) + 1000}`,
          name: `Patient ${i + 1}`,
          age: Math.floor(Math.random() * 40) + 20,
          localAddress: hotspot.location,
          symptoms: [hotspot.primarySymptom]
        }))
      })),
      mlAnalysisNotes: `Analysis completed for ${regionName}. ${
        regionHotspots.some(h => h.severity === 'high') 
          ? 'High priority medical camps recommended.' 
          : 'Moderate surveillance recommended.'
      } Total cases: ${totalCases}, affected population: ${totalAffected}.`,
      recommendations: {
        needsCamp: regionHotspots.some(h => h.severity === 'high' || h.cases > 50),
        criticalLevel: regionHotspots.some(h => h.severity === 'critical'),
        priority: regionHotspots.some(h => h.severity === 'high') ? 'HIGH' : 'MEDIUM'
      }
    };
  };

  const generateRegionalPDF = async () => {
    if (!analysisData) return;
    
    setIsGeneratingPdf(true);
    try {
      // Send data to Python PDF generator
      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(analysisData),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${analysisData.region.district}_health_report.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else {
        // Fallback: Open new window with analysis data for manual PDF generation
        const newWindow = window.open('', '_blank');
        newWindow.document.write(generatePDFPreview(analysisData));
        alert('PDF generation service unavailable. Please save the opened page as PDF manually.');
      }
    } catch (error) {
      console.error('PDF generation failed:', error);
      // Fallback: Show analysis data in alert or new window
      const newWindow = window.open('', '_blank');
      newWindow.document.write(generatePDFPreview(analysisData));
      alert('PDF generation service unavailable. Please save the opened page as PDF manually.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const generatePDFPreview = (data) => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Regional Health Report - ${data.region.district}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; }
          .section { margin: 20px 0; }
          .cluster { border: 1px solid #ddd; padding: 15px; margin: 10px 0; border-radius: 5px; }
          .critical { border-color: #dc2626; background-color: #fef2f2; }
          .high { border-color: #ef4444; background-color: #fef2f2; }
          .medium { border-color: #f59e0b; background-color: #fffbeb; }
          .low { border-color: #10b981; background-color: #f0fdf4; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Regional Health Report - ${data.region.district}</h1>
          <p>Public Health Surveillance Report</p>
        </div>
        
        <div class="section">
          <h2>Region Information</h2>
          <p><strong>State:</strong> ${data.region.state}</p>
          <p><strong>District:</strong> ${data.region.district}</p>
          <p><strong>Total Population:</strong> ${data.region.totalPopulation}</p>
          <p><strong>Total Checked:</strong> ${data.region.totalChecked}</p>
        </div>
        
        <div class="section">
          <h2>Health Analysis Summary</h2>
          <p><strong>Priority Level:</strong> ${data.recommendations.priority}</p>
          <p><strong>Medical Camp Needed:</strong> ${data.recommendations.needsCamp ? 'YES' : 'NO'}</p>
          <p><strong>Critical Patients:</strong> ${data.recommendations.criticalLevel ? 'YES' : 'NO'}</p>
        </div>
        
        <div class="section">
          <h2>Symptom Clusters</h2>
          ${data.symptomClusters.map(cluster => `
            <div class="cluster ${cluster.severity}">
              <h3>Cluster ID: ${cluster.clusterId}</h3>
              <p><strong>Location:</strong> ${cluster.location}</p>
              <p><strong>Symptoms:</strong> ${cluster.symptoms.join(', ')}</p>
              <p><strong>Affected Count:</strong> ${cluster.peopleCount}</p>
              <p><strong>Severity:</strong> ${cluster.severity}</p>
              <p><strong>Needs Camp:</strong> ${cluster.needsCamp ? 'YES' : 'NO'}</p>
              <p><strong>Critical Patients:</strong> ${cluster.criticalPatients}</p>
              <p><strong>Reason:</strong> ${cluster.reason}</p>
            </div>
          `).join('')}
        </div>
        
        <div class="section">
          <h2>ML Analysis Notes</h2>
          <p>${data.mlAnalysisNotes}</p>
        </div>
      </body>
      </html>
    `;
  };

  const getPopupContent = (hotspot) => (
    `
    <div class="p-2 min-w-[200px]">
      <div class="flex items-start space-x-2 mb-2">
        <div class="flex-1">
          <h3 class="font-bold text-gray-900 text-sm mb-1">${hotspot.location}</h3>
          <p class="text-xs text-gray-600">ID: ${hotspot.id}</p>
        </div>
        <span class="px-2 py-1 rounded-full text-xs font-semibold ${
          hotspot.severity === 'high' ? 'bg-red-100 text-red-800' :
          hotspot.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
          'bg-green-100 text-green-800'
        }">
          ${hotspot.severity}
        </span>
      </div>
      
      <div class="space-y-1 text-xs">
        <div class="flex items-center space-x-1">
          <span class="w-3 h-3 bg-red-500 rounded-full"></span>
          <span>${hotspot.cases} Active Cases</span>
        </div>
        <div class="flex items-center space-x-1">
          <span class="w-3 h-3 bg-orange-500 rounded-full"></span>
          <span>${hotspot.affectedPopulation} Affected</span>
        </div>
        <div class="flex items-center space-x-1">
          <span class="w-3 h-3 bg-blue-500 rounded-full"></span>
          <span>Primary: ${hotspot.primarySymptom}</span>
        </div>
      </div>
      
      <div class="mt-2 pt-2 border-t border-gray-200">
        <p class="text-xs text-gray-600">${hotspot.description}</p>
      </div>
      
      <button 
        onclick="window.dispatchEvent(new CustomEvent('hotspot-details', { detail: '${hotspot.id}' }))"
        class="mt-2 w-full bg-blue-600 text-white text-xs py-1 px-2 rounded hover:bg-blue-700 transition-colors"
      >
        View Details
      </button>
    </div>
    `
  );

  // Listen for custom events from popup buttons
  useEffect(() => {
    const handleHotspotDetails = (event) => {
      const hotspot = hotspots.find(h => h.id === event.detail);
      if (hotspot && onHotspotClick) {
        onHotspotClick(hotspot);
      }
    };

    const handleAnalyzeRegion = (event) => {
      const { id, name } = event.detail;
      
      // Close any existing modals first
      setShowDetailsModal(false);
      setDetailsModalData(null);
      setModalAnalysisData(null);
      setIsModalAnalyzing(false);
      
      // Close any open popups
      closeAllPopups();
      
      // Start analysis
      analyzeRegionHealth(id, name);
    };

    const handleViewRegionDetails = (event) => {
      const { id, name, hotspots: regionHotspots } = event.detail;
      
      // Close any existing modals and reset states
      setSelectedRegion(null);
      setAnalysisData(null);
      setShowDetailsModal(false);
      
      // Close any open popups
      closeAllPopups();
      
      // Set new modal data
      setDetailsModalData({
        regionId: id,
        regionName: name,
        hotspots: regionHotspots,
        totalCases: regionHotspots.reduce((sum, h) => sum + h.cases, 0),
        affectedPopulation: regionHotspots.reduce((sum, h) => sum + h.affectedPopulation, 0),
        activeSince: regionHotspots.length > 0 ? Math.min(...regionHotspots.map(h => new Date(h.firstReported).getTime())) : Date.now()
      });
      
      // Show modal after a brief delay to ensure cleanup
      setTimeout(() => {
        setShowDetailsModal(true);
      }, 100);
    };

    window.addEventListener('hotspot-details', handleHotspotDetails);
    window.addEventListener('analyze-region', handleAnalyzeRegion);
    window.addEventListener('view-region-details', handleViewRegionDetails);
    
    return () => {
      window.removeEventListener('hotspot-details', handleHotspotDetails);
      window.removeEventListener('analyze-region', handleAnalyzeRegion);
      window.removeEventListener('view-region-details', handleViewRegionDetails);
    };
  }, [hotspots, onHotspotClick]);

  const geoJsonStyle = (feature) => {
    const isHovered = hoveredRegion && hoveredRegion.properties.name === feature.properties.name;
    const isSelected = selectedRegion && selectedRegion.properties.name === feature.properties.name;
    
    return {
      fillColor: isSelected ? '#3b82f6' : isHovered ? '#93c5fd' : '#e5f3ff',
      weight: isSelected ? 3 : 2,
      opacity: 1,
      color: isSelected ? '#1d4ed8' : '#3b82f6',
      dashArray: isSelected ? '0' : '3',
      fillOpacity: isSelected ? 0.3 : isHovered ? 0.2 : 0.1
    };
  };

  const onEachFeature = (feature, layer) => {
    layer.on({
      mouseover: () => {
        setHoveredRegion(feature);
      },
      mouseout: () => {
        setHoveredRegion(null);
      },
      click: () => {
        // Close any existing modals first
        setShowDetailsModal(false);
        setDetailsModalData(null);
        setModalAnalysisData(null);
        setIsModalAnalyzing(false);
        
        setSelectedRegion(feature);
        setAnalysisData(null); // Reset previous analysis
        // Close any open popups when selecting a region
        layer.closePopup();
        closeAllPopups();
      }
    });

    // Bind popup with region information
    const regionHotspots = hotspots.filter(h => 
      h.location.toLowerCase().includes(feature.properties.name?.toLowerCase() || '')
    );
    
    // Only show popup if no modals are open
    layer.on('popupopen', () => {
      if (showDetailsModal || selectedRegion) {
        layer.closePopup();
      }
    });
    
    layer.bindPopup(`
      <div class="p-3 min-w-[250px]">
        <h3 class="font-bold text-lg mb-2">${feature.properties.name || 'Unknown Region'}</h3>
        <div class="space-y-2 text-sm">
          <div class="flex justify-between">
            <span>Active Hotspots:</span>
            <span class="font-semibold">${regionHotspots.length}</span>
          </div>
          <div class="flex justify-between">
            <span>Total Cases:</span>
            <span class="font-semibold">${regionHotspots.reduce((sum, h) => sum + h.cases, 0)}</span>
          </div>
          <div class="flex justify-between">
            <span>Affected Population:</span>
            <span class="font-semibold">${regionHotspots.reduce((sum, h) => sum + h.affectedPopulation, 0)}</span>
          </div>
        </div>
        <div class="mt-3 space-y-2">
          <button 
            onclick="window.dispatchEvent(new CustomEvent('view-region-details', { detail: { id: '${feature.properties.name}', name: '${feature.properties.name}', hotspots: ${JSON.stringify(regionHotspots)} } }))"
            class="w-full bg-green-600 text-white text-sm py-2 px-3 rounded hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
          >
            <span>👁️</span>
            <span>View Details</span>
          </button>
          <button 
            onclick="window.dispatchEvent(new CustomEvent('analyze-region', { detail: { id: '${feature.properties.name}', name: '${feature.properties.name}' } }))"
            class="w-full bg-blue-600 text-white text-sm py-2 px-3 rounded hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
          >
            <span>🔍</span>
            <span>Quick Analyze</span>
          </button>
        </div>
      </div>
    `);
  };

  return (
    <div className="w-full space-y-4">
      {/* Map Container */}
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
          
          {/* District boundaries */}
          {geoData && (
            <GeoJSON 
              data={geoData} 
              style={geoJsonStyle}
              onEachFeature={onEachFeature}
              key={hoveredRegion?.properties?.name || selectedRegion?.properties?.name}
            />
          )}
          
          {/* Hotspot markers */}
          {hotspots.map((hotspot) => (
            <Marker
              key={hotspot.id}
              position={[hotspot.coordinates.lat, hotspot.coordinates.lng]}
              icon={createCustomIcon(hotspot.severity)}
            >
              <Popup>
                <div dangerouslySetInnerHTML={{ __html: getPopupContent(hotspot) }} />
              </Popup>
            </Marker>
          ))}
        </MapContainer>
        
        {/* Relocate Button */}
        <button
          onClick={() => {
            if (mapRef.current) {
              mapRef.current.setView(center, 7);
            }
          }}
          className="relocate-button"
          title="Return to Kerala View"
        >
          🎯 Kerala
        </button>

        {/* Hover Info Overlay */}
        {hoveredRegion && (
          <div className="absolute top-4 right-4 bg-white p-3 rounded-lg shadow-lg border max-w-xs z-[1000]">
            <h4 className="font-semibold text-sm">{hoveredRegion.properties.name}</h4>
            <p className="text-xs text-gray-600 mt-1">Click to select and analyze this region</p>
          </div>
        )}
      </div>

      {/* Analysis Panel */}
      {selectedRegion && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-50"
            style={{ zIndex: 59999 }}
            onClick={() => {
              setSelectedRegion(null);
              setAnalysisData(null);
              closeAllPopups();
            }}
          ></div>
          
          {/* Analysis Panel */}
          <div className="analysis-panel bg-white rounded-lg border border-gray-200 p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold flex items-center space-x-2">
              <Search className="w-5 h-5 text-blue-600" />
              <span>Health Analysis - {selectedRegion.properties.name}</span>
            </h3>
            <button
              onClick={() => {
                setSelectedRegion(null);
                setAnalysisData(null);
                closeAllPopups();
              }}
              className="text-gray-500 hover:text-gray-700 text-xl font-bold"
            >
              ✕
            </button>
          </div>

          {!analysisData && !isAnalyzing && (
            (() => {
              const regionHotspots = hotspots.filter(h => 
                h.location.toLowerCase().includes(selectedRegion.properties.name?.toLowerCase() || '')
              );
              
              return (
                <div className="space-y-4">
                  {/* Region Overview */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Region Overview</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{regionHotspots.length}</div>
                        <div className="text-sm text-gray-600">Active Hotspots</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">{regionHotspots.reduce((sum, h) => sum + h.cases, 0)}</div>
                        <div className="text-sm text-gray-600">Total Cases</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600">{regionHotspots.reduce((sum, h) => sum + h.affectedPopulation, 0)}</div>
                        <div className="text-sm text-gray-600">Affected Population</div>
                      </div>
                    </div>
                  </div>

                  {/* Hotspot Details */}
                  {regionHotspots.length > 0 ? (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Active Hotspots in {selectedRegion.properties.name}</h4>
                      <div className="space-y-3 max-h-60 overflow-y-auto">
                        {regionHotspots.map((hotspot, index) => (
                          <div key={index} className="border border-gray-200 rounded-lg p-3">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <h5 className="font-medium text-gray-900">{hotspot.location}</h5>
                                <p className="text-sm text-gray-600">Primary: {hotspot.primarySymptom}</p>
                              </div>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                hotspot.severity === 'critical' ? 'bg-red-100 text-red-800' :
                                hotspot.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                                hotspot.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800'
                              }`}>
                                {hotspot.severity}
                              </span>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-sm">
                              <div>
                                <span className="text-gray-500">Cases:</span>
                                <span className="font-medium ml-1">{hotspot.cases}</span>
                              </div>
                              <div>
                                <span className="text-gray-500">Affected:</span>
                                <span className="font-medium ml-1">{hotspot.affectedPopulation}</span>
                              </div>
                              <div>
                                <span className="text-gray-500">Risk:</span>
                                <span className="font-medium ml-1">{hotspot.riskLevel}%</span>
                              </div>
                            </div>
                            <p className="text-xs text-gray-600 mt-2">{hotspot.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="text-green-600 mb-2">
                        <CheckCircle className="w-12 h-12 mx-auto" />
                      </div>
                      <p className="text-gray-600">No active hotspots in {selectedRegion.properties.name}</p>
                      <p className="text-sm text-gray-500 mt-1">This region appears to be healthy</p>
                    </div>
                  )}

                  {/* Action Button */}
                  <div className="pt-4 border-t border-gray-200">
                    <button
                      onClick={() => analyzeRegionHealth(selectedRegion.properties.name, selectedRegion.properties.name)}
                      className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                    >
                      <Search className="w-4 h-4" />
                      <span>Run ML Health Analysis</span>
                    </button>
                  </div>
                </div>
              );
            })()
          )}

          {isAnalyzing && (
            <div className="text-center py-8">
              <Loader className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" />
              <p className="text-gray-600">Analyzing regional health data...</p>
              <p className="text-sm text-gray-500 mt-1">Processing ML model predictions</p>
            </div>
          )}

          {analysisData && (
            <div className="space-y-4">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-sm text-gray-600">Population Checked</p>
                      <p className="font-semibold">{analysisData.region.totalChecked}</p>
                    </div>
                  </div>
                </div>
                
                <div className={`p-3 rounded-lg ${
                  analysisData.recommendations.priority === 'HIGH' 
                    ? 'bg-red-50' 
                    : 'bg-yellow-50'
                }`}>
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className={`w-5 h-5 ${
                      analysisData.recommendations.priority === 'HIGH' 
                        ? 'text-red-600' 
                        : 'text-yellow-600'
                    }`} />
                    <div>
                      <p className="text-sm text-gray-600">Priority Level</p>
                      <p className="font-semibold">{analysisData.recommendations.priority}</p>
                    </div>
                  </div>
                </div>
                
                <div className={`p-3 rounded-lg ${
                  analysisData.recommendations.needsCamp 
                    ? 'bg-orange-50' 
                    : 'bg-green-50'
                }`}>
                  <div className="flex items-center space-x-2">
                    <Activity className={`w-5 h-5 ${
                      analysisData.recommendations.needsCamp 
                        ? 'text-orange-600' 
                        : 'text-green-600'
                    }`} />
                    <div>
                      <p className="text-sm text-gray-600">Medical Camp</p>
                      <p className="font-semibold">
                        {analysisData.recommendations.needsCamp ? 'REQUIRED' : 'NOT NEEDED'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cluster Details */}
              <div>
                <h4 className="font-medium mb-2">Symptom Clusters Detected</h4>
                <div className="space-y-2">
                  {analysisData.symptomClusters.map((cluster, index) => (
                    <div 
                      key={index}
                      className={`p-3 rounded-lg border-l-4 ${
                        cluster.severity === 'critical' ? 'border-red-500 bg-red-50' :
                        cluster.severity === 'high' ? 'border-orange-500 bg-orange-50' :
                        cluster.severity === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                        'border-green-500 bg-green-50'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-sm">{cluster.location}</p>
                          <p className="text-xs text-gray-600">
                            {cluster.symptoms.join(', ')} • {cluster.peopleCount} affected
                          </p>
                          {cluster.criticalPatients > 0 && (
                            <p className="text-xs text-red-600 font-medium">
                              ⚠️ {cluster.criticalPatients} critical patients
                            </p>
                          )}
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          cluster.severity === 'critical' ? 'bg-red-100 text-red-800' :
                          cluster.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                          cluster.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {cluster.severity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ML Analysis Notes */}
              <div className="bg-gray-50 p-3 rounded-lg">
                <h4 className="font-medium text-sm mb-1">ML Analysis Summary</h4>
                <p className="text-sm text-gray-700">{analysisData.mlAnalysisNotes}</p>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-2">
                <button
                  onClick={generateRegionalPDF}
                  disabled={isGeneratingPdf}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {isGeneratingPdf ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      <span>Generating PDF...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Generate PDF Report</span>
                    </>
                  )}
                </button>
                
                <button
                  onClick={() => analyzeRegionHealth(selectedRegion.properties.name, selectedRegion.properties.name)}
                  disabled={isAnalyzing}
                  className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  <Search className="w-4 h-4" />
                  <span>Re-analyze</span>
                </button>
              </div>
            </div>
          )}
          </div>
        </>
      )}

      {/* Region Details Modal */}
      {showDetailsModal && detailsModalData && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-50"
            style={{ zIndex: 70000 }}
            onClick={() => {
              setShowDetailsModal(false);
              setDetailsModalData(null);
              setModalAnalysisData(null);
              setIsModalAnalyzing(false);
            }}
          ></div>
          
          {/* Details Modal */}
          <div 
            className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
            style={{ zIndex: 70001 }}
          >
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{detailsModalData.regionName}</h2>
                  <p className="text-sm text-gray-600">Regional Health Overview</p>
                </div>
                <button
                  onClick={() => {
                    setShowDetailsModal(false);
                    setDetailsModalData(null);
                    setModalAnalysisData(null);
                    setIsModalAnalyzing(false);
                  }}
                  className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-red-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-red-600">{detailsModalData.hotspots.length}</div>
                  <div className="text-sm text-red-700">Active Hotspots</div>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-orange-600">{detailsModalData.totalCases}</div>
                  <div className="text-sm text-orange-700">Total Cases</div>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-blue-600">{detailsModalData.affectedPopulation}</div>
                  <div className="text-sm text-blue-700">Affected Population</div>
                </div>
              </div>

              {/* Hotspots List */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Hotspots</h3>
                {detailsModalData.hotspots.length > 0 ? (
                  <div className="space-y-3">
                    {detailsModalData.hotspots.map((hotspot, index) => (
                      <div key={index} className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-gray-900">{hotspot.location}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            hotspot.severity === 'high' ? 'bg-red-100 text-red-800' :
                            hotspot.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {hotspot.severity}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{hotspot.description}</p>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Cases:</span>
                            <span className="font-medium ml-1">{hotspot.cases}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Affected:</span>
                            <span className="font-medium ml-1">{hotspot.affectedPopulation}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Primary:</span>
                            <span className="font-medium ml-1">{hotspot.primarySymptom}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <MapPin className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    <p>No active hotspots in this region</p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    analyzeRegionHealth(detailsModalData.regionId, detailsModalData.regionName);
                    setShowDetailsModal(false);
                  }}
                  disabled={isAnalyzing}
                  className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      <span>Analyze Region Health</span>
                    </>
                  )}
                </button>
                
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default HotspotsMap;