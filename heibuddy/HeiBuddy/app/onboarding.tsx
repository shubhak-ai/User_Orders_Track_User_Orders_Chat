import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

const ONBOARDING_SLIDES = [
  require('../assets/OnboardingSlides/HB_Onboarding_1.png'),
  require('../assets/OnboardingSlides/HB_Onboarding_2.png'),
  require('../assets/OnboardingSlides/HB_Onboarding_3.png'),
  require('../assets/OnboardingSlides/HB_Onboarding_4.png'),
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [currentScreen, setCurrentScreen] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Reset animations when screen changes
    fadeAnim.setValue(0);
    slideAnim.setValue(50);
    
    // Animate in the new screen
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, [currentScreen]);

  const handleNext = () => {
    // Move to next screen or navigate to home
    if (currentScreen < 3) {
      // Animate out current screen
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: -50,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setCurrentScreen(currentScreen + 1);
      });
    } else {
      // On landing page 4, navigate to login screen
      router.replace('/login');
    }
  };

  const handleSkip = () => {
    router.replace('/login');
  };

  const renderLandingPage1 = () => (
    <View style={styles.contentWrapper}>
      {/* Title - top */}
      <Text style={styles.title}>One App.{'\n'}Every Services.</Text>

      {/* Image - middle */}
      <Image
        source={ONBOARDING_SLIDES[0]}
        style={styles.contentBox}
        resizeMode="contain"
      />

      {/* Description - bottom */}
      <Text style={styles.description}>
        Food, rides, medicines, health, travel — all in one place.
      </Text>
    </View>
  );

  const renderLandingPage2 = () => (
    <View style={styles.contentWrapper}>
      <Text style={styles.title2}>Just Talk or Tap</Text>
      <Image
        source={ONBOARDING_SLIDES[1]}
        style={styles.contentBox}
        resizeMode="contain"
      />
      <Text style={styles.description2}>
        Order, book, and manage services by voice or touch — your choice.
      </Text>
    </View>
  );

  const renderLandingPage3 = () => (
    <View style={styles.contentWrapper}>
      <Text style={styles.title3}>Done in{'\n'}Seconds</Text>
      <Image
        source={ONBOARDING_SLIDES[2]}
        style={styles.contentBox}
        resizeMode="contain"
      />
      <Text style={styles.description3}>
        Most tasks finish in 3 steps. No confusion. No clutter.
      </Text>
    </View>
  );

  const renderLandingPage4 = () => (
    <View style={styles.contentWrapper}>
      <Text style={styles.title4}>Safe. Secure. Reliable.</Text>
      <Image
        source={ONBOARDING_SLIDES[3]}
        style={styles.contentBox}
        resizeMode="contain"
      />
      <Text style={styles.description4}>
        Your data and payments are protected — always.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Main content - conditionally render based on currentScreen */}
        <View style={styles.contentArea}>
          <Animated.View
            style={[
              styles.animatedContent,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {currentScreen === 0 
              ? renderLandingPage1() 
              : currentScreen === 1 
              ? renderLandingPage2() 
              : currentScreen === 2
              ? renderLandingPage3()
              : renderLandingPage4()}
          </Animated.View>
        </View>

        {/* Buttons - Fixed at bottom */}
        <View style={styles.buttonContainer}>
          {/* Skip and Next buttons for both screens */}
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleSkip}
            activeOpacity={0.7}
          >
            <Text style={styles.secondaryButtonText}>Skip</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleNext}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryButtonText}>
              {currentScreen === 3 ? 'Get Started' : 'Next'}
            </Text>
            <Text style={styles.arrowIcon}>→</Text>
          </TouchableOpacity>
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
    backgroundColor: '#FFFFFF',
    borderRadius: 48,
    marginHorizontal: 0,
    paddingHorizontal: 24,
    paddingTop: 76,
    paddingBottom: 24,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
    justifyContent: 'space-between',
  },
  contentArea: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 0,
    overflow: 'hidden',
    minHeight: 0,
  },
  animatedContent: {
    width: '100%',
    flex: 1,
  },
  contentWrapper: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
    flexShrink: 1,
  },
  title: {
    width: 345,
    fontSize: 48,
    fontWeight: '400',
    lineHeight: 59,
    textAlign: 'center',
    letterSpacing: -1,
    textTransform: 'capitalize',
    color: '#3B82F6',
    fontFamily: 'Gilroy-SemiBold',
    marginTop: 0,
    marginBottom: 13,
    alignSelf: 'center',
  },
  title2: {
    width: 247,
    fontSize: 48,
    fontWeight: '400',
    lineHeight: 59,
    textAlign: 'center',
    letterSpacing: -1,
    textTransform: 'capitalize',
    color: '#3B82F6',
    fontFamily: 'Gilroy-SemiBold',
    marginTop: 0,
    marginBottom: 13,
    alignSelf: 'center',
  },
  title3: {
    width: 345,
    fontSize: 48,
    fontWeight: '400',
    lineHeight: 59,
    textAlign: 'center',
    letterSpacing: -1,
    textTransform: 'capitalize',
    color: '#3B82F6',
    fontFamily: 'Gilroy-SemiBold',
    marginTop: 0,
    marginBottom: 13,
    alignSelf: 'center',
  },
  title4: {
    width: 345,
    fontSize: 48,
    fontWeight: '400',
    lineHeight: 59,
    textAlign: 'center',
    letterSpacing: -1,
    textTransform: 'capitalize',
    color: '#3B82F6',
    fontFamily: 'Gilroy-SemiBold',
    marginTop: 0,
    marginBottom: 13,
    alignSelf: 'center',
  },
  contentBox: {
    width: 345,
    height: 342,
    alignSelf: 'center',
    marginBottom: 25,
    marginTop: 13,
  },
  description: {
    width: 250,
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 20,
    textAlign: 'center',
    textTransform: 'capitalize',
    color: 'rgba(0, 0, 0, 0.64)',
    fontFamily: 'Gilroy-SemiBold',
    alignSelf: 'center',
    marginBottom: 0,
  },
  description2: {
    width: 250,
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 20,
    textAlign: 'center',
    textTransform: 'capitalize',
    color: 'rgba(0, 0, 0, 0.64)',
    fontFamily: 'Gilroy-SemiBold',
    alignSelf: 'center',
    marginBottom: 0,
  },
  description3: {
    width: 250,
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 20,
    textAlign: 'center',
    textTransform: 'capitalize',
    color: 'rgba(0, 0, 0, 0.64)',
    fontFamily: 'Gilroy-SemiBold',
    alignSelf: 'center',
    marginBottom: 0,
  },
  description4: {
    width: 250,
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 20,
    textAlign: 'center',
    textTransform: 'capitalize',
    color: 'rgba(0, 0, 0, 0.64)',
    fontFamily: 'Gilroy-SemiBold',
    alignSelf: 'center',
    marginBottom: 0,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    width: 345,
    height: 56,
    alignSelf: 'center',
    paddingHorizontal: 0,
    marginTop: 0,
    marginBottom: 0,
  },
  secondaryButton: {
    width: 177,
    height: 56,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(0, 0, 0, 0.64)',
    fontFamily: 'Inter',
    letterSpacing: -0.914,
  },
  primaryButton: {
    width: 160,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#475CFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 4,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '400',
    color: '#FFFFFF',
    fontFamily: 'Gilroy',
    lineHeight: 16,
  },
  arrowIcon: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
