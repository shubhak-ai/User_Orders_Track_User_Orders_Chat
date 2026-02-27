import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Dimensions, Image, KeyboardAvoidingView, Linking, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

// TODO: Re-enable when backend supports email/name/DOB and OTP API is ready
// import { sendOTP } from '../services/cognitoService';

// URLs for legal pages (open in browser)
const TERMS_URL = 'https://heibuddy.ai/terms-and-conditions';
const PRIVACY_URL = 'https://heibuddy.ai/privacy-policy';

export default function LoginScreen() {
  const router = useRouter();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const countryCode = '+91'; // Hardcoded India country code

  const handleContinue = () => {
    if (!agreeTerms) {
      Alert.alert('Error', 'Please agree to the Terms and Conditions and Privacy Policy');
      return;
    }
    // Validate phone number (10 digits for India)
    const digitsOnly = phoneNumber.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      Alert.alert('Error', 'Please enter a valid 10-digit phone number');
      return;
    }

    const fullPhoneNumber = `${countryCode}${digitsOnly.slice(-10)}`;

    // Skip sendOTP until backend has email/name/DOB; any OTP accepted on next screen
    router.push({
      pathname: '/otp',
      params: { phoneNumber: fullPhoneNumber },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? -50 : 20}
      >
        <View style={styles.scrollContent} pointerEvents="box-none">
          <View style={styles.container}>
            {/* Gradient Background Section */}
            <LinearGradient
              colors={['#B3BBFF', '#5B6DF7']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientBackground}
            >
              {/* Decorative Circles */}
              <View style={styles.circleContainer}>
                {/* Outer Circle */}
                <View style={styles.outerCircle}>
                  <View style={styles.secondCircle}>
                    <View style={styles.thirdCircle}>
                      <View style={styles.fourthCircle}>
                        <View style={styles.fifthCircle}>
                          <View style={styles.innerCircle}>
                            <Image
                              source={require('../assets/images/LoginLogo.png')}
                              style={styles.logoImage}
                              resizeMode="contain"
                            />
                            <Text
                              style={styles.logoText}
                              numberOfLines={1}
                              adjustsFontSizeToFit
                              minimumFontScale={0.6}
                            >
                              HeiBuddy
                            </Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            </LinearGradient>

            {/* White Card Section */}
            <View style={styles.cardContainer}>
              <View style={styles.card}>
                <View style={styles.cardContent}>
                  {/* Title */}
                  <Text style={styles.title}>Enter your number</Text>

                  {/* Phone Input and Terms */}
                  <View style={styles.inputContainer}>
                    <View style={styles.inputWrapper}>
                      <View style={styles.countryCodeContainer}>
                        <Text style={styles.countryCodeText}>
                          {countryCode}
                        </Text>
                      </View>
                      <View style={styles.divider} />
                      <TextInput
                        style={styles.input}
                        placeholder="Phone number"
                        placeholderTextColor="rgba(0, 0, 0, 0.6)"
                        value={phoneNumber}
                        onChangeText={(text) => setPhoneNumber(text.replace(/\D/g, ''))}
                        keyboardType="number-pad"
                        maxLength={10}
                      />
                    </View>
                    {/* Terms and Privacy agreement - next to login text box */}
                    <View style={styles.termsContainer}>
                      <View style={styles.termsCheckRow}>
                        <TouchableOpacity
                          style={styles.checkboxTouchable}
                          onPress={() => setAgreeTerms((prev) => !prev)}
                          activeOpacity={0.7}
                        >
                          <View style={[styles.checkbox, agreeTerms && styles.checkboxChecked]}>
                            {agreeTerms && <Text style={styles.checkmark}>✓</Text>}
                          </View>
                        </TouchableOpacity>
                        <Text style={styles.termsText}>
                          I have read and agree to the{' '}
                          <Text style={styles.termsLink} onPress={() => Linking.openURL(TERMS_URL)}>
                            Terms and Conditions
                          </Text>
                          {' '}and{' '}
                          <Text style={styles.termsLink} onPress={() => Linking.openURL(PRIVACY_URL)}>
                            Privacy Policy
                          </Text>
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Continue Button */}
                  <View style={styles.buttonContainer}>
                    <TouchableOpacity
                      style={styles.continueButton}
                      onPress={handleContinue}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.continueButtonText}>Continue</Text>
                    </TouchableOpacity>

                    {/* Privacy Text */}
                    <Text style={styles.privacyText}>
                      We use this only to secure your account.
                    </Text>
                  </View>
                </View>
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
    backgroundColor: '#E9ECFF',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#E9ECFF',
    borderRadius: 48,
    minHeight: height,
  },
  gradientBackground: {
    width: '100%',
    height: 486,
    borderTopLeftRadius: 42,
    borderTopRightRadius: 42,
    position: 'relative',
    overflow: 'hidden',
  },
  circleContainer: {
    position: 'absolute',
    width: 493,
    height: 493,
    left: -50,
    top: 5,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.36)',
    borderRadius: 247,
    overflow: 'hidden',
  },
  outerCircle: {
    width: 369,
    height: 369,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.36)',
    borderRadius: 185,
    overflow: 'hidden',
  },
  secondCircle: {
    width: 264,
    height: 264,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    borderRadius: 132,
    overflow: 'hidden',
  },
  thirdCircle: {
    width: 194,
    height: 194,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 97,
    overflow: 'hidden',
    ...(Platform.OS === 'ios' && {
      shadowColor: '#000',
      shadowOffset: { width: 2, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 25,
    }),
    ...(Platform.OS === 'android' && { elevation: 0 }),
  },
  fourthCircle: {
    width: 140,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 70,
    overflow: 'hidden',
    ...(Platform.OS === 'ios' && {
      shadowColor: '#000',
      shadowOffset: { width: 2, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 25,
    }),
    ...(Platform.OS === 'android' && { elevation: 0 }),
  },
  fifthCircle: {
    width: 88,
    height: 88,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 44,
    overflow: 'hidden',
    ...(Platform.OS === 'ios' && {
      shadowColor: '#000',
      shadowOffset: { width: 2, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 25,
    }),
    ...(Platform.OS === 'android' && { elevation: 0 }),
  },
  innerCircle: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 12,
    gap: 8,
  },
  logoImage: {
    width: 44,
    height: 28,
  },
  logoText: {
    fontSize: 14.8568,
    fontWeight: '400',
    fontStyle: 'italic',
    lineHeight: 18,
    letterSpacing: -0.247614,
    color: 'rgba(255, 255, 255, 0.48)',
    fontFamily: 'Gilroy-SemiBoldItalic',
    textAlign: 'center',
  },
  cardContainer: {
    position: 'absolute',
    width: '100%',
    height: Platform.OS === 'ios' ? 450 : 447,
    bottom: 0,
    marginBottom: 32,
    paddingHorizontal: 0,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: Platform.OS === 'ios' ? 40 : 40,
    justifyContent: 'space-between',
  },
  cardContent: {
    width: 345,
    alignSelf: 'center',
    gap: 28,
  },
  title: {
    width: 345,
    fontSize: 40,
    fontWeight: '400',
    lineHeight: 49,
    letterSpacing: -0.914286,
    textTransform: 'capitalize',
    color: '#3B82F6',
    fontFamily: 'Gilroy-SemiBold',
    marginBottom: Platform.OS === 'ios' ? 24 : 36,
  },
  inputContainer: {
    width: 345,
    marginBottom: Platform.OS === 'ios' ? 20 : 32,
  },
  inputWrapper: {
    width: 345,
    height: 56,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CCDAFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  countryCodeInput: {
    minWidth: 50,
    maxWidth: 70,
    height: '100%',
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 20,
    color: 'rgba(0, 0, 0, 0.6)',
    fontFamily: 'Gilroy-SemiBold',
    paddingRight: 12,
    textAlign: 'left',
  },
  countryCodeContainer: {
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingRight: 12,
    minWidth: 50,
  },
  countryCodeText: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 20,
    color: '#3B82F6',
    fontFamily: 'Gilroy-SemiBold',
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: '#CCDAFF',
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    lineHeight: 20,
    color: 'rgba(0, 0, 0, 0.6)',
    fontFamily: 'Gilroy-SemiBold',
  },
  buttonContainer: {
    width: 345,
    gap: 8,
    marginTop: -8,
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
  privacyText: {
    width: 345,
    fontSize: 10,
    fontWeight: '400',
    lineHeight: 12,
    textAlign: 'center',
    color: '#3B82F6',
    fontFamily: 'Gilroy-Medium',
  },
  termsContainer: {
    width: '100%',
    marginTop: 12,
    marginBottom: 0,
  },
  termsCheckRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  checkboxTouchable: {
    padding: 2,
  },
  checkbox: {
    width: 16,
    height: 16,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#3B82F6',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  termsText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: 'rgba(0, 0, 0, 0.8)',
    fontFamily: 'Gilroy-Medium',
  },
  termsLink: {
    color: '#3B82F6',
    textDecorationLine: 'underline',
    fontFamily: 'Gilroy-SemiBold',
  },
});
