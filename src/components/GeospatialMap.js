import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './GeospatialMap.css';
import { Box, Typography, CircularProgress } from '@mui/material';

// Fix for default markers in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons for different probability levels
const createCustomIcon = (color, probability) => {
  const size = Math.max(15, Math.min(30, probability / 3)); // Scale marker size by probability
  
  return L.divIcon({
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        background-color: ${color};
        border: 2px solid white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: ${Math.max(8, size/3)}px;
        font-weight: bold;
        color: white;
        box-shadow: 0 2px 5px rgba(0,0,0,0.3);
      ">${probability}%</div>
    `,
    className: 'custom-marker',
    iconSize: [size, size],
    iconAnchor: [size/2, size/2],
    popupAnchor: [0, -size/2]
  });
};

const getMarkerColor = (probability) => {
  if (probability >= 70) return '#d32f2f'; // Red for high probability
  if (probability >= 50) return '#f57c00'; // Orange for medium-high
  if (probability >= 30) return '#1976d2'; // Blue for medium
  return '#388e3c'; // Green for low
};

const GeospatialMap = ({ results }) => {
  useEffect(() => {
    // Force Leaflet to invalidate size when component mounts
    const timer = setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  if (!results) {
    // Show a default world map when no results are available
    return (
      <Box sx={{ height: '500px', width: '100%', borderRadius: 2, overflow: 'hidden', position: 'relative' }}>
        <MapContainer
          center={[20, 0]}
          zoom={2}
          style={{ height: '100%', width: '100%', zIndex: 1 }}
          scrollWheelZoom={true}
          zoomControl={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 1000,
            background: 'rgba(255, 255, 255, 0.9)',
            padding: '16px',
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            <Typography variant="h6" color="text.secondary">
              Run a geospatial analysis to see location results
            </Typography>
          </div>
        </MapContainer>
      </Box>
    );
  }

  if (!results.results || results.results.length === 0) {
    return (
      <Box 
        sx={{ 
          height: '500px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          bgcolor: 'grey.100',
          borderRadius: 2,
          flexDirection: 'column',
          gap: 2
        }}
      >
        <Typography variant="h6" color="text.secondary">
          No location data available
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Run a geospatial analysis to see results on the map
        </Typography>
      </Box>
    );
  }

  // Find center coordinates (should be the center location from the analysis)
  const centerLat = results.center_coordinates?.lat || results.results[0]?.lat || 0;
  const centerLon = results.center_coordinates?.lon || results.results[0]?.lon || 0;
  
  // Calculate bounds to fit all markers
  const lats = results.results.map(r => r.lat);
  const lons = results.results.map(r => r.lon);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  
  const bounds = [
    [minLat - 0.1, minLon - 0.1],
    [maxLat + 0.1, maxLon + 0.1]
  ];

  // Sort results by probability for better layering (highest probability on top)
  const sortedResults = [...results.results].sort((a, b) => b.probability - a.probability);

  return (
    <Box sx={{ height: '500px', width: '100%', borderRadius: 2, overflow: 'hidden', position: 'relative' }}>
      <MapContainer
        key={`map-${results.results.length}-${centerLat}-${centerLon}`}
        bounds={bounds}
        style={{ height: '100%', width: '100%', zIndex: 1 }}
        scrollWheelZoom={true}
        zoomControl={true}
        whenCreated={(map) => {
          setTimeout(() => {
            map.invalidateSize();
          }, 100);
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Center location marker (larger, distinct marker) */}
        <Marker 
          position={[centerLat, centerLon]}
          icon={L.divIcon({
            html: `
              <div style="
                width: 40px;
                height: 40px;
                background-color: #9c27b0;
                border: 3px solid white;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 16px;
                font-weight: bold;
                color: white;
                box-shadow: 0 3px 8px rgba(0,0,0,0.4);
              ">📍</div>
            `,
            className: 'center-marker',
            iconSize: [40, 40],
            iconAnchor: [20, 20],
            popupAnchor: [0, -20]
          })}
        >
          <Popup>
            <div>
              <h4 style={{ margin: '0 0 8px 0', color: '#9c27b0' }}>Center Location</h4>
              <p style={{ margin: '4px 0' }}><strong>Location:</strong> {results.center_location}</p>
              <p style={{ margin: '4px 0' }}><strong>Coordinates:</strong> {centerLat.toFixed(4)}, {centerLon.toFixed(4)}</p>
              <p style={{ margin: '4px 0' }}><strong>Condition:</strong> {results.condition}</p>
            </div>
          </Popup>
        </Marker>

        {/* Analysis area circle */}
        <Circle
          center={[centerLat, centerLon]}
          radius={(results.search_range || 1) * 111000} // Convert degrees to meters (approximate)
          pathOptions={{
            color: '#9c27b0',
            fillColor: '#9c27b0',
            fillOpacity: 0.1,
            weight: 2,
            dashArray: '5, 5'
          }}
        />
        
        {/* Results markers */}
        {sortedResults.map((result, index) => (
          <Marker
            key={index}
            position={[result.lat, result.lon]}
            icon={createCustomIcon(getMarkerColor(result.probability), result.probability)}
          >
            <Popup>
              <div>
                <h4 style={{ margin: '0 0 8px 0', color: getMarkerColor(result.probability) }}>
                  {result.location}
                </h4>
                <p style={{ margin: '4px 0' }}><strong>Probability:</strong> {result.probability}%</p>
                <p style={{ margin: '4px 0' }}><strong>Coordinates:</strong> {result.lat.toFixed(4)}, {result.lon.toFixed(4)}</p>
                <p style={{ margin: '4px 0' }}><strong>Years Matching:</strong> {result.years_matching} / {result.years_total}</p>
                <p style={{ margin: '4px 0' }}><strong>Weather Condition:</strong> {result.weather_condition}</p>
                <p style={{ margin: '4px 0' }}><strong>Data Source:</strong> {result.data_source}</p>
                <div style={{ marginTop: '8px', fontSize: '12px', color: '#666' }}>
                  Rank #{index + 1} out of {results.results.length}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </Box>
  );
};

export default GeospatialMap;