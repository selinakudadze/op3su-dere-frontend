import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Checkbox,
  FormControlLabel,
  FormGroup,
  FormLabel,
  Chip,
} from '@mui/material';
import { Save as SaveIcon, ArrowBack as BackIcon } from '@mui/icons-material';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const EventForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    event_type: '',
    location_only: '',
    target_month: '',
    target_day: '',
    weather_sensitivity: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [conditions, setConditions] = useState({ weather_conditions: {} });
  const [isEdit, setIsEdit] = useState(false);
  
  const { user } = useAuth();
  const token = user?.token;
  const navigate = useNavigate();
  const { eventId } = useParams();

  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

  useEffect(() => {
    fetchConditions();
    if (eventId) {
      setIsEdit(true);
      fetchEvent();
    }
  }, [eventId]);

  const fetchConditions = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/conditions/`);
      setConditions(response.data);
    } catch (error) {
      console.error('Failed to fetch conditions:', error);
    }
  };

  const fetchEvent = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/events/${eventId}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const event = response.data;
      setFormData({
        name: event.name,
        description: event.description,
        event_type: event.event_type,
        location_only: event.location_name,
        target_month: event.target_month,
        target_day: event.target_day || '',
        weather_sensitivity: event.weather_sensitivity,
      });
    } catch (error) {
      setError('Failed to fetch event details');
    }
    setLoading(false);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleWeatherSensitivityChange = (condition) => {
    const newSensitivity = formData.weather_sensitivity.includes(condition)
      ? formData.weather_sensitivity.filter(c => c !== condition)
      : [...formData.weather_sensitivity, condition];
    
    setFormData({ ...formData, weather_sensitivity: newSensitivity });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const submitData = {
        ...formData,
        target_day: formData.target_day || null,
      };
      
      console.log('Submitting data:', submitData);
      console.log('Token:', token);

      if (isEdit) {
        // For edit, we need to provide coordinates instead of location_only
        delete submitData.location_only;
        await axios.put(`${API_BASE_URL}/events/${eventId}/`, submitData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post(`${API_BASE_URL}/events/`, submitData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      
      navigate('/events');
    } catch (error) {
      console.error('Full error:', error);
      console.error('Response data:', error.response?.data);
      
      let errorMessage = 'Failed to save event';
      if (error.response?.data) {
        if (error.response.data.error) {
          errorMessage = error.response.data.error;
        } else if (error.response.data.detail) {
          errorMessage = error.response.data.detail;
        } else {
          errorMessage = JSON.stringify(error.response.data);
        }
      }
      setError(errorMessage);
    }
    
    setLoading(false);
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

  if (loading && isEdit) {
    return (
      <Container maxWidth="md" sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="md">
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate('/events')}
        >
          Back to Events
        </Button>
        <Typography variant="h4" component="h1">
          {isEdit ? 'Edit Event' : 'Create New Event'}
        </Typography>
      </Box>

      <Paper elevation={3} sx={{ p: 4 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Event Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., Beach Wedding, Hiking Trip, Garden Party"
                required
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Event Type"
                name="event_type"
                value={formData.event_type}
                onChange={handleChange}
                placeholder="e.g., wedding, hiking, picnic, sports"
                required
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your event (optional)"
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Location"
                name="location_only"
                value={formData.location_only}
                onChange={handleChange}
                placeholder="e.g., Central Park NYC, Santa Monica Beach, London"
                required
                disabled={isEdit}
                helperText={isEdit ? "Location cannot be changed when editing" : ""}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Month</InputLabel>
                <Select
                  name="target_month"
                  value={formData.target_month}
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
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Day"
                name="target_day"
                type="number"
                value={formData.target_day}
                onChange={handleChange}
                inputProps={{ min: 1, max: 31 }}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl component="fieldset" sx={{ width: '100%' }}>
                <FormLabel component="legend" sx={{ mb: 2 }}>
                  Weather Conditions to Monitor
                </FormLabel>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                  Select the weather conditions that might affect your event:
                </Typography>
                <FormGroup>
                  <Grid container spacing={1}>
                    {Object.entries(conditions.weather_conditions).map(([key, value]) => (
                      <Grid item xs={12} sm={6} key={key}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={formData.weather_sensitivity.includes(key)}
                              onChange={() => handleWeatherSensitivityChange(key)}
                            />
                          }
                          label={
                            <Box>
                              <Typography variant="body2" fontWeight="medium">
                                {value.display_name || value.description}
                              </Typography>
                              <Typography variant="caption" color="textSecondary">
                                Variables: {value.variables.join(', ')}
                              </Typography>
                            </Box>
                          }
                        />
                      </Grid>
                    ))}
                  </Grid>
                </FormGroup>
                
                {formData.weather_sensitivity.length > 0 && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2" gutterBottom>
                      Selected conditions:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {formData.weather_sensitivity.map((condition) => {
                        const conditionData = conditions.weather_conditions[condition];
                        const displayName = conditionData?.display_name || condition.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
                        return (
                          <Chip
                            key={condition}
                            label={displayName}
                            onDelete={() => handleWeatherSensitivityChange(condition)}
                            color="primary"
                            variant="outlined"
                          />
                        );
                      })}
                    </Box>
                  </Box>
                )}
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/events')}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
                  disabled={loading}
                >
                  {loading ? 'Saving...' : isEdit ? 'Update Event' : 'Create Event'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Container>
  );
};

export default EventForm;