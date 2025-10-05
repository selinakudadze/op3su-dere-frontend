import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Box,
  IconButton,
} from '@mui/material';
import { 
  Cloud as CloudIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const Layout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar 
        position="static" 
        elevation={0}
        sx={{ 
          background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <Toolbar sx={{ py: 1 }}>
          <Box 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              flexGrow: 1,
              cursor: 'pointer',
            }}
            onClick={() => navigate('/weather')}
          >
            <CloudIcon sx={{ fontSize: 32, mr: 1.5 }} />
            <Typography 
              variant="h5" 
              component="div" 
              sx={{ 
                fontFamily: '"Poppins", sans-serif',
                fontWeight: 700,
                letterSpacing: '-0.5px',
              }}
            >
              Opɛsu bere
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              color="inherit"
              onClick={() => navigate('/weather')}
              sx={{ 
                px: 2.5,
                borderRadius: 2,
                backgroundColor: isActive('/weather') ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.15)',
                },
              }}
            >
              Weather
            </Button>
            <Button
              color="inherit"
              onClick={() => navigate('/events')}
              sx={{ 
                px: 2.5,
                borderRadius: 2,
                backgroundColor: isActive('/events') ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.15)',
                },
              }}
            >
              Events
            </Button>
            <Button
              color="inherit"
              onClick={() => navigate('/dashboard')}
              sx={{ 
                px: 2.5,
                borderRadius: 2,
                backgroundColor: isActive('/dashboard') ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.15)',
                },
              }}
            >
              Dashboard
            </Button>
            <Button
              color="inherit"
              onClick={() => navigate('/geospatial')}
              sx={{ 
                px: 2.5,
                borderRadius: 2,
                backgroundColor: isActive('/geospatial') ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.15)',
                },
              }}
            >
              Geospatial
            </Button>
            <IconButton 
              color="inherit" 
              onClick={handleLogout}
              sx={{
                ml: 1,
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.15)',
                },
              }}
            >
              <LogoutIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>
      <Container 
        maxWidth="lg" 
        sx={{ 
          flexGrow: 1, 
          py: 5,
          px: { xs: 2, sm: 3 },
        }}
      >
        <Outlet />
      </Container>
      <Box 
        component="footer" 
        sx={{ 
          py: 3, 
          px: 2, 
          mt: 'auto',
          textAlign: 'center',
          color: 'text.secondary',
          borderTop: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <Typography variant="body2">
          © 2025 Opɛsu bere - AI-powered extreme weather insights using NASA Earth observation data
        </Typography>
      </Box>
    </Box>
  );
};

export default Layout;
