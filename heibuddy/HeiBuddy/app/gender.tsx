import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import UserInfoBg from '../assets/images/userinfobg.svg';
import { getUserProfile, saveUserProfile } from '../utils/userProfileStorage';

const { width, height } = Dimensions.get('window');

export default function GenderScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const phoneNumber = (params.phoneNumber as string) || '';
  const [selectedGender, setSelectedGender] = useState('');

  // Load existing profile data if available
  useEffect(() => {
    const loadProfile = async () => {
      if (phoneNumber) {
        const profile = await getUserProfile(phoneNumber);
        if (profile?.gender) {
          setSelectedGender(profile.gender);
        }
      }
    };
    loadProfile();
  }, [phoneNumber]);

  const handleContinue = async () => {
    if (!selectedGender) {
      Alert.alert('Required', 'Please select your gender to continue.');
      return;
    }
    // Save gender
    if (phoneNumber) {
      await saveUserProfile(phoneNumber, { gender: selectedGender });
    }
    router.push({ pathname: '/voice-tone', params: { phoneNumber } });
  };

  const handleSkip = () => {
    router.push({ pathname: '/voice-tone', params: { phoneNumber } });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.backgroundImage}>
          <UserInfoBg width={width} height={height} preserveAspectRatio="xMidYMid slice" />
        </View>

        {/* Main Content */}
        <View style={styles.contentContainer}>
          <View style={styles.content}>
            {/* Progress Indicator */}
            <View style={styles.progressContainer}>
              <View style={styles.progressDot} />
              <View style={styles.progressDot} />
              <View style={styles.progressDotActive} />
            </View>

            {/* Title Section */}
            <View style={styles.titleSection}>
              <Text style={styles.title}>How should we address you?</Text>

              {/* Gender Selection Buttons */}
              <View style={styles.genderContainer}>
                <TouchableOpacity
                  style={[
                    styles.genderButton,
                    selectedGender === 'Male' && styles.genderButtonActive,
                  ]}
                  onPress={() => setSelectedGender('Male')}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.genderButtonText,
                      selectedGender === 'Male' && styles.genderButtonTextActive,
                    ]}
                  >
                    Male
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.genderButton,
                    selectedGender === 'Female' && styles.genderButtonActive,
                  ]}
                  onPress={() => setSelectedGender('Female')}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.genderButtonText,
                      selectedGender === 'Female' && styles.genderButtonTextActive,
                    ]}
                  >
                    Female
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Buttons Section */}
            <View style={styles.buttonSection}>
              <TouchableOpacity
                style={[styles.continueButton, !selectedGender && styles.continueButtonDisabled]}
                onPress={handleContinue}
                activeOpacity={0.85}
                disabled={!selectedGender}
              >
                <Text style={styles.continueButtonText}>Continue</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.skipButton} onPress={handleSkip} activeOpacity={0.85}>
                <Text style={styles.skipButtonText}>Skip for now</Text>
              </TouchableOpacity>

              <Text style={styles.privacyText}>
                We use this only to secure your account.
              </Text>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    borderRadius: 48,
    overflow: 'hidden',
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 32,
    zIndex: 1,
  },
  content: {
    width: 345,
    alignSelf: 'center',
    flex: 1,
    justifyContent: 'flex-start',
    gap: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 16,
  },
  progressDotActive: {
    width: 64,
    height: 8,
    backgroundColor: '#7A48EC',
    borderRadius: 46,
  },
  progressDot: {
    width: 8,
    height: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.32)',
    borderRadius: 46,
  },
  titleSection: {
    width: 345,
    gap: 16,
    marginTop: height * 0.13,
  },
  title: {
    width: 345,
    fontSize: 48,
    fontWeight: '400',
    lineHeight: 59,
    letterSpacing: -0.914286,
    textTransform: 'capitalize',
    color: '#3B82F6',
    fontFamily: 'Gilroy-SemiBold',
  },
  genderContainer: {
    width: 350,
    flexDirection: 'row',
    gap: 13,
  },
  genderButton: {
    flex: 1,
    height: 56,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 13.8,
    paddingHorizontal: 0,
  },
  genderButtonActive: {
    backgroundColor: '#475CFF',
  },
  genderButtonText: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 19,
    letterSpacing: -0.914286,
    color: '#A5A5A5',
    fontFamily: 'Inter',
    textAlign: 'center',
  },
  genderButtonTextActive: {
    color: '#FFFFFF',
  },
  buttonSection: {
    width: 345,
    gap: 8,
    marginTop: 16 + height * 0.20,
  },
  continueButton: {
    width: 345,
    height: 56,
    backgroundColor: '#475CFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 4,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 19,
    letterSpacing: -0.914286,
    color: '#F8F6F2',
    fontFamily: 'Inter',
    textAlign: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: '#CCDAFF',
    opacity: 0.6,
  },
  skipButton: {
    width: 345,
    height: 56,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderWidth: 0.5,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 19,
    letterSpacing: -0.914286,
    color: 'rgba(0, 0, 0, 0.64)',
    fontFamily: 'Inter',
    textAlign: 'center',
  },
  privacyText: {
    width: 345,
    fontFamily: 'Gilroy-Medium',
    fontWeight: '400',
    fontSize: 10,
    lineHeight: 12,
    textAlign: 'center',
    color: '#000000',
  },
});
