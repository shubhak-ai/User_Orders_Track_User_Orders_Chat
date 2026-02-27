import { useLocalSearchParams, useRouter } from 'expo-router';
import UserInfoBg from '../assets/images/userinfobg.svg';
import React, { useEffect, useState } from 'react';
import { Alert, Dimensions, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getUserProfile, saveUserProfile } from '../utils/userProfileStorage';

const { width, height } = Dimensions.get('window');

export default function FirstNameScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const phoneNumber = (params.phoneNumber as string) || '';
  const [firstName, setFirstName] = useState('');

  // Load existing profile data if available
  useEffect(() => {
    const loadProfile = async () => {
      if (phoneNumber) {
        const profile = await getUserProfile(phoneNumber);
        if (profile?.firstName) {
          setFirstName(profile.firstName);
        }
      }
    };
    loadProfile();
  }, [phoneNumber]);

  const handleContinue = async () => {
    if (!firstName.trim()) {
      Alert.alert('Required', 'Please enter your first name to continue.');
      return;
    }
    if (phoneNumber) {
      await saveUserProfile(phoneNumber, { firstName: firstName.trim() });
    }
    router.push({ pathname: '/dateofbirth', params: { phoneNumber } });
  };

  const handleSkip = () => {
    router.push({ pathname: '/dateofbirth', params: { phoneNumber } });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 20}
      >
        <View style={styles.container}>
            <View style={styles.backgroundImage}>
              <UserInfoBg width={width} height={height} preserveAspectRatio="xMidYMid slice" />
            </View>

            {/* Main Content */}
            <View style={styles.contentContainer}>
              <View style={styles.content}>
                {/* Progress Indicator */}
                <View style={styles.progressContainer}>
                  <View style={styles.progressDotActive} />
                  <View style={styles.progressDot} />
                  <View style={styles.progressDot} />
                </View>

                {/* Title Section */}
                <View style={styles.titleSection}>
                  <Text style={styles.title}>How should we address you?</Text>

                  {/* Input Field */}
                  <View style={styles.inputContainer}>
                    <View style={styles.inputWrapper}>
                      <TextInput
                        style={styles.input}
                        placeholder="First name"
                        placeholderTextColor="#A5A5A5"
                        value={firstName}
                        onChangeText={setFirstName}
                        autoCapitalize="words"
                      />
                    </View>
                  </View>
                </View>

                {/* Buttons Section */}
                <View style={styles.buttonSection}>
                  <TouchableOpacity
                    style={[styles.continueButton, !firstName.trim() && styles.continueButtonDisabled]}
                    onPress={handleContinue}
                    activeOpacity={0.85}
                    disabled={!firstName.trim()}
                  >
                    <Text style={styles.continueButtonText}>Continue</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.skipButton} onPress={handleSkip} activeOpacity={0.85}>
                    <Text style={styles.skipButtonText}>Skip for now</Text>
                  </TouchableOpacity>

                  <Text style={styles.privacyText}>We use this only to secure your account.</Text>
                </View>
              </View>
            </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardView: {
    flex: 1,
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
  inputContainer: {
    width: 345,
    gap: 10,
  },
  inputWrapper: {
    width: 345,
    height: 56,
    borderWidth: 1,
    borderColor: '#CCDAFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  input: {
    width: '100%',
    height: '100%',
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 19,
    letterSpacing: -0.4,
    color: '#1E1E1E',
    fontFamily: 'Inter',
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
