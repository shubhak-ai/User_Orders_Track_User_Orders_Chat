import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import UserInfoBg from '../assets/images/userinfobg.svg';
import React, { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getUserProfile, saveUserProfile } from '../utils/userProfileStorage';

const { width, height } = Dimensions.get('window');

export default function VoiceToneScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const phoneNumber = (params.phoneNumber as string) || '';
  const [selectedTone, setSelectedTone] = useState('Calm');
  const [selectedLanguage, setSelectedLanguage] = useState('EN');

  // Load existing profile data if available
  useEffect(() => {
    const loadProfile = async () => {
      if (phoneNumber) {
        const profile = await getUserProfile(phoneNumber);
        if (profile?.aiVoiceTone) {
          setSelectedTone(profile.aiVoiceTone);
        }
        if (profile?.language) {
          setSelectedLanguage(profile.language);
        }
      }
    };
    loadProfile();
  }, [phoneNumber]);

  const handleContinue = async () => {
    if (phoneNumber) {
      await saveUserProfile(phoneNumber, {
        aiVoiceTone: selectedTone,
        language: selectedLanguage,
      });
    }
    router.push({
      pathname: '/ai-voice-review',
      params: { phoneNumber },
    });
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
            {/* Language Selection Pills */}
            <View style={styles.languageContainer}>
              <TouchableOpacity
                style={[
                  styles.languagePill,
                  selectedLanguage === 'EN' && styles.languagePillActive,
                ]}
                onPress={() => setSelectedLanguage('EN')}
                activeOpacity={0.7}
              >
                <Text style={styles.languageText}>TONE</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.languagePill,
                  selectedLanguage === 'HI' && styles.languagePillActive,
                ]}
                onPress={() => setSelectedLanguage('HI')}
                activeOpacity={0.7}
              >
                <Text style={styles.languageText}>VOICE</Text>
              </TouchableOpacity>
            </View>

            {/* Title Section */}
            <View style={styles.titleSection}>
              <Text style={styles.title}>Choose AI Voice & Tone</Text>
              <Text style={styles.subtitle}>Select the tone that matches your preference</Text>
            </View>

            {/* Voice Tone Options */}
            <View style={styles.toneContainer}>
              {/* Energetic */}
              <TouchableOpacity
                style={[
                  styles.toneCircle,
                  styles.toneCircleEnergetic,
                  selectedTone === 'Energetic' && styles.toneCircleSelected,
                ]}
                onPress={() => setSelectedTone('Energetic')}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#FFEDED', '#FFD6D6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.toneInnerCircle, styles.toneInnerEnergetic]}
                >
                  <Text style={styles.toneTextEnergetic}>Energetic</Text>
                </LinearGradient>
              </TouchableOpacity>

              {/* Calm */}
              <TouchableOpacity
                style={[
                  styles.toneCircle,
                  styles.toneCircleCalm,
                  selectedTone === 'Calm' && styles.toneCircleSelectedCalm,
                ]}
                onPress={() => setSelectedTone('Calm')}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#E7FFFC', '#DFFAF7']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.toneInnerCircle, styles.toneInnerCalm]}
                >
                  <Text style={styles.toneTextCalm}>Calm</Text>
                </LinearGradient>
              </TouchableOpacity>

              {/* Friendly */}
              <TouchableOpacity
                style={[
                  styles.toneCircle,
                  styles.toneCircleFriendly,
                  selectedTone === 'Friendly' && styles.toneCircleSelected,
                ]}
                onPress={() => setSelectedTone('Friendly')}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#F5F2FF', '#F3EFFF']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.toneInnerCircle, styles.toneInnerFriendly]}
                >
                  <Text style={styles.toneTextFriendly}>Friendly</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Continue Button */}
            <View style={styles.buttonSection}>
              <TouchableOpacity
                style={styles.continueButton}
                onPress={handleContinue}
                activeOpacity={0.85}
              >
                <Text style={styles.continueButtonText}>Continue</Text>
              </TouchableOpacity>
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
    justifyContent: 'space-between',
    gap: 20,
  },
  languageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 16,
    justifyContent: 'center',
  },
  languagePill: {
    width: 100,
    height: 38,
    borderRadius: 35,
    backgroundColor: 'rgba(0, 0, 0, 0.24)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  languagePillActive: {
    backgroundColor: '#5B6DF7',
  },
  languageText: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 17,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: '#FFFFFF',
    fontFamily: 'Gilroy-SemiBold',
    textAlign: 'center',
  },
  titleSection: {
    width: 345,
    alignItems: 'center',
    gap: 16,
    marginTop: height * 0.05,
  },
  title: {
    width: 290,
    fontSize: 48,
    fontWeight: '400',
    lineHeight: 59,
    letterSpacing: -0.914286,
    color: '#3B82F6',
    fontFamily: 'Gilroy-SemiBold',
    textAlign: 'center',
  },
  subtitle: {
    width: 345,
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 17,
    letterSpacing: -0.4,
    color: '#1E1E1E',
    fontFamily: 'Inter',
    textAlign: 'center',
  },
  toneContainer: {
    width: 420,
    height: 180,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'center',
  },
  toneCircle: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  toneCircleEnergetic: {
    width: 112,
    height: 112,
    borderRadius: 115.733,
    backgroundColor: '#FFFFFF',
    borderWidth: 0.466667,
    borderColor: 'rgba(255, 107, 107, 0.48)',
    padding: 9.33333,
  },
  toneCircleCalm: {
    width: 180,
    height: 180,
    borderRadius: 186,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#36CFC9',
    padding: 15,
  },
  toneCircleFriendly: {
    width: 112,
    height: 112,
    borderRadius: 115.733,
    backgroundColor: '#FFFFFF',
    borderWidth: 0.466667,
    borderColor: 'rgba(201, 155, 255, 0.48)',
    padding: 9.33333,
  },
  toneCircleSelected: {
    borderWidth: 2,
  },
  toneCircleSelectedCalm: {
    borderWidth: 2,
    borderColor: '#36CFC9',
  },
  toneInnerCircle: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 500,
  },
  toneInnerEnergetic: {
    width: 93.33,
    height: 93.33,
    borderRadius: 466.667,
    borderWidth: 0.466667,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 1.86667, height: 1.86667 },
    shadowOpacity: 0.16,
    shadowRadius: 7.46667,
    elevation: 4,
  },
  toneInnerCalm: {
    width: 150,
    height: 150,
    borderRadius: 750,
    borderWidth: 0.75,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 4,
  },
  toneInnerFriendly: {
    width: 93.33,
    height: 93.33,
    borderRadius: 466.667,
    borderWidth: 0.466667,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 1.86667, height: 1.86667 },
    shadowOpacity: 0.16,
    shadowRadius: 7.46667,
    elevation: 4,
  },
  toneTextEnergetic: {
    fontSize: 14.9333,
    fontWeight: '400',
    lineHeight: 18,
    letterSpacing: 0.5,
    textTransform: 'capitalize',
    color: '#FF6B6B',
    fontFamily: 'AGAROX',
    textAlign: 'center',
  },
  toneTextCalm: {
    fontSize: 24,
    fontWeight: '400',
    lineHeight: 29,
    letterSpacing: 0.5,
    textTransform: 'capitalize',
    color: '#36CFC9',
    fontFamily: 'AGAROX',
    textAlign: 'center',
  },
  toneTextFriendly: {
    fontSize: 14.9333,
    fontWeight: '400',
    lineHeight: 18,
    letterSpacing: 0.5,
    textTransform: 'capitalize',
    color: '#C99BFF',
    fontFamily: 'AGAROX',
    textAlign: 'center',
  },
  buttonSection: {
    width: 345,
    gap: 8,
    marginTop: 16,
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
});
