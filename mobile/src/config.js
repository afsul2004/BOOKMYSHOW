import { Platform } from 'react-native';

// Configure backend REST API host
// Use '10.0.2.2' for Android Studio emulator, 'localhost' for iOS simulator/Web,
// or your machine's local Wi-Fi IP (e.g., '192.168.1.X' or '172.20.10.4') for physical devices.
export const API_BASE_URL = Platform.select({
  android: 'http://10.0.2.2:8000/api',
  ios: 'http://localhost:8000/api',
  default: 'http://localhost:8000/api',
});
