import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// TODO: Re-enable when OTP API is ready (email/name/DOB from team)
// import { resendOTP } from '../services/cognitoService';
import { saveAuthState, saveCurrentUserPhone } from '../utils/authStorage';
import { hasCompletedOnboarding, saveUserProfile } from '../utils/userProfileStorage';

const { width, height } = Dimensions.get('window');

export default function OTPScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const phoneNumber = (params.phoneNumber as string) || '';
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resendTimer, setResendTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => {
        setResendTimer(resendTimer - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendTimer]);

  const handleOtpChange = (text: string, index: number) => {
    // Only allow single digit
    if (text.length > 1) {
      text = text.slice(-1);
    }
    
    // Only allow digits
    if (text && !/^\d$/.test(text)) {
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    // Auto-focus next input
    if (text && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    // Handle backspace to move to previous input
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = () => {
    if (!canResend || !phoneNumber) return;
    // Skip API call until backend is ready; just reset timer for UI
    setResendTimer(30);
    setCanResend(false);
  };

  const handleContinue = async () => {
    // Check if all OTP digits are entered
    if (!otp.every(digit => digit !== '')) {
      Alert.alert('Error', 'Please enter the complete OTP code');
      return;
    }

    // Accept any OTP entered by the user
    setVerifying(true);
    try {
      // Small delay for better UX
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Check if user has completed onboarding for this phone number
      const completed = await hasCompletedOnboarding(phoneNumber);
      
      if (completed) {
        // User has completed onboarding, go directly to home
        await saveAuthState(true);
        await saveCurrentUserPhone(phoneNumber);
        setVerifying(false);
        router.replace('/(tabs)');
      } else {
        // New user or incomplete onboarding, go directly to user onboarding flow
        await saveUserProfile(phoneNumber, {
          phoneNumber,
          userType: 'user',
          completedOnboarding: false,
        });
        await saveCurrentUserPhone(phoneNumber);
        setVerifying(false);
        router.replace({
          pathname: '/firstname',
          params: { phoneNumber },
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      setVerifying(false);
    }
  };


  const isOtpComplete = otp.every(digit => digit !== '');

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? -50 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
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
                            <Text style={styles.logoText}>HeiBuddy</Text>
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
                  <Text style={styles.title}>Enter otp</Text>

                  {/* OTP Input Section */}
                  <View style={styles.otpSection}>
                    <Text style={styles.subtitle}>Enter Verification code</Text>
                    
                    {/* OTP Input Boxes */}
                    <View style={styles.otpContainer}>
                      {otp.map((digit, index) => (
                        <TextInput
                          key={index}
                          ref={(ref) => (inputRefs.current[index] = ref)}
                          style={styles.otpInput}
                          value={digit}
                          onChangeText={(text) => handleOtpChange(text, index)}
                          onKeyPress={(e) => handleKeyPress(e, index)}
                          keyboardType="number-pad"
                          maxLength={1}
                          textAlign="center"
                        />
                      ))}
                    </View>

                    {/* Resend Text */}
                    <TouchableOpacity
                      onPress={handleResend}
                      disabled={!canResend || loading}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.resendText, (!canResend || loading) && styles.resendDisabled]}>
                        {loading ? 'Sending...' : canResend ? 'Resend' : `Resend in ${resendTimer}s`}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* Continue Button */}
                  <View style={styles.buttonContainer}>
                    <TouchableOpacity
                      style={[styles.continueButton, (!isOtpComplete || verifying) && styles.continueButtonDisabled]}
                      onPress={handleContinue}
                      activeOpacity={0.85}
                      disabled={!isOtpComplete || verifying}
                    >
                      {verifying ? (
                        <ActivityIndicator color="#F8F6F2" />
                      ) : (
                        <Text style={styles.continueButtonText}>Continue</Text>
                      )}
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
        </ScrollView>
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
    flexGrow: 1,
    paddingBottom: Platform.OS === 'ios' ? 300 : 0,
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
    borderRadius: 246.5,
  },
  outerCircle: {
    width: 369,
    height: 369,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.36)',
    borderRadius: 192.5,
  },
  secondCircle: {
    width: 264,
    height: 264,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.056,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    borderRadius: 132,
  },
  thirdCircle: {
    width: 194.3,
    height: 194.3,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 97.15,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 25,
    elevation: 4,
  },
  fourthCircle: {
    width: 140.45,
    height: 140.45,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 70.225,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 25,
    elevation: 4,
  },
  fifthCircle: {
    width: 88.7,
    height: 88.7,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 44.35,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 25,
    elevation: 4,
  },
  innerCircle: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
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
  },
  cardContainer: {
    position: 'absolute',
    width: '100%',
    height: Platform.OS === 'ios' ? 500 : 447,
    bottom: 0,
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
    marginBottom: Platform.OS === 'ios' ? 16 : 16,
  },
  otpSection: {
    width: 342,
    gap: 10,
  },
  subtitle: {
    width: 137,
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 17,
    letterSpacing: -0.4,
    color: 'rgba(0, 0, 0, 0.48)',
    fontFamily: 'Gilroy-Medium',
  },
  otpContainer: {
    flexDirection: 'row',
    gap: 10,
    width: 342,
    height: 56,
  },
  otpInput: {
    flex: 1,
    height: 56,
    backgroundColor: '#E9ECFF',
    borderRadius: 10,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 15,
    letterSpacing: -0.914286,
    color: '#3B82F6',
    fontFamily: 'Inter',
    textAlign: 'center',
  },
  resendText: {
    width: 342,
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 15,
    textAlign: 'right',
    textDecorationLine: 'underline',
    color: '#3B82F6',
    fontFamily: 'Gilroy-SemiBold',
  },
  resendDisabled: {
    opacity: 0.6,
  },
  buttonContainer: {
    width: 345,
    gap: 8,
    marginTop: Platform.OS === 'ios' ? 12 : 20,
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
  continueButtonDisabled: {
    backgroundColor: '#CCDAFF',
    opacity: 0.6,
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
});
