
import { Platform } from 'react-native';

// Local development API
const LOCAL_API_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:8080'
    : 'http://localhost:8080';

// Live backend
const PRODUCTION_API_URL =
  'https://carvio-backend.onrender.com';

// API URL selection
const baseUrl = __DEV__
  ? LOCAL_API_URL
  : PRODUCTION_API_URL;

export const API_URL = baseUrl.replace(/\/+$/, '');

export const WEB_URL = 'https://carvioapp.vercel.app';

// IMPORTANT: Use your actual CARVIO support Gmail address
export const SUPPORT_EMAIL = 'support.carvio@gmail.com';
