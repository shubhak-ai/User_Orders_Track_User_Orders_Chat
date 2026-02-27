import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_STORAGE_KEY = '@heibuddy:isAuthenticated';
const CURRENT_USER_PHONE_KEY = '@heibuddy:currentUserPhone';

/**
 * Save authentication state
 */
export const saveAuthState = async (isAuthenticated: boolean): Promise<void> => {
  try {
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(isAuthenticated));
  } catch (error) {
    console.error('Error saving auth state:', error);
  }
};

/**
 * Get authentication state
 */
export const getAuthState = async (): Promise<boolean> => {
  // DEV BYPASS: Skip login for local testing
  if (__DEV__) {
    return true;
  }

  try {
    const value = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
    if (value !== null) {
      return JSON.parse(value);
    }
    return false;
  } catch (error) {
    console.error('Error getting auth state:', error);
    return false;
  }
};

/**
 * Save current user's phone number
 */
export const saveCurrentUserPhone = async (phoneNumber: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(CURRENT_USER_PHONE_KEY, phoneNumber);
  } catch (error) {
    console.error('Error saving current user phone:', error);
  }
};

/**
 * Get current user's phone number
 */
export const getCurrentUserPhone = async (): Promise<string | null> => {
  // DEV BYPASS: Return dummy phone for local testing
  if (__DEV__) {
    const stored = await AsyncStorage.getItem(CURRENT_USER_PHONE_KEY);
    return stored || '9999999999';
  }

  try {
    return await AsyncStorage.getItem(CURRENT_USER_PHONE_KEY);
  } catch (error) {
    console.error('Error getting current user phone:', error);
    return null;
  }
};

/**
 * Clear authentication state (logout)
 */
export const clearAuthState = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
    await AsyncStorage.removeItem(CURRENT_USER_PHONE_KEY);
  } catch (error) {
    console.error('Error clearing auth state:', error);
  }
};
