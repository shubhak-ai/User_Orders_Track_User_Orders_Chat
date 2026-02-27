import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_PROFILES_KEY = '@heibuddy:userProfiles';

export interface UserProfile {
  phoneNumber: string;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: {
    day?: string;
    month?: string;
    year?: string;
  };
  gender?: string; // 'Male' | 'Female'
  aiVoiceTone?: string; // 'Energetic' | 'Calm' | 'Friendly'
  language?: string; // 'EN' | 'HI'
  completedOnboarding: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Get all user profiles
 */
const getAllProfiles = async (): Promise<Record<string, UserProfile>> => {
  try {
    const data = await AsyncStorage.getItem(USER_PROFILES_KEY);
    if (data) {
      return JSON.parse(data);
    }
    return {};
  } catch (error) {
    console.error('Error getting all profiles:', error);
    return {};
  }
};

/**
 * Save all user profiles
 */
const saveAllProfiles = async (profiles: Record<string, UserProfile>): Promise<void> => {
  try {
    await AsyncStorage.setItem(USER_PROFILES_KEY, JSON.stringify(profiles));
  } catch (error) {
    console.error('Error saving profiles:', error);
  }
};

/**
 * Get user profile by phone number
 */
export const getUserProfile = async (phoneNumber: string): Promise<UserProfile | null> => {
  try {
    const profiles = await getAllProfiles();
    const normalizedPhone = phoneNumber.trim().replace(/\s/g, '');
    return profiles[normalizedPhone] || null;
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
};

/**
 * Save or update user profile
 */
export const saveUserProfile = async (phoneNumber: string, profileData: Partial<UserProfile>): Promise<void> => {
  try {
    const profiles = await getAllProfiles();
    const normalizedPhone = phoneNumber.trim().replace(/\s/g, '');
    
    const existingProfile = profiles[normalizedPhone];
    const now = new Date().toISOString();
    
    const updatedProfile: UserProfile = {
      phoneNumber: normalizedPhone,
      ...existingProfile,
      ...profileData,
      updatedAt: now,
      createdAt: existingProfile?.createdAt || now,
      completedOnboarding: profileData.completedOnboarding !== undefined 
        ? profileData.completedOnboarding 
        : existingProfile?.completedOnboarding || false,
    };
    
    profiles[normalizedPhone] = updatedProfile;
    await saveAllProfiles(profiles);
  } catch (error) {
    console.error('Error saving user profile:', error);
  }
};

/**
 * Check if user has completed onboarding
 */
export const hasCompletedOnboarding = async (phoneNumber: string): Promise<boolean> => {
  try {
    const profile = await getUserProfile(phoneNumber);
    return profile?.completedOnboarding || false;
  } catch (error) {
    console.error('Error checking onboarding status:', error);
    return false;
  }
};

/**
 * Delete user profile (for testing/logout cleanup if needed)
 */
export const deleteUserProfile = async (phoneNumber: string): Promise<void> => {
  try {
    const profiles = await getAllProfiles();
    const normalizedPhone = phoneNumber.trim().replace(/\s/g, '');
    delete profiles[normalizedPhone];
    await saveAllProfiles(profiles);
  } catch (error) {
    console.error('Error deleting user profile:', error);
  }
};
