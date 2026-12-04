
import { Platform } from 'react-native';

// Local development API
const LOCAL_API_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:8080'
    : 'http://localhost:8080';

// Production backend API
const PRODUCTION_API_URL =
  'https://carvio-backend.onrender.com';

// Select API based on environment
export const API_URL = (
  __DEV__ ? LOCAL_API_URL : PRODUCTION_API_URL
).replace(/\/+$/, '');

export const WEB_URL = 'https://carvioapp.vercel.app';

export const SUPPORT_EMAIL = 'support.carvio@gmail.com';
