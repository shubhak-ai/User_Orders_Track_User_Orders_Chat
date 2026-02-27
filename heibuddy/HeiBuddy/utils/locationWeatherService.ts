export interface LocationData {
  city: string;
  latitude: number;
  longitude: number;
}

/**
 * Get current location (city name for display)
 */
export const getCurrentLocation = async (): Promise<LocationData> => {
  return {
    city: 'Bengaluru',
    latitude: 12.9716,
    longitude: 77.5946,
  };
};
