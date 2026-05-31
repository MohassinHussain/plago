import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

export interface UserLocation {
  latitude: number;
  longitude: number;
}

export function useLocation() {
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const requestPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        setLoading(false);
        return false;
      }
      return true;
    } catch (err) {
      setErrorMsg('Error requesting location permission');
      setLoading(false);
      return false;
    }
  };

  const getCurrentLocation = async () => {
    setLoading(true);
    const hasPermission = await requestPermission();
    if (!hasPermission) return null;

    try {
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const coords = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      setLocation(coords);
      setLoading(false);
      return coords;
    } catch (err) {
      setErrorMsg('Error getting current location');
      setLoading(false);
      return null;
    }
  };

  useEffect(() => {
    getCurrentLocation();
  }, []);

  return { location, errorMsg, loading, getCurrentLocation };
}
