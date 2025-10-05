import React from 'react';
import { Paper, Typography, Box } from '@mui/material';
import { LocationOn as LocationIcon } from '@mui/icons-material';

const MapLegend = () => {
  const legendItems = [
    { color: '#d32f2f', label: 'High (70%+)', range: '70-100%' },
    { color: '#f57c00', label: 'Medium-High (50-69%)', range: '50-69%' },
    { color: '#1976d2', label: 'Medium (30-49%)', range: '30-49%' },
    { color: '#388e3c', label: 'Low (0-29%)', range: '0-29%' },
  ];

  return (
    <Paper sx={{ p: 2, mt: 2, backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <LocationIcon color="primary" />
        Map Legend
      </Typography>
      
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Weather condition probability levels across analyzed locations
      </Typography>
      
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
        {legendItems.map((item, index) => (
          <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 2, mb: 1 }}>
            <Box
              sx={{
                width: 20,
                height: 20,
                backgroundColor: item.color,
                borderRadius: '50%',
                border: '2px solid white',
                boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
              }}
            />
            <Typography variant="body2">
              {item.label}
            </Typography>
          </Box>
        ))}
      </Box>
      
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <Box
          sx={{
            width: 24,
            height: 24,
            backgroundColor: '#9c27b0',
            borderRadius: '50%',
            border: '3px solid white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '12px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          }}
        >
          📍
        </Box>
        <Typography variant="body2">
          <strong>Center Location</strong> - Your search origin point
        </Typography>
      </Box>
      
      <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
        • Marker size scales with probability percentage<br/>
        • Click on any marker for detailed information<br/>
        • Dashed circle shows search radius area
      </Typography>
    </Paper>
  );
};

export default MapLegend;