// Mock data generator for geospatial analysis results

export const generateMockGeospatialData = (centerLocation = "Accra, Ghana", condition = "very_wet") => {
  // Base coordinates for Accra, Ghana
  const baseCoords = {
    "Accra, Ghana": { lat: 5.6037, lon: -0.1870 },
    "New York": { lat: 40.7128, lon: -74.0060 },
    "Paris": { lat: 48.8566, lon: 2.3522 },
    "London": { lat: 51.5074, lon: -0.1278 },
    "Tokyo": { lat: 35.6762, lon: 139.6503 }
  };

  const baseCoord = baseCoords[centerLocation] || baseCoords["Accra, Ghana"];
  
  const results = [];
  const locationNames = [
    "Tema", "Kumasi", "Cape Coast", "Tamale", "Takoradi", "Koforidua", 
    "Ho", "Sunyani", "Bolgatanga", "Wa", "Techiman", "Obuasi",
    "Winneba", "Kasoa", "Nkawkaw", "Bekwai", "Prestea", "Tarkwa"
  ];

  // Generate random nearby locations with varying probabilities
  for (let i = 0; i < 15; i++) {
    const latOffset = (Math.random() - 0.5) * 2; // +/- 1 degree
    const lonOffset = (Math.random() - 0.5) * 2; // +/- 1 degree
    
    const lat = baseCoord.lat + latOffset;
    const lon = baseCoord.lon + lonOffset;
    
    // Generate probability with some realistic distribution
    const probability = Math.floor(Math.random() * 100);
    const yearsTotal = Math.floor(Math.random() * 20) + 10; // 10-30 years
    const yearsMatching = Math.floor((probability / 100) * yearsTotal);
    
    const locationName = locationNames[i] || `Location ${i + 1}`;
    
    results.push({
      location: locationName,
      lat: parseFloat(lat.toFixed(4)),
      lon: parseFloat(lon.toFixed(4)),
      probability: probability,
      weather_condition: condition,
      years_total: yearsTotal,
      years_matching: yearsMatching,
      data_source: "ERA5"
    });
  }

  // Sort by probability (highest first)
  results.sort((a, b) => b.probability - a.probability);

  return {
    center_location: centerLocation,
    center_coordinates: {
      lat: baseCoord.lat,
      lon: baseCoord.lon
    },
    condition: condition,
    search_range: 1.0,
    search_step: 0.5,
    total_points_analyzed: 25,
    successful_analyses: results.length,
    results: results,
    analysis_metadata: {
      timestamp: new Date().toISOString(),
      analysis_duration: "2.3 seconds",
      data_source: "ERA5 Reanalysis",
      method: "Historical Pattern Matching"
    }
  };
};

export const getMockConditions = () => {
  return {
    very_wet: {
      display_name: "Very Wet",
      description: "Heavy rainfall conditions",
      threshold: "> 10mm/day"
    },
    very_hot: {
      display_name: "Very Hot",
      description: "Extremely high temperatures",
      threshold: "> 35°C"
    },
    very_cold: {
      display_name: "Very Cold", 
      description: "Extremely low temperatures",
      threshold: "< 5°C"
    },
    very_windy: {
      display_name: "Very Windy",
      description: "High wind speeds",
      threshold: "> 15 m/s"
    }
  };
};