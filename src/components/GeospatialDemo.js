import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Alert,
  Paper,
} from '@mui/material';
import {
  LocationOn as LocationIcon,
  ThermostatAuto as ThermostatIcon,
  CloudQueue as CloudIcon,
  Air as WindIcon,
  GridOn as GridIcon,
} from '@mui/icons-material';

const GeospatialDemo = () => {
  const exampleResults = [
    { location: "Accra, Ghana", probability: 72.5, lat: 5.56, lon: -0.20 },
    { location: "Tema, Ghana", probability: 69.2, lat: 5.67, lon: -0.02 },
    { location: "Nsawam, Ghana", probability: 64.8, lat: 5.81, lon: -0.35 },
    { location: "Kasoa, Ghana", probability: 58.3, lat: 5.53, lon: -0.41 },
  ];

  return (
    <Box sx={{ mb: 4 }}>
      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>How it works:</strong> This tool analyzes weather patterns across a grid of nearby locations 
          to help you find areas with similar climate conditions. Perfect for agricultural planning, 
          event location scouting, or climate research.
        </Typography>
      </Alert>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <GridIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Grid Analysis
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Creates a grid of coordinate points around your center location and analyzes 
                weather conditions at each point using 25 years of historical data.
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>Parameters:</Typography>
                <Chip label="Range: Search radius in degrees" size="small" sx={{ mr: 1, mb: 1 }} />
                <Chip label="Step: Grid resolution" size="small" sx={{ mr: 1, mb: 1 }} />
                <Chip label="Condition: Weather pattern to find" size="small" sx={{ mr: 1, mb: 1 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <ThermostatIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Weather Conditions
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Analyze different weather extremes across your region:
              </Typography>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Chip 
                  icon={<ThermostatIcon />} 
                  label="Very Hot" 
                  color="error" 
                  size="small" 
                  variant="outlined"
                />
                <Chip 
                  icon={<ThermostatIcon />} 
                  label="Very Cold" 
                  color="primary" 
                  size="small" 
                  variant="outlined"
                />
                <Chip 
                  icon={<CloudIcon />} 
                  label="Very Wet" 
                  color="info" 
                  size="small" 
                  variant="outlined"
                />
                <Chip 
                  icon={<WindIcon />} 
                  label="Very Windy" 
                  color="default" 
                  size="small" 
                  variant="outlined"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Example Results: Very Hot Conditions in August around Accra
            </Typography>
            <Grid container spacing={2}>
              {exampleResults.map((result, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <Card variant="outlined" sx={{ height: '100%' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                          #{index + 1}
                        </Typography>
                        <Chip 
                          label={`${result.probability}%`}
                          color={result.probability >= 70 ? 'error' : result.probability >= 50 ? 'warning' : 'info'}
                          size="small"
                        />
                      </Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                        {result.location}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Lat: {result.lat}, Lon: {result.lon}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default GeospatialDemo;