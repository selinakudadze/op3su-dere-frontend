import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Chip,
  Alert,
  Button,
  Stack,
  Snackbar,
} from '@mui/material';
import { Download, Description, GetApp } from '@mui/icons-material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import ElderAdvice from '../components/ElderAdvice';

const Dashboard = () => {
  const [analysisData, setAnalysisData] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  useEffect(() => {
    const data = localStorage.getItem('weatherAnalysis');
    if (data) {
      const parsed = JSON.parse(data);
      setAnalysisData(parsed);
      prepareChartData(parsed);
    }
  }, []);

  const prepareChartData = (data) => {
    if (!data.year_details) return;

    const chartData = data.year_details.map(year => ({
      year: year.year,
      ...year.values,
      matched: year.matched ? 1 : 0,
    }));

    setChartData(chartData);
  };

  const getYAxisDomain = (variable) => {
    if (!chartData.length) return ['auto', 'auto'];
    
    const values = chartData.map(item => item[variable]).filter(val => val !== undefined && val !== null);
    if (values.length === 0) return ['auto', 'auto'];
    
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min;
    
    // Add 10% padding above and below
    const padding = range * 0.1;
    const domainMin = Math.max(0, min - padding); // Don't go below 0 unless data is negative
    const domainMax = max + padding;
    
    // If the minimum value is significantly above 0 (more than 10% of the range), start from a calculated minimum
    if (min > range * 0.1) {
      return [domainMin, domainMax];
    }
    
    return [0, domainMax];
  };

  const downloadFile = (data, filename, type = 'json') => {
    let content, mimeType;
    
    if (type === 'json') {
      content = JSON.stringify(data, null, 2);
      mimeType = 'application/json';
    } else if (type === 'csv') {
      content = convertToCSV(data);
      mimeType = 'text/csv';
    }
    
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const convertToCSV = (data) => {
    const summary = data.summary;
    const rows = [];
    
    // Header row
    rows.push([
      'Analysis ID',
      'Date Generated',
      'Location Name',
      'Latitude',
      'Longitude',
      'Weather Condition Category',
      'Weather Condition Description',
      'Probability (%)',
      'Risk Level',
      'Event Type',
      'Target Date',
      'Total Years Analyzed',
      'Matching Years Count',
      'Confidence Level',
      'Data Source',
      'Variables Analyzed',
      'Matching Years'
    ]);
    
    // Data row
    rows.push([
      summary.analysis_id,
      summary.date_generated,
      summary.location.name,
      summary.location.coordinates.latitude,
      summary.location.coordinates.longitude,
      summary.weather_condition.category,
      summary.weather_condition.description,
      summary.weather_condition.probability_percent,
      summary.analysis_results.risk_level,
      summary.event_details.event_type,
      summary.event_details.target_date,
      summary.analysis_results.total_years_analyzed,
      summary.analysis_results.matching_years_count,
      summary.analysis_results.confidence_level,
      summary.metadata.data_source,
      summary.variables_analyzed.map(v => `${v.variable}(${v.threshold}${v.unit})`).join('; '),
      summary.analysis_results.matching_years.join('; ')
    ]);
    
    return rows.map(row => 
      row.map(field => 
        typeof field === 'string' && (field.includes(',') || field.includes('"') || field.includes('\n')) 
          ? `"${field.replace(/"/g, '""')}"` 
          : field
      ).join(',')
    ).join('\n');
  };

  const handleDownload = async (format) => {
    if (!analysisData) {
      setSnackbarMessage('No analysis data available to download');
      setSnackbarOpen(true);
      return;
    }

    setDownloadLoading(true);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/analysis/summary/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          analysis_data: analysisData
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const summaryData = await response.json();
      
      // Generate filename with timestamp
      const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
      const filename = `weather_analysis_summary_${timestamp}.${format}`;
      
      downloadFile(summaryData, filename, format);
      
      setSnackbarMessage(`Analysis summary downloaded as ${format.toUpperCase()}`);
      setSnackbarOpen(true);
    } catch (error) {
      console.error('Download failed:', error);
      setSnackbarMessage(`Download failed: ${error.message}`);
      setSnackbarOpen(true);
    } finally {
      setDownloadLoading(false);
    }
  };

  if (!analysisData) {
    return (
      <Container maxWidth="lg">
        <Alert severity="info">
          No analysis data found. Please run a weather analysis first.
        </Alert>
      </Container>
    );
  }

  const {
    probability,
    years_total,
    years_matching,
    matching_years,
    variables_analyzed,
    thresholds,
    condition_description,
    event_type,
    location,
    analysis_metadata,
  } = analysisData;

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography 
          variant="h3" 
          component="h1"
          sx={{ 
            fontWeight: 700,
            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Weather Analysis Dashboard
        </Typography>
        
        {analysisData && (
          <Stack direction="row" spacing={2}>
            <Button
              variant="outlined"
              startIcon={<Description />}
              onClick={() => handleDownload('json')}
              disabled={downloadLoading}
              sx={{
                borderRadius: 2,
                borderColor: 'primary.main',
                '&:hover': {
                  borderColor: 'primary.dark',
                  backgroundColor: 'rgba(59, 130, 246, 0.04)',
                },
              }}
            >
              JSON
            </Button>
            <Button
              variant="outlined"
              startIcon={<GetApp />}
              onClick={() => handleDownload('csv')}
              disabled={downloadLoading}
              sx={{
                borderRadius: 2,
                borderColor: 'primary.main',
                '&:hover': {
                  borderColor: 'primary.dark',
                  backgroundColor: 'rgba(59, 130, 246, 0.04)',
                },
              }}
            >
              CSV
            </Button>
          </Stack>
        )}
      </Box>

      <Grid container spacing={3}>
        {/* Summary Cards */}
        <Grid item xs={12} md={3}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
            color: 'white',
            height: '100%',
          }}>
            <CardContent>
              <Typography sx={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.875rem' }} gutterBottom>
                Probability
              </Typography>
              <Typography variant="h3" component="div" sx={{ fontWeight: 700 }}>
                {probability}%
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)',
            color: 'white',
            height: '100%',
          }}>
            <CardContent>
              <Typography sx={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.875rem' }} gutterBottom>
                Years Analyzed
              </Typography>
              <Typography variant="h3" component="div" sx={{ fontWeight: 700 }}>
                {years_total}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #06b6d4 0%, #22d3ee 100%)',
            color: 'white',
            height: '100%',
          }}>
            <CardContent>
              <Typography sx={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.875rem' }} gutterBottom>
                Matching Years
              </Typography>
              <Typography variant="h3" component="div" sx={{ fontWeight: 700 }}>
                {years_matching}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
            color: 'white',
            height: '100%',
          }}>
            <CardContent>
              <Typography sx={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.875rem' }} gutterBottom>
                Location
              </Typography>
              <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
                {location?.name}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Elder's Advice */}
        <Grid item xs={12} md={6}>
          <ElderAdvice 
            eventData={analysisData} 
            compact={true} 
          />
        </Grid>

        {/* Analysis Details */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ 
            p: 3,
            borderRadius: 3,
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
          }}>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
              Analysis Details
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="textSecondary">
                Condition: {condition_description}
              </Typography>
              {event_type && (
                <Typography variant="body2" color="textSecondary">
                  Event Type: {event_type}
                </Typography>
              )}
            </Box>
            
            <Typography variant="subtitle2" gutterBottom>
              Variables Analyzed:
            </Typography>
            <Box sx={{ mb: 2 }}>
              {variables_analyzed.map((variable) => (
                <Chip
                  key={variable}
                  label={`${variable}: ${thresholds[variable]}`}
                  variant="outlined"
                  sx={{ mr: 1, mb: 1 }}
                />
              ))}
            </Box>

            <Typography variant="subtitle2" gutterBottom>
              Matching Years:
            </Typography>
            <Box>
              {matching_years.map((year) => (
                <Chip
                  key={year}
                  label={year}
                  color="primary"
                  sx={{ mr: 1, mb: 1 }}
                />
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Individual Variable Charts */}
        {variables_analyzed.map((variable, index) => {
          const chartColors = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];
          const color = chartColors[index % chartColors.length];
          
          return (
            <Grid item xs={12} key={variable} sx={{ mb: 5 }}>
              <Paper sx={{ 
                p: 4, 
                height: '100%',
                borderRadius: 3,
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
              }}>
                <Typography variant="h4" gutterBottom sx={{ mb: 4, fontWeight: 600 }}>
                  {variable} Trends Over Time
                </Typography>
                <Box sx={{ height: 500, width: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 30, right: 40, left: 40, bottom: 30 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis 
                        dataKey="year" 
                        tick={{ fontSize: 14, fill: '#64748b' }}
                        tickLine={{ stroke: '#cbd5e1' }}
                        interval={1}
                        tickFormatter={(value, index) => index % 2 === 0 ? value : ''}
                      />
                      <YAxis 
                        tick={{ fontSize: 14, fill: '#64748b' }}
                        tickLine={{ stroke: '#cbd5e1' }}
                        width={60}
                        domain={getYAxisDomain(variable)}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#fff',
                          border: 'none',
                          borderRadius: '12px',
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                          fontSize: '14px'
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '14px', paddingTop: '20px' }} />
                      <Line
                        type="monotone"
                        dataKey={variable}
                        stroke={color}
                        strokeWidth={3}
                        dot={{ r: 4, strokeWidth: 2, fill: color }}
                        activeDot={{ r: 7, strokeWidth: 2 }}
                        name={variable}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              </Paper>
            </Grid>
          );
        })}

        {/* Matching Years Chart */}
        <Grid item xs={12}>
          <Paper sx={{ 
            p: 3,
            borderRadius: 3,
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
          }}>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
              Condition Occurrence by Year
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="year" 
                    tick={{ fontSize: 14, fill: '#64748b' }}
                    tickLine={{ stroke: '#cbd5e1' }}
                  />
                  <YAxis 
                    tick={{ fontSize: 14, fill: '#64748b' }}
                    tickLine={{ stroke: '#cbd5e1' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#fff',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                      fontSize: '14px'
                    }}
                  />
                  <Legend />
                  <Bar 
                    dataKey="matched" 
                    fill="url(#colorGradient)" 
                    name="Condition Met"
                    radius={[8, 8, 0, 0]}
                  />
                  <defs>
                    <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={1}/>
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity={1}/>
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Metadata */}
        <Grid item xs={12}>
          <Paper sx={{ 
            p: 3,
            borderRadius: 3,
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
          }}>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
              Analysis Metadata
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Data Source: {analysis_metadata?.data_source}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Analysis Period: {analysis_metadata?.analysis_period}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Target Date: {analysis_metadata?.target_date}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Analysis Time: {analysis_metadata?.timestamp}
            </Typography>
          </Paper>
        </Grid>
      </Grid>
      
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        message={snackbarMessage}
      />
    </Container>
  );
};

export default Dashboard;
