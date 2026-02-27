import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_STORAGE_KEY = '@heibuddy:theme';

export type ThemeMode = 'light' | 'dark';

/**
 * Get saved theme preference
 */
export const getThemePreference = async (): Promise<ThemeMode> => {
  try {
    const value = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    if (value === 'dark' || value === 'light') {
      return value;
    }
    return 'light'; // Default to light
  } catch (error) {
    console.error('Error getting theme preference:', error);
    return 'light';
  }
};

/**
 * Save theme preference
 */
export const saveThemePreference = async (theme: ThemeMode): Promise<void> => {
  try {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (error) {
    console.error('Error saving theme preference:', error);
  }
};
