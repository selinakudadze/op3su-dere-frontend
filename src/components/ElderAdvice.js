import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Button,
  Alert,
  Divider,
} from '@mui/material';
import {
  Psychology as AIIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import axios from 'axios';

const ElderAdvice = ({ eventData, compact = false }) => {
  const [aiResponse, setAiResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Groq AI configuration
  const GROQ_API_KEY = process.env.REACT_APP_GROQ_API_KEY || 'your_groq_api_key_here';
  const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

  useEffect(() => {
    if (eventData) {
      generateAIAdvice();
    }
  }, [eventData]);

  const generateAIAdvice = async () => {
    if (!eventData) return;

    setLoading(true);
    setError('');

    try {
      const { event, analysis } = eventData;
      
      // Build weather conditions summary
      let weatherInfo = 'General weather conditions';
      let probabilityInfo = '';
      
      if (analysis && analysis.results) {
        const conditions = Object.entries(analysis.results).map(([condition, results]) => 
          `${results.condition_description} (${results.probability}% probability)`
        );
        weatherInfo = conditions.join(', ');
        
        // Get highest probability condition for special mention
        const highestRisk = Object.entries(analysis.results).reduce((max, [key, result]) => 
          result.probability > max.probability ? result : max, { probability: 0 }
        );
        
        if (highestRisk.probability > 0) {
          probabilityInfo = `The highest risk is ${highestRisk.condition_description} with ${highestRisk.probability}% probability.`;
        }
      }

      const prompt = `You are a wise Ghanaian elder (grandmother or grandfather) giving caring advice to your grandchild about their upcoming event. 

Event Details:
- Event: ${event?.event_type || eventData.event_type || 'Event'}
- Location: ${event?.location?.name || eventData.location?.name || 'Unknown location'}
- Date: ${event?.date?.display || eventData.analysis_metadata?.target_date || 'Date not specified'}
- Weather Conditions: ${weatherInfo}
- ${probabilityInfo}

Give SHORT, warm advice (2-3 sentences maximum) in a caring, traditional Ghanaian style. Use phrases like "My child," "Eh, my dear," or similar. Be practical but loving, like a caring elder would be. Keep it very brief and heartfelt.`;

      const response = await axios.post(GROQ_API_URL, {
        model: 'llama-3.1-8b-instant',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 150,
        temperature: 0.7
      }, {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });
      
      const aiText = response.data.choices[0].message.content;
      setAiResponse(aiText);
      
    } catch (error) {
      console.error('Error generating AI advice:', error);
      setError(`Failed to generate AI advice: ${error.message}`);
      
      // Fallback advice
      generateFallbackAdvice();
    }
    
    setLoading(false);
  };

  const generateFallbackAdvice = () => {
    let advice = "My dear child, ";
    
    if (eventData.analysis && eventData.analysis.results) {
      const conditions = Object.entries(eventData.analysis.results);
      const hasHighRisk = conditions.some(([_, result]) => result.probability > 50);
      
      if (hasHighRisk) {
        advice += "the weather may not be kind for your event. Please prepare well and have a backup plan ready. ";
      } else {
        advice += "the weather looks manageable for your event, but always be prepared. ";
      }
    } else if (eventData.probability) {
      if (eventData.probability > 50) {
        advice += "the weather may not be kind for your event. Please prepare well and have a backup plan ready. ";
      } else {
        advice += "the weather looks manageable for your event, but always be prepared. ";
      }
    } else {
      advice += "always check the weather before your event and prepare accordingly. ";
    }
    
    advice += "Remember, a wise person plans for all seasons. May your event be blessed.";
    advice += "\n\n*(AI advice service is temporarily unavailable)*";
    
    setAiResponse(advice);
  };

  if (!eventData) {
    return null;
  }

  return (
    <Card sx={{ 
      background: compact ? 'rgba(139, 92, 246, 0.05)' : 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%)',
      border: '1px solid',
      borderColor: 'primary.light',
      borderRadius: 3,
      ...(compact && { maxHeight: 280, overflow: 'hidden' })
    }}>
      <CardContent sx={{ p: compact ? 2 : 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <AIIcon sx={{ mr: 1, color: 'primary.main' }} />
          <Typography variant={compact ? "h6" : "h5"} sx={{ fontWeight: 600 }}>
            Elder's Wisdom
          </Typography>
          {!compact && (
            <Box sx={{ ml: 'auto' }}>
              <Button
                size="small"
                startIcon={loading ? <CircularProgress size={16} /> : <RefreshIcon />}
                onClick={generateAIAdvice}
                disabled={loading}
                variant="outlined"
              >
                {loading ? 'Asking...' : 'Ask Again'}
              </Button>
            </Box>
          )}
        </Box>
        
        {!compact && <Divider sx={{ mb: 2 }} />}
        
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: compact ? 2 : 4 }}>
            <CircularProgress />
          </Box>
        ) : aiResponse ? (
          <Typography
            variant="body1"
            sx={{
              whiteSpace: 'pre-line',
              lineHeight: 1.6,
              fontStyle: 'italic',
              color: 'text.secondary',
              fontSize: compact ? '0.9rem' : '1rem',
              ...(compact && {
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 4,
                WebkitBoxOrient: 'vertical',
              })
            }}
          >
            {aiResponse}
          </Typography>
        ) : (
          <Alert severity="info" sx={{ fontSize: compact ? '0.875rem' : '1rem' }}>
            Elder's wisdom will appear here once generated.
          </Alert>
        )}
        
        {compact && aiResponse && (
          <Box sx={{ mt: 2, textAlign: 'right' }}>
            <Button
              size="small"
              startIcon={loading ? <CircularProgress size={16} /> : <RefreshIcon />}
              onClick={generateAIAdvice}
              disabled={loading}
              variant="text"
            >
              {loading ? 'Asking...' : 'Ask Again'}
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default ElderAdvice;