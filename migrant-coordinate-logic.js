// Example implementation for migrants with actual coordinates

// 1. DATA STRUCTURE - If your migrants have actual coordinates:
const migrantsDataWithCoords = [
  {
    id: 1,
    name: "John Doe",
    currentLocation: "Thiruvananthapuram",
    latitude: 8.5241,    // Actual migrant location
    longitude: 76.9366,  // Actual migrant location
    status: "Healthy"
  },
  {
    id: 2,
    name: "Jane Smith",
    latitude: 9.9312,    // Different specific location
    longitude: 76.2673,
    status: "Critical"
  }
];

// 2. MODIFIED LOGIC - Individual markers for each migrant:
const migrantHotspots = React.useMemo(() => {
  if (!migrantsData || migrantsData.length === 0) return [];
  
  // Option A: Individual markers for each migrant
  return migrantsData.map((migrant, index) => {
    return {
      id: `MIG-${migrant.id}`,
      location: migrant.currentLocation || `Location ${index + 1}`,
      cases: 1, // Each marker represents 1 migrant
      severity: migrant.status === 'Critical' ? 'critical' : 
                migrant.status === 'Under Observation' ? 'observation' : 'healthy',
      description: `${migrant.name} - Status: ${migrant.status}`,
      latitude: migrant.latitude,
      longitude: migrant.longitude,
      migrantData: migrant // Store full migrant data
    };
  });
}, [migrantsData]);

// 3. CLUSTERED APPROACH - Group nearby migrants:
const migrantHotspots = React.useMemo(() => {
  if (!migrantsData || migrantsData.length === 0) return [];
  
  // Group migrants within 0.01 degrees (roughly 1km)
  const clusters = [];
  const processedMigrants = new Set();
  
  migrantsData.forEach((migrant, index) => {
    if (processedMigrants.has(migrant.id)) return;
    
    const cluster = [migrant];
    processedMigrants.add(migrant.id);
    
    // Find nearby migrants
    migrantsData.forEach((otherMigrant) => {
      if (processedMigrants.has(otherMigrant.id)) return;
      
      const distance = Math.sqrt(
        Math.pow(migrant.latitude - otherMigrant.latitude, 2) +
        Math.pow(migrant.longitude - otherMigrant.longitude, 2)
      );
      
      if (distance < 0.01) { // Within ~1km
        cluster.push(otherMigrant);
        processedMigrants.add(otherMigrant.id);
      }
    });
    
    // Create cluster marker
    const healthyCount = cluster.filter(m => m.status === 'Healthy').length;
    const observationCount = cluster.filter(m => m.status === 'Under Observation').length;
    const criticalCount = cluster.filter(m => m.status === 'Critical').length;
    
    let severity = 'healthy';
    if (criticalCount > 0) severity = 'critical';
    else if (observationCount > 0) severity = 'observation';
    
    clusters.push({
      id: `CLUSTER-${index}`,
      location: migrant.currentLocation || `Cluster ${index + 1}`,
      cases: cluster.length,
      severity: severity,
      description: `${cluster.length} migrants. Health: ${healthyCount} healthy, ${observationCount} observation, ${criticalCount} critical`,
      latitude: cluster.reduce((sum, m) => sum + m.latitude, 0) / cluster.length, // Average lat
      longitude: cluster.reduce((sum, m) => sum + m.longitude, 0) / cluster.length, // Average lng
      migrants: cluster // Store all migrants in cluster
    });
  });
  
  return clusters;
}, [migrantsData]);

// 4. RENDER WITH ACTUAL COORDINATES:
{migrantHotspots.map((hotspot) => (
  <Marker
    key={hotspot.id}
    position={[hotspot.latitude, hotspot.longitude]} // Use actual coordinates
    icon={createMigrantIcon(hotspot.severity)}
  >
    <Popup>
      <div className="p-2">
        <h4 className="font-semibold">{hotspot.location}</h4>
        <p className="text-sm text-gray-600">{hotspot.description}</p>
        {hotspot.migrants && (
          <div className="mt-2">
            <h5 className="font-medium">Migrants in this area:</h5>
            <ul className="text-xs">
              {hotspot.migrants.slice(0, 5).map(migrant => (
                <li key={migrant.id}>{migrant.name} - {migrant.status}</li>
              ))}
              {hotspot.migrants.length > 5 && (
                <li>... and {hotspot.migrants.length - 5} more</li>
              )}
            </ul>
          </div>
        )}
      </div>
    </Popup>
  </Marker>
))}