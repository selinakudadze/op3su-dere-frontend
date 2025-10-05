import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Alert,
  CircularProgress,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Fab,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Analytics as AnalyticsIcon,
  Psychology as AIIcon,
} from '@mui/icons-material';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const MyEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, eventId: null });
  const { user } = useAuth();
  const token = user?.token;
  const navigate = useNavigate();

  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/events/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEvents(response.data);
    } catch (error) {
      setError('Failed to fetch events');
      console.error('Error fetching events:', error);
    }
    setLoading(false);
  };

  const handleDeleteEvent = async (eventId) => {
    try {
      await axios.delete(`${API_BASE_URL}/events/${eventId}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEvents(events.filter(event => event.id !== eventId));
      setDeleteDialog({ open: false, eventId: null });
    } catch (error) {
      setError('Failed to delete event');
      console.error('Error deleting event:', error);
    }
  };

  const handleAnalyzeEvent = async (event) => {
    try {
      setLoading(true);
      const response = await axios.post(`${API_BASE_URL}/events/analyze/`, {
        event_id: event.id,
        // Use event's weather sensitivity if available
        conditions: event.weather_sensitivity.length > 0 ? event.weather_sensitivity : ['very_hot']
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Store analysis results and navigate to dashboard
      localStorage.setItem('weatherAnalysis', JSON.stringify(response.data.analysis_results[event.weather_sensitivity[0]]));
      navigate('/dashboard');
    } catch (error) {
      setError('Failed to analyze event weather');
      console.error('Error analyzing event:', error);
    }
    setLoading(false);
  };

  const handleGetAIAdvice = async (event) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/events/ai-data/`, {
        event_id: event.id,
        include_analysis: true
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Store AI data and navigate to AI advice page
      localStorage.setItem('aiEventData', JSON.stringify(response.data));
      navigate('/ai-advice');
    } catch (error) {
      setError('Failed to get AI data');
      console.error('Error getting AI data:', error);
    }
  };

  const getRiskColor = (sensitivity) => {
    if (!sensitivity || sensitivity.length === 0) return 'default';
    if (sensitivity.length >= 4) return 'error';
    if (sensitivity.length >= 2) return 'warning';
    return 'success';
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          My Events
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/events/create')}
        >
          Create Event
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {events.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="textSecondary" gutterBottom>
            No events found
          </Typography>
          <Typography variant="body1" color="textSecondary" sx={{ mb: 3 }}>
            Create your first event to get weather analysis and AI recommendations
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/events/create')}
          >
            Create Your First Event
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {events.map((event) => (
            <Grid item xs={12} md={6} lg={4} key={event.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" component="h2" gutterBottom>
                    {event.name}
                  </Typography>
                  
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    📍 {event.location_name}
                  </Typography>
                  
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    📅 {event.target_date_display}
                  </Typography>
                  
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    🏷️ {event.event_type}
                  </Typography>

                  {event.description && (
                    <Typography variant="body2" sx={{ mt: 2, mb: 2 }}>
                      {event.description}
                    </Typography>
                  )}

                  <Box sx={{ mt: 2 }}>
                    <Typography variant="caption" display="block" gutterBottom>
                      Weather Concerns:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {event.weather_sensitivity.length > 0 ? (
                        event.weather_sensitivity.map((condition) => (
                          <Chip
                            key={condition}
                            label={condition.replace('_', ' ')}
                            size="small"
                            color={getRiskColor([condition])}
                            variant="outlined"
                          />
                        ))
                      ) : (
                        <Chip label="None specified" size="small" color="default" />
                      )}
                    </Box>
                  </Box>

                  {event.last_analysis_date && (
                    <Typography variant="caption" display="block" sx={{ mt: 1 }} color="textSecondary">
                      Last analyzed: {new Date(event.last_analysis_date).toLocaleDateString()}
                    </Typography>
                  )}
                </CardContent>

                <CardActions>
                  <Button
                    size="small"
                    startIcon={<AnalyticsIcon />}
                    onClick={() => handleAnalyzeEvent(event)}
                  >
                    Analyze
                  </Button>
                  <Button
                    size="small"
                    startIcon={<AIIcon />}
                    onClick={() => handleGetAIAdvice(event)}
                  >
                    AI Advice
                  </Button>
                  <IconButton
                    size="small"
                    onClick={() => navigate(`/events/edit/${event.id}`)}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => setDeleteDialog({ open: true, eventId: event.id })}
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Floating Action Button */}
      <Fab
        color="primary"
        aria-label="add"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        onClick={() => navigate('/events/create')}
      >
        <AddIcon />
      </Fab>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, eventId: null })}
      >
        <DialogTitle>Delete Event</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this event? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, eventId: null })}>
            Cancel
          </Button>
          <Button
            onClick={() => handleDeleteEvent(deleteDialog.eventId)}
            color="error"
            autoFocus
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default MyEvents;