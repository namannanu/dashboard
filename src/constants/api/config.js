// API Configuration - Single source of truth
// Change these values once to affect entire application

export const API_CONFIG = {
  BASE_URL: process.env.NODE_ENV === 'production' 
    ? 'https://your-production-domain.com' 
    : 'http://localhost:3000',
  VERSION: '',
  TIMEOUT: 10000,
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
};

// Helper function to build full API URLs
export const buildUrl = (endpoint) => `${API_CONFIG.BASE_URL}/api${endpoint}`;

export default API_CONFIG;