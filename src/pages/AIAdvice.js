import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Alert,
  Button,
  Card,
  CardContent,
  Chip,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
} from '@mui/icons-material';

import ElderAdvice from '../components/ElderAdvice';

const AIAdvice = () => {
  const [eventData, setEventData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const data = localStorage.getItem('aiEventData');
    if (data) {
      setEventData(JSON.parse(data));
    }
  }, []);

  const getRiskLevel = (probability) => {
    if (probability > 75) return { level: 'Very High', color: 'error' };
    if (probability > 50) return { level: 'High', color: 'error' };
    if (probability > 25) return { level: 'Medium', color: 'warning' };
    return { level: 'Low', color: 'success' };
  };

  if (!eventData) {
    return (
      <Container maxWidth="lg">
        <Alert severity="info">
          No event data found. Please go to "My Events" and click "AI Advice" on an event.
        </Alert>
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate('/events')}
          sx={{ mt: 2 }}
        >
          Back to Events
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate('/events')}
        >
          Back to Events
        </Button>
        <Typography variant="h4" component="h1">
          Elder's Weather Wisdom
        </Typography>
      </Box>


      {/* Event Summary */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            {eventData.event.name}
          </Typography>
          <Typography variant="body1" color="textSecondary" gutterBottom>
            📍 {eventData.event.location.name} • 📅 {eventData.event.date.display} • 🏷️ {eventData.event.event_type}
          </Typography>
          {eventData.event.description && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              {eventData.event.description}
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Weather Analysis Summary */}
      {eventData.analysis && eventData.analysis.results && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Weather Analysis Summary
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {Object.entries(eventData.analysis.results).map(([condition, result]) => {
                const risk = getRiskLevel(result.probability);
                return (
                  <Chip
                    key={condition}
                    label={`${result.condition_description}: ${result.probability}% (${risk.level} Risk)`}
                    color={risk.color}
                    variant="outlined"
                  />
                );
              })}
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Elder's Advice */}
      <ElderAdvice eventData={eventData} />
    </Container>
  );
};

export default AIAdvice;