import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Chip,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  LinearProgress,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  LocationOn as LocationIcon,
  ThermostatAuto as ThermostatIcon,
  CloudQueue as CloudIcon,
  Air as WindIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import GeospatialDemo from '../components/GeospatialDemo';
import GeospatialMap from '../components/GeospatialMap';
import TestMap from '../components/TestMap';
import MapLegend from '../components/MapLegend';
import { generateMockGeospatialData, getMockConditions } from '../utils/mockGeospatialData';

const GeospatialSegmentation = () => {
  const [formData, setFormData] = useState({
    location: 'Accra, Ghana',
    month: 6,
    condition: 'very_wet',
    step: 0.5,
    range: 1.0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState(null);
  const [conditions, setConditions] = useState({});
  const [demoMode, setDemoMode] = useState(false);

  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

  useEffect(() => {
    fetchConditions();
  }, []);

  const fetchConditions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/conditions/`, {
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
        },
      });
      const data = await response.json();
      setConditions(data.weather_conditions || {});
    } catch (error) {
      console.error('Failed to fetch conditions, using mock data:', error);
      // Use mock data as fallback
      setConditions(getMockConditions());
      setDemoMode(true);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'step' || name === 'range' ? parseFloat(value) || 0 : value
    }));
  };

  const runDemoAnalysis = () => {
    setLoading(true);
    setError('');
    
    // Simulate API delay
    setTimeout(() => {
      const mockData = generateMockGeospatialData(
        formData.location || "Accra, Ghana",
        formData.condition || "very_wet"
      );
      
      const enhancedResults = {
        ...mockData,
        search_range: formData.range,
        search_step: formData.step,
        condition: formData.condition
      };
      
      setResults(enhancedResults);
      setLoading(false);
    }, 1500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResults(null);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/geospatial-segmentation/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      // Add search parameters to results for map display
      const enhancedResults = {
        ...data,
        search_range: formData.range,
        search_step: formData.step,
        condition: formData.condition
      };
      setResults(enhancedResults);
    } catch (error) {
      console.error('API failed, switching to demo mode:', error);
      setError('Backend unavailable - Running in demo mode with sample data');
      
      // Run demo analysis instead
      setTimeout(() => {
        const mockData = generateMockGeospatialData(
          formData.location || "Accra, Ghana",
          formData.condition || "very_wet"
        );
        
        const enhancedResults = {
          ...mockData,
          search_range: formData.range,
          search_step: formData.step,
          condition: formData.condition
        };
        
        setResults(enhancedResults);
        setDemoMode(true);
      }, 500);
    } finally {
      setLoading(false);
    }
  };

  const downloadResults = () => {
    if (!results) return;

    const csvData = convertToCSV(results);
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `geospatial_analysis_${results.center_location.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const convertToCSV = (data) => {
    const headers = ['Location', 'Latitude', 'Longitude', 'Probability (%)', 'Weather Condition', 'Years Total', 'Years Matching', 'Data Source'];
    const rows = data.results.map(result => [
      result.location,
      result.lat,
      result.lon,
      result.probability,
      result.weather_condition,
      result.years_total,
      result.years_matching,
      result.data_source
    ]);

    return [headers, ...rows]
      .map(row => row.map(field => 
        typeof field === 'string' && field.includes(',') 
          ? `"${field.replace(/"/g, '""')}"` 
          : field
      ).join(','))
      .join('\n');
  };

  const getConditionIcon = (condition) => {
    switch (condition) {
      case 'very_hot':
        return <ThermostatIcon color="error" />;
      case 'very_cold':
        return <ThermostatIcon color="primary" />;
      case 'very_wet':
        return <CloudIcon color="info" />;
      case 'very_windy':
        return <WindIcon color="action" />;
      default:
        return <LocationIcon />;
    }
  };

  const getProbabilityColor = (probability) => {
    if (probability >= 70) return 'error';
    if (probability >= 50) return 'warning';
    if (probability >= 30) return 'info';
    return 'success';
  };

  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom align="center">
        Geospatial Weather Analysis
      </Typography>
      <Typography variant="subtitle1" align="center" color="text.secondary" sx={{ mb: 4 }}>
        Analyze weather conditions across multiple nearby locations to find similar climate patterns
      </Typography>

      <GeospatialDemo />

      {/* Input Form */}
      <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Analysis Parameters
        </Typography>
        
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Center Location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g., Accra, New York, Paris"
                required
                helperText="The central point for the geospatial analysis"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Month</InputLabel>
                <Select
                  name="month"
                  value={formData.month}
                  onChange={handleChange}
                  label="Month"
                >
                  {months.map((month) => (
                    <MenuItem key={month.value} value={month.value}>
                      {month.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Weather Condition</InputLabel>
                <Select
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  label="Weather Condition"
                >
                  {Object.entries(conditions).map(([key, value]) => (
                    <MenuItem key={key} value={key}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getConditionIcon(key)}
                        {value.display_name || key}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Search Range (degrees)"
                name="range"
                type="number"
                value={formData.range}
                onChange={handleChange}
                inputProps={{ min: 0.1, max: 10, step: 0.1 }}
                helperText="How far to search around the center point"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Grid Step (degrees)"
                name="step"
                type="number"
                value={formData.step}
                onChange={handleChange}
                inputProps={{ min: 0.1, max: 2, step: 0.1 }}
                helperText="Resolution of the analysis grid"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
                <Typography variant="body2" color="text.secondary">
                  Grid size: {Math.pow(Math.floor(formData.range / formData.step) * 2 + 1, 2)} points
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={loading}
                  sx={{ minWidth: 200 }}
                >
                  {loading ? (
                    <>
                      <CircularProgress size={24} sx={{ mr: 1 }} />
                      Analyzing...
                    </>
                  ) : (
                    'Start Analysis'
                  )}
                </Button>
                
                <Button
                  type="button"
                  variant="outlined"
                  size="large"
                  onClick={runDemoAnalysis}
                  disabled={loading}
                  sx={{ minWidth: 150 }}
                >
                  Try Demo
                </Button>
                
                {demoMode && (
                  <Chip 
                    label="Demo Mode"
                    color="warning"
                    variant="outlined"
                    size="small"
                  />
                )}
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>

      {/* Results Display */}
      {results && (
        <Paper elevation={3} sx={{ p: 4 }}>
          {demoMode && (
            <Alert 
              severity="info" 
              sx={{ mb: 3 }}
              action={
                <Chip label="Demo Mode" color="warning" size="small" />
              }
            >
              <strong>Demo Mode Active:</strong> Displaying sample data since the backend endpoint is unavailable. 
              The map functionality is fully working - this demonstrates how real geospatial analysis results would be displayed.
            </Alert>
          )}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">
              Analysis Results
            </Typography>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={downloadResults}
            >
              Download CSV
            </Button>
          </Box>

          {/* Summary Cards */}
          <Grid container spacing={2} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Center Location
                  </Typography>
                  <Typography variant="h6">
                    {results.center_location}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Condition
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {getConditionIcon(results.condition)}
                    <Typography variant="h6">
                      {conditions[results.condition]?.display_name || results.condition}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Points Analyzed
                  </Typography>
                  <Typography variant="h6">
                    {results.successful_analyses} / {results.total_points_analyzed}
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={(results.successful_analyses / results.total_points_analyzed) * 100}
                    sx={{ mt: 1 }}
                  />
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Average Probability
                  </Typography>
                  <Typography variant="h6">
                    {results.results.length > 0 
                      ? (results.results.reduce((sum, r) => sum + r.probability, 0) / results.results.length).toFixed(1)
                      : 0}%
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Interactive Map */}
          <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
            <Typography variant="h6" gutterBottom>
              Interactive Results Map
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Explore locations with similar weather patterns. Markers show probability levels, 
              with size scaled by likelihood. Click markers for detailed information.
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} lg={8}>
                <GeospatialMap results={results} />
                {/* Test Map for debugging */}
                <Paper sx={{ p: 2, mt: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>Test Map (for debugging):</Typography>
                  <TestMap />
                </Paper>
              </Grid>
              <Grid item xs={12} lg={4}>
                <MapLegend />
              </Grid>
            </Grid>
          </Paper>

          {/* Top Results */}
          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">
                Top Locations (Highest Probability)
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                {results.results.slice(0, 6).map((result, index) => (
                  <Grid item xs={12} sm={6} md={4} key={index}>
                    <Card variant="outlined">
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                          <Typography variant="subtitle2" sx={{ fontSize: '0.875rem' }}>
                            #{index + 1}
                          </Typography>
                          <Chip 
                            label={`${result.probability}%`}
                            color={getProbabilityColor(result.probability)}
                            size="small"
                          />
                        </Box>
                        <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 1 }}>
                          {result.location}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Lat: {result.lat}, Lon: {result.lon}
                        </Typography>
                        <br />
                        <Typography variant="caption" color="text.secondary">
                          {result.years_matching}/{result.years_total} years matching
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </AccordionDetails>
          </Accordion>

          {/* Detailed Results Table */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">
                All Results ({results.results.length} locations)
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Rank</TableCell>
                      <TableCell>Location</TableCell>
                      <TableCell align="right">Latitude</TableCell>
                      <TableCell align="right">Longitude</TableCell>
                      <TableCell align="right">Probability (%)</TableCell>
                      <TableCell align="right">Years Matching</TableCell>
                      <TableCell align="right">Years Total</TableCell>
                      <TableCell>Data Source</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {results.results.map((result, index) => (
                      <TableRow key={index} hover>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell sx={{ maxWidth: 200 }}>
                          <Typography variant="body2" noWrap>
                            {result.location}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">{result.lat}</TableCell>
                        <TableCell align="right">{result.lon}</TableCell>
                        <TableCell align="right">
                          <Chip 
                            label={`${result.probability}%`}
                            color={getProbabilityColor(result.probability)}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell align="right">{result.years_matching}</TableCell>
                        <TableCell align="right">{result.years_total}</TableCell>
                        <TableCell>
                          <Chip label={result.data_source} size="small" variant="outlined" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </AccordionDetails>
          </Accordion>
        </Paper>
      )}
    </Container>
  );
};

export default GeospatialSegmentation;