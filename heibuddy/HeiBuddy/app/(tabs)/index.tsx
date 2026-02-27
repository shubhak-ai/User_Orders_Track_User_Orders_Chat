import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, Keyboard, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { StatusBar } from 'expo-status-bar';

import PulseIcon from '../../assets/images/Pulse.svg';
import UserIcon from '../../assets/images/User-Icon.svg';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVoiceAssistant } from '../../hooks/useVoiceAssistant';
import { getLocalFallbackIntent } from '../../lib/intent-service';
import { getNavigationRoute, parseIntent } from '../../lib/voice-assistant-utils';
import { getAuthState, getCurrentUserPhone } from '../../utils/authStorage';
import { getUserProfile } from '../../utils/userProfileStorage';
import { useTheme } from '../../contexts/ThemeContext';
import { Colors } from '../../constants/theme';
import { getCurrentLocation } from '../../utils/locationWeatherService';

const { width, height } = Dimensions.get('window');
const DESIGN_WIDTH = 393;
const DESIGN_HEIGHT = 2140;
const HEADER_HEIGHT = 409;

// Helper function to get greeting based on time
const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning,';
  if (hour < 17) return 'Good Afternoon,';
  return 'Good Evening,';
};

// Custom Orders Icon Component using Frame.svg
const OrdersIcon = ({ color = '#A0A0A0', size = 28 }: { color?: string; size?: number }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Path
        d="M22.4709 11.312L24.0862 21.812C24.3037 23.2255 23.2101 24.5002 21.7801 24.5002H6.21957C4.78951 24.5002 3.69592 23.2255 3.91338 21.812L5.52875 11.312C5.70388 10.1738 6.6833 9.3335 7.83496 9.3335H20.1647C21.3163 9.3335 22.2957 10.1738 22.4709 11.312Z"
        fill={color}
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M16.3332 5.83333C16.3332 4.54467 15.2885 3.5 13.9998 3.5C12.7111 3.5 11.6665 4.54467 11.6665 5.83333"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default function HomeScreen() {
  const router = useRouter();
  const { theme, isDark } = useTheme();
  const [llmResponse, setLlmResponse] = useState<string>('');
  const [userName, setUserName] = useState<string>('User');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [location, setLocation] = useState<string>('Bengaluru');
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rippleAnim1 = useRef(new Animated.Value(0)).current;
  const rippleAnim2 = useRef(new Animated.Value(0)).current;
  const rippleAnim3 = useRef(new Animated.Value(0)).current;
  const scrollY = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();
  const [statusBarStyle, setStatusBarStyle] = useState<'light' | 'dark'>('light');

  // Load user profile
  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const isAuth = await getAuthState();
        if (isAuth) {
          const phoneNumber = await getCurrentUserPhone();
          if (phoneNumber) {
            setPhoneNumber(phoneNumber);
            const profile = await getUserProfile(phoneNumber);
            setUserName(profile?.firstName?.trim() || 'User');
          }
        }
      } catch (error) {
        console.error('Error loading user profile:', error);
      }
    };
    loadUserProfile();
  }, []);

  // Update status bar style (light/dark) based on scroll - so icons visible on blue vs white
  useEffect(() => {
    const listener = scrollY.addListener(({ value }) => {
      setStatusBarStyle(value > 250 ? 'dark' : 'light');
    });
    return () => scrollY.removeListener(listener);
  }, [scrollY]);

  // Load location
  useEffect(() => {
    const loadLocation = async () => {
      try {
        const locationData = await getCurrentLocation();
        setLocation(locationData.city);
      } catch (error) {
        console.error('Error loading location:', error);
      }
    };
    loadLocation();
  }, []);

  // Voice assistant hook with wake word detection
  const {
    state,
    transcript,
    isListening,
    isConfirming,
    confirm,
    deny,
    startListening,
    processCommand,
    error: _error,
  } = useVoiceAssistant(
    {
      onWakeWordDetected: () => {
        if (__DEV__) {
          console.log('✅ Wake word "Hey Buddy" detected!');
        }
      },
      onCommandReceived: (command) => {
        if (__DEV__) {
          console.log('📝 Command received:', command);
        }
      },
      onConfirmed: (transcript) => {
        if (__DEV__) {
          console.log('✅ Command confirmed:', transcript);
        }
        
        const fallbackAction = getLocalFallbackIntent(transcript);
        
        if (fallbackAction) {
          if (fallbackAction.target && (fallbackAction.type === "navigate" || fallbackAction.type === "navigate_and_prefill")) {
            router.push(fallbackAction.target as any);
            setLlmResponse(fallbackAction.speechResponse);
          } else {
            setLlmResponse(fallbackAction.speechResponse);
          }
        } else {
          const intent = parseIntent(transcript);
          const route = getNavigationRoute(intent);
          
          if (route) {
            router.push(route as any);
            setLlmResponse(`Opening ${intent.possibleSubcategory || 'service'}...`);
          } else {
            setLlmResponse(`Processing: "${transcript}"`);
          }
        }
      },
      onDenied: () => {
        setLlmResponse('');
      },
      onListeningChange: (listening) => {
        if (__DEV__) {
          console.log('🎤 Listening state changed:', listening);
        }
      },
      onTranscriptChange: (text) => {
        if (__DEV__) {
          console.log('📄 Transcript changed:', text);
        }
      },
      onError: (errorMsg) => {
        if (__DEV__) {
          console.error('❌ Voice assistant error:', errorMsg);
        }
      },
    },
    { autoStart: true }
  );

  // Microphone animations
  useEffect(() => {
    if (isListening) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );

      const ripple1 = Animated.loop(
        Animated.sequence([
          Animated.timing(rippleAnim1, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(rippleAnim1, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );

      const ripple2 = Animated.loop(
        Animated.sequence([
          Animated.delay(400),
          Animated.timing(rippleAnim2, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(rippleAnim2, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );

      const ripple3 = Animated.loop(
        Animated.sequence([
          Animated.delay(800),
          Animated.timing(rippleAnim3, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(rippleAnim3, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );

      pulse.start();
      ripple1.start();
      ripple2.start();
      ripple3.start();

      return () => {
        pulse.stop();
        ripple1.stop();
        ripple2.stop();
        ripple3.stop();
      };
    } else {
      pulseAnim.setValue(1);
      rippleAnim1.setValue(0);
      rippleAnim2.setValue(0);
      rippleAnim3.setValue(0);
    }
  }, [isListening, pulseAnim, rippleAnim1, rippleAnim2, rippleAnim3]);

  // Text input for emulator testing (long-press mic to toggle)
  const [textInput, setTextInput] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);

  const handleMicrophonePress = async () => {
    try {
      if (isConfirming && confirm) {
        confirm();
      } else if (!isListening && startListening) {
        try {
          await startListening();
        } catch (error: any) {
          console.warn('⚠️ Could not start voice recognition:', error?.message || 'Unknown error');
        }
      }
    } catch (error) {
      console.warn('⚠️ Error in microphone press handler:', error);
    }
  };

  const handleMicLongPress = () => {
    setShowTextInput(prev => !prev);
  };

  const handleSendText = () => {
    if (!textInput.trim()) return;
    Keyboard.dismiss();
    processCommand(textInput.trim());
    setTextInput('');
  };

  const ripple1Scale = rippleAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 2],
  });

  const ripple1Opacity = rippleAnim1.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.6, 0.3, 0],
  });

  const ripple2Scale = rippleAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 2],
  });

  const ripple2Opacity = rippleAnim2.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.6, 0.3, 0],
  });

  const ripple3Scale = rippleAnim3.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 2],
  });

  const ripple3Opacity = rippleAnim3.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.6, 0.3, 0],
  });

  // Status bar area: transparent when blue header visible, white when white content reaches top
  const statusBarOverlayColor = scrollY.interpolate({
    inputRange: [0, 200, 350, HEADER_HEIGHT],
    outputRange: ['rgba(255,255,255,0)', 'rgba(255,255,255,0.3)', 'rgba(255,255,255,0.8)', 'rgba(255,255,255,1)'],
  });

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: Colors[theme].background }]} edges={[]}>
      <StatusBar style={statusBarStyle} translucent />
      {/* Status bar overlay: transparent at top, white when white content scrolls up */}
      <Animated.View
        style={[
          styles.statusBarOverlay,
          {
            height: insets.top,
            backgroundColor: statusBarOverlayColor,
          },
        ]}
        pointerEvents="none"
      />
      <Animated.ScrollView
        style={[styles.scrollView, { backgroundColor: Colors[theme].background }]}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        {/* Main Container */}
        <View style={[styles.mainContainer, { backgroundColor: Colors[theme].background }]}>
          {/* Header Section - Blue Background */}
          <View style={[styles.headerSection, { backgroundColor: Colors[theme].headerBackground }]}>
            {/* Location + Name Row - aligned */}
            <View style={[styles.headerTopRow, { top: 10 + insets.top }]}>
              <View style={styles.locationLeftCorner}>
                <MaterialIcons name="location-on" size={18} color="#FFFFFF" />
                <Text style={styles.locationText}>{location}</Text>
              </View>
              <View style={styles.userNameAndIconRow}>
              <View style={styles.userNameColumn}>
                <Text style={styles.greetingText}>{getGreeting()}</Text>
                <Text style={styles.userNameText}>{userName}</Text>
              </View>
              <TouchableOpacity
                style={styles.userIconTopRight}
                onPress={() => router.push('/(tabs)/profile')}
                activeOpacity={0.8}
              >
                <Image
                  source={require('../../assets/images/User-Icon.png')}
                  style={styles.avatarImage}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>
          </View>
            {/* Search Bar - full width */}
            <View style={[styles.searchBarWrapper, { top: 56 + insets.top }]}>
              <View style={styles.searchBar}>
                <MaterialIcons name="search" size={18} color="#0F1729" />
                <Text style={[styles.searchPlaceholder, { flex: 1 }]}>Search or say what you need…</Text>
                <TouchableOpacity 
                  style={[
                    styles.searchBarMicButton,
                    {
                      backgroundColor: theme === 'dark' ? Colors[theme].cardBackground : '#FFFFFF',
                      borderColor: theme === 'dark' ? Colors[theme].border : 'rgba(0, 0, 0, 0.12)',
                    },
                  ]}
                  onPress={handleMicrophonePress}
                  activeOpacity={0.7}
                >
                  <MaterialIcons 
                    name="mic" 
                    size={18} 
                    color={isListening ? "#FFFFFF" : (theme === 'dark' ? "#FFFFFF" : Colors[theme].text)} 
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Microphone Section */}
            <View style={styles.microphoneSection}>
              {/* Outer Ripple Circles */}
              {isListening && (
                <>
                  <Animated.View
                    style={[
                      styles.rippleCircle,
                      {
                        transform: [{ scale: ripple1Scale }],
                        opacity: ripple1Opacity,
                      },
                    ]}
                  />
                  <Animated.View
                    style={[
                      styles.rippleCircle,
                      {
                        transform: [{ scale: ripple2Scale }],
                        opacity: ripple2Opacity,
                      },
                    ]}
                  />
                  <Animated.View
                    style={[
                      styles.rippleCircle,
                      {
                        transform: [{ scale: ripple3Scale }],
                        opacity: ripple3Opacity,
                      },
                    ]}
                  />
                </>
              )}

              {/* Frame 23 - Large Circle Container */}
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={handleMicrophonePress}
                onLongPress={handleMicLongPress}
                delayLongPress={600}
                style={styles.frame23}
              >
                {/* Frame 23 Image - Replaces the two round circles */}
                <Image
                  source={require('../../assets/images/Frame 23.png')}
                  style={styles.frame23Image}
                  resizeMode="contain"
                />
                {/* Ellipse 7 - Microphone Image */}
                <Animated.View
                  style={[
                    styles.ellipse7,
                    {
                      transform: [{ scale: pulseAnim }],
                    },
                  ]}
                >
                  <Image
                    source={require('../../assets/images/Ellipse 7.png')}
                    style={styles.ellipse7Image}
                    resizeMode="contain"
                  />
                  {/* Microphone Icon - Centered on Ellipse 7 */}
                  <View style={styles.microphoneIcon}>
                    <MaterialIcons name="mic" size={44} color="#FFFFFF" />
                  </View>
                </Animated.View>
              </TouchableOpacity>
            </View>

            {/* Tap to speak text */}
            <View style={styles.tapToSpeakContainer}>
              <Text style={styles.tapToSpeakText}>
                {showTextInput ? 'Type your command' : 'Tap to speak'}
              </Text>
            </View>

            {/* Text input for emulator testing (long-press mic to toggle) */}
            {showTextInput && (
              <View style={styles.textInputOverlay}>
                <TextInput
                  style={styles.debugTextInput}
                  placeholder="Type command..."
                  placeholderTextColor="#999"
                  value={textInput}
                  onChangeText={setTextInput}
                  onSubmitEditing={handleSendText}
                  returnKeyType="send"
                  autoFocus
                />
                <TouchableOpacity style={styles.sendButton} onPress={handleSendText}>
                  <MaterialIcons name="send" size={20} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            )}

            {/* White gradient overlay - bottom 20% */}
            <LinearGradient
              colors={['rgba(42, 159, 212, 0)', 'rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.6)', '#FFFFFF']}
              locations={[0, 0.3, 0.7, 1]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.headerWhiteGradient}
            />
          </View>

          {/* Content Sections */}
          <View style={styles.contentSections}>
            {/* AI Driven Suggestions */}
            <View style={[styles.section, { backgroundColor: Colors[theme].cardBackground }]}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleContainer}>
                  <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>AI DRIVEN SUGGESTIONS</Text>
                  <Text style={[styles.sectionSubtitle, { color: Colors[theme].textSecondary }]}>Recommended by Hei Buddy based on your daily needs</Text>
                </View>
              </View>

              <View style={[styles.suggestionCard, { backgroundColor: Colors[theme].cardBackground, borderColor: Colors[theme].border }]}>
                <Text style={[styles.suggestionTitle, { color: Colors[theme].text }]}>Morning commute ready</Text>
                
                <View style={styles.timeBadge}>
                  <View style={styles.timeBadgeInner}>
                    <Text style={[styles.timeBadgeText, { color: Colors[theme].text }]}>8:15 AM pickup</Text>
                  </View>
                  <View style={styles.trafficInfo}>
                    <Text style={[styles.trafficText, { color: Colors[theme].text }]}>Traffic</Text>
                    <View style={[styles.divider, { backgroundColor: Colors[theme].text }]} />
                    <Text style={[styles.durationText, { color: Colors[theme].textSecondary }]}>45 mins</Text>
                  </View>
                </View>

                <View style={styles.routeInfo}>
                  <View style={styles.routeIconContainer}>
                    <Image
                      source={require('../../assets/images/Rectangle 3 2.png')}
                      style={styles.routeIconImage}
                      resizeMode="contain"
                    />
                  </View>
                  <View style={styles.routeDetails}>
                    <View style={styles.routeCard}>
                      <View style={styles.saveBadge}>
                        <Text style={styles.saveBadgeText}>Save ₹40</Text>
                      </View>
                      <View style={styles.routeContent}>
                        <View style={styles.routeHeader}>
                          <Image
                            source={require('../../assets/images/Rectangle 26 2.png')}
                            style={styles.routeImage}
                            resizeMode="cover"
                          />
                          <Text style={[styles.routeTitle, { color: Colors[theme].text }]}>Ola Share + Breakfast pickup</Text>
                          <View style={[styles.divider, { backgroundColor: Colors[theme].text }]} />
                          <Text style={[styles.durationText, { color: Colors[theme].textSecondary }]}>5 mins</Text>
                          <MaterialIcons name="chevron-right" size={16} color={Colors[theme].text} />
                        </View>
                      </View>
                    </View>
                  </View>
                </View>

                <TouchableOpacity style={styles.bookTogetherButton}>
                  <View style={styles.bookTogetherContent}>
                    <Image
                      source={require('../../assets/images/Rectangle 13.png')}
                      style={styles.bookTogetherIconInline}
                      resizeMode="contain"
                    />
                    <Text style={styles.bookTogetherText}>Book together</Text>
                    <MaterialIcons name="chevron-right" size={16} color="#FFFFFF" />
                  </View>
                </TouchableOpacity>

                <View style={styles.pagination}>
                  <View style={[styles.paginationDot, styles.paginationDotActive]} />
                  <View style={styles.paginationDot} />
                  <View style={styles.paginationDot} />
                  <View style={styles.paginationDot} />
                  <View style={styles.paginationDot} />
                </View>
              </View>
            </View>

            {/* Magic Moments */}
            <View style={[styles.section, { backgroundColor: Colors[theme].cardBackground }]}>
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>MAGIC MOMENTS</Text>
                <TouchableOpacity style={styles.viewAllButton}>
                  <Text style={[styles.viewAllText, { color: Colors[theme].textSecondary }]}>View all</Text>
                    <MaterialIcons name="chevron-right" size={16} color={Colors[theme].textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.magicMomentsScrollContent}
                style={styles.magicMomentsScrollContainer}
              >
                <TouchableOpacity style={styles.magicMomentCard}>
                  <View style={styles.magicMomentContent}>
                    <Image
                      source={require('../../assets/images/Rectangle 22.png')}
                      style={styles.magicMomentIcon}
                      resizeMode="contain"
                    />
                    <Text style={[styles.magicMomentTitle, { color: Colors[theme].text }]}>Reorder lunch</Text>
                  </View>
                  <TouchableOpacity style={styles.magicMomentButton}>
                    <View style={styles.magicMomentButtonContent}>
                      <Image
                        source={require('../../assets/images/Rectangle 13.png')}
                        style={styles.magicMomentButtonIcon}
                        resizeMode="contain"
                      />
                      <Text style={styles.magicMomentButtonText}>Order a lunch</Text>
                    </View>
                    <MaterialIcons name="chevron-right" size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                </TouchableOpacity>

                <TouchableOpacity style={styles.magicMomentCard}>
                  <View style={styles.magicMomentContent}>
                    <Image
                      source={require('../../assets/images/Rectangle 22-2.png')}
                      style={styles.magicMomentIcon}
                      resizeMode="contain"
                    />
                    <Text style={[styles.magicMomentTitle, { color: Colors[theme].text }]}>Book usual ride?</Text>
                  </View>
                  <TouchableOpacity style={styles.magicMomentButton}>
                    <View style={styles.magicMomentButtonContent}>
                      <Image
                        source={require('../../assets/images/Rectangle 13-2.png')}
                        style={styles.magicMomentButtonIcon}
                        resizeMode="contain"
                      />
                      <Text style={styles.magicMomentButtonText}>Book a cab</Text>
                    </View>
                    <MaterialIcons name="chevron-right" size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                </TouchableOpacity>

                <TouchableOpacity style={styles.magicMomentCard}>
                  <View style={styles.magicMomentContent}>
                    <Image
                      source={require('../../assets/images/Rectangle 22-3.png')}
                      style={styles.magicMomentIcon}
                      resizeMode="contain"
                    />
                    <Text style={[styles.magicMomentTitle, { color: Colors[theme].text }]}>Evening routine</Text>
                  </View>
                  <TouchableOpacity style={styles.magicMomentButton}>
                    <View style={styles.magicMomentButtonContent}>
                      <Image
                        source={require('../../assets/images/Rectangle 13-3.png')}
                        style={styles.magicMomentButtonIcon}
                        resizeMode="contain"
                      />
                      <Text style={styles.magicMomentButtonText}>Get grocery</Text>
                    </View>
                    <MaterialIcons name="chevron-right" size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                </TouchableOpacity>
              </ScrollView>
            </View>

            {/* Quick Actions */}
            <View style={[styles.section, { backgroundColor: Colors[theme].cardBackground }]}>
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>QUICK ACTIONS</Text>
                <TouchableOpacity style={styles.viewAllButton}>
                  <Text style={[styles.viewAllText, { color: Colors[theme].textSecondary }]}>View all</Text>
                    <MaterialIcons name="chevron-right" size={16} color={Colors[theme].textSecondary} />
                </TouchableOpacity>
              </View>

              <View style={[styles.quickActionsCard, { backgroundColor: Colors[theme].cardBackground }]}>
                <Text style={[styles.quickActionTitle, { color: Colors[theme].text }]}>Lunch suggestion . 1pm</Text>
                
                <View style={styles.timeBadge}>
                  <View style={styles.timeBadgeInner}>
                    <Text style={[styles.timeBadgeText, { color: Colors[theme].text }]}>In just 15 mins</Text>
                  </View>
                  <View style={styles.usualTextContainer}>
                    <Text style={[styles.usualText, { color: Colors[theme].textSecondary }]}>Your Tuesday usual</Text>
                  </View>
                </View>

                <View style={styles.routeInfo}>
                  <View style={styles.routeIconContainerLunch}>
                    <Image
                      source={require('../../assets/images/Rectangle 3-2.png')}
                      style={styles.routeIconImageLarge}
                      resizeMode="cover"
                    />
                  </View>
                  <View style={styles.routeDetails}>
                    <View style={styles.routeCardLunch}>
                      <View style={styles.routeContent}>
                        <View style={styles.routeHeader}>
                          <Image
                            source={require('../../assets/images/Rectangle 26.png')}
                            style={styles.routeImageLarge}
                            resizeMode="cover"
                          />
                          <View style={styles.routeTextContainer}>
                            <Text style={[styles.routeTitleLarge, { color: Colors[theme].text }]}>⁠Biryani from Meghana + {'\n'}Diet Coke</Text>
                            <View style={styles.routeFooter}>
                              <Text style={[styles.priceText, { color: Colors[theme].text }]}>₹340</Text>
                              <View style={[styles.divider, { backgroundColor: Colors[theme].text }]} />
                              <Text style={[styles.deliveryText, { color: Colors[theme].textSecondary }]}>Delivery by 12:55 PM</Text>
                            </View>
                          </View>
                        </View>
                      </View>
                    </View>
                  </View>
                </View>

                <TouchableOpacity style={styles.bookTogetherButton}>
                  <View style={styles.bookTogetherContent}>
                    <Image
                      source={require('../../assets/images/Rectangle 13.png')}
                      style={styles.bookTogetherIcon}
                      resizeMode="contain"
                    />
                    <Text style={styles.bookTogetherText}>Schedule order</Text>
                    <MaterialIcons name="chevron-right" size={16} color="#FFFFFF" />
                  </View>
                </TouchableOpacity>
              </View>

              <View style={[styles.quickActionsCard, { backgroundColor: Colors[theme].cardBackground }]}>
                <Text style={[styles.quickActionTitle, { color: Colors[theme].text }]}>Rain expected • 6 PM</Text>
                
                <View style={styles.rainInfo}>
                  <Text style={[styles.rainText, { color: Colors[theme].textSecondary }]}>Book covered transport home?</Text>
                </View>

                <View style={styles.frame91}>
                  <Text style={[styles.frame91Text, { color: Colors[theme].text }]}>Reach home in just 20 mins</Text>
                </View>

                <View style={styles.routeInfoRain}>
                  <View style={styles.routeIconContainerRain}>
                    <Image
                      source={require('../../assets/images/Rectangle.png')}
                      style={styles.routeIconImageRain}
                      resizeMode="cover"
                    />
                  </View>
                  <TouchableOpacity style={styles.bookTogetherButtonRain}>
                    <View style={styles.bookTogetherContent}>
                      <Image
                        source={require('../../assets/images/Rectangle 22-4.png')}
                        style={styles.bookTogetherIcon}
                        resizeMode="contain"
                      />
                      <Text style={styles.bookTogetherText}>Set reminder</Text>
                      <MaterialIcons name="chevron-right" size={16} color="#FFFFFF" />
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Daily Visits */}
            <View style={[styles.section, { backgroundColor: Colors[theme].cardBackground }]}>
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>YOUR DAILY VISITS</Text>
                <TouchableOpacity style={styles.viewAllButton}>
                  <Text style={[styles.viewAllText, { color: Colors[theme].textSecondary }]}>View all</Text>
                    <MaterialIcons name="chevron-right" size={16} color={Colors[theme].textSecondary} />
                </TouchableOpacity>
              </View>

              <View style={styles.dailyVisitsContainer}>
                {/* Group 15 - Grocery */}
                <View style={styles.group15}>
                  {/* Group 4 - Icon container */}
                  <View style={styles.group4Grocery}>
                    {/* Ellipse 8 */}
                    <View style={styles.ellipse8Grocery} />
                    {/* Frame 42 */}
                    <View style={styles.frame42}>
                      <Image
                        source={require('../../assets/images/Rectangle 13-3.png')}
                        style={styles.rectangle13}
                        resizeMode="contain"
                      />
                    </View>
                  </View>
                  {/* Frame 134 - Card container */}
                  <View style={styles.frame134Grocery}>
                    {/* Rectangle 29 - Gray border layer (with rounded corners and shadow) */}
                    <View style={styles.rectangle29Grocery} />
                    {/* Subtract - Background layer */}
                    <View style={styles.subtractGrocery} />
                    {/* Ellipse 9 - Gray circle (top-left decoration) */}
                    <View style={styles.ellipse9}>
                      <Image
                        source={require('../../assets/images/Rectangle 13-3.png')}
                        style={styles.ellipse9Image}
                        resizeMode="contain"
                      />
                    </View>
                    {/* Frame 133 - Text container */}
                    <View style={styles.frame133}>
                      <Text style={[styles.dailyVisitTitleGrocery, { color: Colors[theme].text }]}>Grocery</Text>
                      {/* Frame 131 - Count container */}
                      <View style={styles.frame131}>
                        <Text style={[styles.dailyVisitCountTextGrocery, { color: Colors[theme].textSecondary }]}>12</Text>
                        <MaterialIcons name="arrow-forward" size={12} color="#008080" />
                      </View>
                    </View>
                  </View>
                </View>

                  {/* Group 16 - Food */}
                <View style={styles.group15}>
                  {/* Group 4 - Icon container */}
                  <View style={styles.group4Food}>
                    {/* Ellipse 8 */}
                    <View style={styles.ellipse8Food} />
                    {/* Frame 42 */}
                    <View style={styles.frame42}>
                      <Image
                        source={require('../../assets/images/Rectangle 14-3.png')}
                        style={styles.rectangle13}
                        resizeMode="contain"
                      />
                    </View>
                  </View>
                  {/* Frame 134 - Card container */}
                  <View style={styles.frame134Food}>
                    {/* Rectangle 29 - Gray border layer (with rounded corners and shadow) */}
                    <View style={styles.rectangle29} />
                    {/* Subtract - Background layer */}
                    <View style={styles.subtractFood} />
                    {/* Ellipse 9 - White circle (top-left decoration) */}
                    <View style={styles.ellipse9}>
                      <Image
                        source={require('../../assets/images/Rectangle 14-3.png')}
                        style={styles.ellipse9Image}
                        resizeMode="contain"
                      />
                    </View>
                    {/* Frame 133 - Text container */}
                    <View style={styles.frame133}>
                      <Text style={[styles.dailyVisitTitleFood, { color: Colors[theme].text }]}>Food</Text>
                      {/* Frame 131 - Count container */}
                      <View style={styles.frame131}>
                        <Text style={[styles.dailyVisitCountTextFood, { color: Colors[theme].textSecondary }]}>12</Text>
                        <MaterialIcons name="arrow-forward" size={12} color="#FFA501" />
                      </View>
                    </View>
                  </View>
                </View>

                {/* Group 17 - Travel */}
                <View style={styles.group15}>
                  {/* Group 4 - Icon container */}
                  <View style={styles.group4Travel}>
                    {/* Ellipse 8 */}
                    <View style={styles.ellipse8Travel} />
                    {/* Frame 42 */}
                    <View style={styles.frame42}>
                      <Image
                        source={require('../../assets/images/Rectangle 14.png')}
                        style={styles.rectangle13}
                        resizeMode="contain"
                      />
                    </View>
                  </View>
                  {/* Frame 134 - Card container */}
                  <View style={styles.frame134Travel}>
                    {/* Rectangle 29 - Gray border layer (with rounded corners and shadow) */}
                    <View style={styles.rectangle29} />
                    {/* Subtract - Background layer */}
                    <View style={styles.subtractTravel} />
                    {/* Ellipse 9 - White circle (top-left decoration) */}
                    <View style={styles.ellipse9}>
                      <Image
                        source={require('../../assets/images/Rectangle 14.png')}
                        style={styles.ellipse9Image}
                        resizeMode="contain"
                      />
                    </View>
                    {/* Frame 133 - Text container */}
                    <View style={styles.frame133}>
                      <Text style={[styles.dailyVisitTitleTravel, { color: Colors[theme].text }]}>Travel</Text>
                      {/* Frame 131 - Count container */}
                      <View style={styles.frame131}>
                        <Text style={[styles.dailyVisitCountTextTravel, { color: Colors[theme].textSecondary }]}>12</Text>
                        <MaterialIcons name="arrow-forward" size={12} color="#7947EC" />
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            {/* Love from hei buddy */}
            <View style={styles.frame149}>
              <View style={styles.loveTextContainer}>
                <Text style={[styles.loveText, { color: Colors[theme].text }]}>Love</Text>
                <Text style={[styles.loveText, { color: Colors[theme].text }]}>From</Text>
                <Text style={[styles.loveText, { color: Colors[theme].text }]}>Hei Buddy</Text>
              </View>
              <View style={styles.loveIconFrame}>
                <View style={styles.loveIconVector}>
                  <MaterialIcons name="favorite" size={91} color="#FFBDBD" />
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Confirmation Overlay */}
        {isConfirming && transcript && (
          <View style={styles.confirmationOverlay}>
            <View style={styles.confirmationBubble}>
              <Text style={[styles.confirmationText, { color: Colors[theme].text }]}>{transcript}</Text>
            </View>
            <View style={styles.confirmButtonsContainer}>
              <TouchableOpacity
                style={[styles.confirmButton, styles.confirmButtonYes]}
                onPress={() => confirm?.()}
                activeOpacity={0.7}
              >
                <Text style={styles.confirmButtonText}>✓ Yes</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmButton, styles.confirmButtonNo]}
                onPress={() => deny?.()}
                activeOpacity={0.7}
              >
                <Text style={styles.confirmButtonText}>X No</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Transcript Display */}
        {(isListening || transcript) && !isConfirming && (
          <View style={styles.transcriptOverlay}>
            <Text style={[styles.transcriptText, { color: Colors[theme].text }]}>
              {transcript || 'Listening...'}
            </Text>
          </View>
        )}
      </Animated.ScrollView>

      {/* Bottom Navigation */}
      <View style={[styles.bottomNav, { backgroundColor: Colors[theme].cardBackground, borderTopColor: Colors[theme].border, paddingBottom: Math.max(8, insets.bottom) }]}>
        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => router.push('/')}
        >
          <View style={styles.navIcon}>
            <PulseIcon width={28} height={28} color={isDark ? "#5B6DF7" : "#011EFF"} />
          </View>
          <Text style={[styles.navLabelActive, { color: isDark ? "#5B6DF7" : "#011EFF" }]}>PULSE</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => router.push('/(tabs)/orders')}
        >
          <View style={styles.navIcon}>
            <OrdersIcon color={Colors[theme].textSecondary} size={28} />
          </View>
          <Text style={[styles.navLabel, { color: Colors[theme].textSecondary }]}>ORDERS</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItemCenter}
          onPress={handleMicrophonePress}
          onLongPress={handleMicLongPress}
          delayLongPress={600}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#FF6B6B', '#5B6DF7']}
            start={{ x: 0.2, y: 0.2 }}
            end={{ x: 0.8, y: 0.8 }}
            style={styles.navCenterButton}
          >
            <MaterialIcons name="mic" size={24} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => router.push('/(tabs)/explore')}
          activeOpacity={0.7}
        >
          <View style={styles.navIcon}>
            <MaterialIcons name="explore" size={28} color={Colors[theme].textSecondary} />
          </View>
          <Text style={[styles.navLabel, { color: Colors[theme].textSecondary }]}>Explore</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/profile')}>
          <View style={styles.navIcon}>
            <UserIcon width={28} height={28} color={Colors[theme].textSecondary} />
          </View>
          <Text style={[styles.navLabel, { color: Colors[theme].textSecondary }]}>Profile</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  statusBarOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  mainContainer: {
    width,
    minHeight: DESIGN_HEIGHT,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'hidden',
  },
  headerSection: {
    width: width,
    height: 409,
    marginTop: 0,
    backgroundColor: '#2A9FD4', // Lighter blue
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  headerTopRow: {
    position: 'absolute',
    left: 14,
    right: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  locationLeftCorner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  userNameAndIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  userIconTopRight: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationText: {
    fontFamily: 'Gilroy-Medium',
    fontSize: 14,
    lineHeight: 18,
    color: '#FFFFFF',
  },
  searchBarWrapper: {
    position: 'absolute',
    width: width - 28,
    left: 14,
    top: 56,
    zIndex: 5,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingLeft: 16,
    paddingRight: 6,
    gap: 12,
    width: '100%',
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'rgba(0, 0, 0, 0.12)',
  },
  searchPlaceholder: {
    fontFamily: 'Gilroy-Medium',
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: -0.4,
    color: 'rgba(0, 0, 0, 0.5)',
  },
  searchBarMicButton: {
    width: 52,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 2,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  userNameColumn: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 2,
  },
  greetingText: {
    fontFamily: 'Gilroy-Medium',
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: -0.4,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  userNameText: {
    fontFamily: 'Albra Grotesk TRIAL',
    fontSize: 20,
    lineHeight: 27,
    letterSpacing: -0.4,
    textTransform: 'capitalize',
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  themeToggleButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutIconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  microphoneSection: {
    width: 324,
    height: 324,
    alignSelf: 'center',
    marginTop: 10 + 409 * 0.17, // Move 17% down (original 10px + 17% of headerSection height)
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.8,
  },
  rippleCircle: {
    position: 'absolute',
    width: 258,
    height: 258,
    borderRadius: 129,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  frame23: {
    width: 324,
    height: 324,
    borderRadius: 168,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24.4,
    position: 'relative',
  },
  frame23Image: {
    width: 324,
    height: 324,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  ellipse7: {
    position: 'absolute',
    width: 130.87,
    height: 130.87,
    left: (324 - 130.87) / 2, // Center within frame23
    top: (324 - 130.87) / 2, // Center within frame23
    borderRadius: 24,
    overflow: 'hidden',
    zIndex: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ellipse7Image: {
    width: '100%',
    height: '100%',
  },
  microphoneIcon: {
    position: 'absolute',
    width: 44,
    height: 44,
    left: (130.87 - 44) / 2 + 6.5 - (130.87 * 0.06), // Center with offset, moved 6% to the left
    top: (130.87 - 44) / 2, // Center vertically
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  tapToSpeakContainer: {
    position: 'absolute',
    width: 143,
    height: 25,
    left: (width - 143) / 2,
    top: 409 * 0.8, // 80% from headerSection top (60% + 20% more down)
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  tapToSpeakText: {
    fontFamily: 'Gilroy-Bold',
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.4,
    color: '#0E6E98',
  },
  headerWhiteGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 409 * 0.25, // 25% of headerSection height for smoother fade
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    zIndex: 1,
  },
  contentSections: {
    paddingHorizontal: 10,
    paddingTop: 15,
    gap: 24,
  },
  section: {
    width: width - 20,
    gap: 16,
    overflow: 'visible',
  },
  sectionHeader: {
    width: 361,
    height: 35,
    paddingHorizontal: 8,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  sectionTitleContainer: {
    gap: 0,
  },
  sectionTitle: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#0F172A',
  },
  sectionSubtitle: {
    fontFamily: 'Gilroy-Medium',
    fontSize: 12,
    lineHeight: 15,
    color: 'rgba(0, 0, 0, 0.64)',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewAllText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 14,
    lineHeight: 17,
    letterSpacing: 1,
    color: 'rgba(0, 0, 0, 0.6)',
  },
  suggestionCard: {
    width: 361,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 16,
    padding: 10,
    paddingHorizontal: 8,
    gap: 10,
  },
  suggestionTitle: {
    fontFamily: 'Gilroy-Bold',
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -1,
    textTransform: 'capitalize',
    color: 'rgba(7, 3, 0, 0.64)',
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    gap: 11,
    width: 357,
    height: 39,
    backgroundColor: '#E3F7EC',
    borderRadius: 16,
  },
  timeBadgeInner: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 16,
    gap: 10,
    width: 102,
    height: 27,
    backgroundColor: '#7EE7C8',
    borderRadius: 43,
  },
  timeBadgeText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: -0.355556,
    width: 70,
    height: 15,
    color: 'rgba(0, 0, 0, 0.8)',
  },
  frame91: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 16,
    gap: 10,
    width: 341,
    height: 27,
    backgroundColor: '#7EE7C8',
    borderRadius: 43,
    flex: 1,
  },
  frame91Text: {
    width: 138,
    height: 15,
    fontFamily: 'Gilroy-SemiBold',
    fontStyle: 'normal',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: -0.355556,
    color: 'rgba(0, 0, 0, 0.8)',
  },
  trafficInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trafficText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 14,
    lineHeight: 17,
    letterSpacing: -0.36,
    color: '#000000',
  },
  divider: {
    width: 1,
    height: 12,
    backgroundColor: '#000000',
  },
  durationText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: -0.36,
    color: 'rgba(0, 0, 0, 0.8)',
  },
  routeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  routeInfoRain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  routeIconContainer: {
    width: 77,
    height: 84,
    backgroundColor: '#E9ECFF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  routeIconContainerLunch: {
    width: 77,
    height: 139,
    backgroundColor: '#E3F7EC',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    padding: 10,
  },
  routeIconContainerRain: {
    width: 77,
    height: 74,
    backgroundColor: '#E3F7EC',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  routeIconImage: {
    width: 64,
    height: 64,
  },
  routeIconImageLarge: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  routeIconImageRain: {
    width: 121,
    height: 121,
    borderRadius: 61,
  },
  routeDetails: {
    flex: 1,
    height: 139,
    justifyContent: 'center',
  },
  routeCard: {
    backgroundColor: '#E9ECFF',
    borderWidth: 1,
    borderColor: '#7A48EC',
    borderRadius: 14,
    padding: 12,
    paddingTop: 10,
    gap: 10,
    position: 'relative',
    height: 83,
    justifyContent: 'center',
  },
  routeCardLunch: {
    backgroundColor: '#E3F7EC',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    paddingHorizontal: 10,
    gap: 11,
    width: 272,
    height: 83,
    justifyContent: 'center',
  },
  saveBadge: {
    position: 'absolute',
    top: 0,
    left: 37.87,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: '#7A48EC',
    borderRadius: 5,
    zIndex: 1,
  },
  saveBadgeText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 12,
    lineHeight: 15,
    color: '#FFFFFF',
  },
  routeContent: {
    gap: 8,
    marginTop: 0,
    width: '100%',
  },
  routeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: '100%',
  },
  routeImage: {
    width: 21,
    height: 21,
    borderRadius: 11,
  },
  routeTitle: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 14,
    lineHeight: 17,
    letterSpacing: -0.36,
    color: '#000000',
    flex: 1,
  },
  routeImageLarge: {
    width: 57,
    height: 57,
    borderRadius: 29,
  },
  routeTextContainer: {
    flex: 1,
    gap: 8,
  },
  routeTitleLarge: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 14,
    lineHeight: 17,
    letterSpacing: -0.36,
    color: '#000000',
  },
  routeFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  priceText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 14,
    lineHeight: 17,
    letterSpacing: -0.36,
    color: '#000000',
  },
  deliveryText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: -0.36,
    color: 'rgba(0, 0, 0, 0.8)',
    marginLeft: -9, // Move 5% to the left (5% of ~173px routeTextContainer width)
  },
  bookTogetherButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#475CFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 3,
  },
  bookTogetherButtonRain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    backgroundColor: '#475CFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 3,
    width: 256,
  },
  bookTogetherContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  bookTogetherIcon: {
    width: 18,
    height: 18,
  },
  bookTogetherIconInline: {
    width: 18,
    height: 18,
  },
  bookTogetherText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    justifyContent: 'center',
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D9D9D9',
  },
  paginationDotActive: {
    width: 36,
    backgroundColor: '#7A48EC',
  },
  magicMomentsScrollContainer: {
    width: width - 20,
  },
  magicMomentsScrollContent: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 24,
  },
  magicMomentCard: {
    width: 168,
    height: 158,
    backgroundColor: 'rgba(71, 92, 255, 0.1)',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 8,
    gap: 16,
    marginRight: 0,
    flexDirection: 'column',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  magicMomentContent: {
    width: 152,
    height: 74,
    paddingVertical: 6,
    paddingHorizontal: 10,
    gap: 8,
    borderRadius: 10,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  magicMomentIcon: {
    width: 24,
    height: 24,
  },
  magicMomentTitle: {
    fontFamily: 'Gilroy-Bold',
    fontSize: 16,
    lineHeight: 20,
    textTransform: 'capitalize',
    color: '#5B6DF7',
    width: 107,
    height: 20,
  },
  magicMomentButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    gap: 10,
    backgroundColor: '#475CFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 3,
    width: 152,
    height: 48,
  },
  magicMomentButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: 110,
    height: 18,
  },
  magicMomentButtonIcon: {
    width: 18,
    height: 18,
  },
  magicMomentButtonText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 14,
    lineHeight: 17,
    color: '#FFFFFF',
    width: 86,
    height: 17,
  },
  quickActionsCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 16,
    padding: 10,
    gap: 8,
  },
  quickActionTitle: {
    fontFamily: 'Gilroy-Bold',
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -1,
    textTransform: 'capitalize',
    color: 'rgba(7, 3, 0, 0.64)',
  },
  usualTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    width: 118,
    height: 17,
  },
  usualText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 14,
    lineHeight: 17,
    letterSpacing: -0.355556,
    width: 118,
    height: 17,
    color: '#000000',
  },
  rainInfo: {
    gap: 4,
  },
  rainText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 14,
    lineHeight: 17,
    letterSpacing: -0.36,
    color: '#000000',
  },
  dailyVisitsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },
  group15: {
    width: 112,
    height: 150,
    position: 'relative',
    overflow: 'visible',
  },
  group4Grocery: {
    position: 'absolute',
    width: 64,
    height: 64,
    left: 0,
    top: 0,
  },
  group4Food: {
    position: 'absolute',
    width: 64,
    height: 64,
    left: 0,
    top: 0,
  },
  group4Travel: {
    position: 'absolute',
    width: 64,
    height: 64,
    left: 0,
    top: 0,
  },
  ellipse8Grocery: {
    position: 'absolute',
    width: 64,
    height: 64,
    left: 0,
    top: 0,
    backgroundColor: '#E3F7EC',
    borderWidth: 0.1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 32,
  },
  ellipse8Food: {
    position: 'absolute',
    width: 64,
    height: 64,
    left: 0,
    top: 0,
    backgroundColor: '#FFF6E7',
    borderWidth: 0.1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 32,
  },
  ellipse8Travel: {
    position: 'absolute',
    width: 64,
    height: 64,
    left: 0,
    top: 0,
    backgroundColor: '#ECE3F6',
    borderWidth: 0.1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 32,
  },
  frame42: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8.53333,
    gap: 8.53,
    position: 'absolute',
    width: 58,
    height: 58,
    left: 3,
    top: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.36)',
    borderRadius: 29,
    overflow: 'hidden',
  },
  rectangle13: {
    width: 37.33,
    height: 37.33,
  },
  frame134Grocery: {
    flexDirection: 'column',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 6,
    gap: 10,
    position: 'absolute',
    width: 102,
    height: 137,
    left: 10,
    top: 13,
    borderRadius: 16,
    overflow: 'visible',
  },
  frame134Food: {
    flexDirection: 'column',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 6,
    gap: 10,
    position: 'absolute',
    width: 102,
    height: 137,
    left: 10,
    top: 13,
    borderRadius: 16,
    overflow: 'visible',
  },
  frame134Travel: {
    flexDirection: 'column',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 6,
    gap: 10,
    position: 'absolute',
    width: 102,
    height: 137,
    left: 10,
    top: 13,
    borderRadius: 16,
    overflow: 'visible',
  },
  subtractGrocery: {
    position: 'absolute',
    width: 102,
    height: 137,
    left: 0,
    top: 0,
    backgroundColor: '#E3F7EC',
    borderRadius: 16,
    zIndex: 0,
  },
  subtractFood: {
    position: 'absolute',
    width: 102,
    height: 137,
    left: 0,
    top: 0,
    backgroundColor: '#FFF6E7',
    borderRadius: 16,
    zIndex: 0,
  },
  subtractTravel: {
    position: 'absolute',
    width: 102,
    height: 137,
    left: 0,
    top: 0,
    backgroundColor: '#ECE3F6',
    borderRadius: 16,
    zIndex: 0,
  },
  rectangle29: {
    position: 'absolute',
    width: 102,
    height: 137,
    left: 0,
    top: 0,
    backgroundColor: '#D9D9D9',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  rectangle29Grocery: {
    position: 'absolute',
    width: 102,
    height: 137,
    left: 0,
    top: 0,
    backgroundColor: '#D9D9D9',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  ellipse9: {
    position: 'absolute',
    width: 58,
    height: 58,
    left: -6,
    top: -10,
    backgroundColor: '#FFFFFF',
    borderRadius: 29,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    zIndex: 10,
    elevation: 10,
  },
  ellipse9Image: {
    width: 37.33,
    height: 37.33,
  },
  frame133: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    padding: 0,
    gap: 6,
    width: 83,
    height: 55,
    zIndex: 1,
  },
  frame131: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 0,
    gap: 57,
    width: 83,
    height: 24,
  },
  dailyVisitTitleGrocery: {
    width: 83,
    height: 25,
    fontFamily: 'Gilroy-SemiBold',
    fontStyle: 'normal',
    fontWeight: '400',
    fontSize: 20,
    lineHeight: 25,
    color: '#008080',
  },
  dailyVisitTitleFood: {
    width: 83,
    height: 25,
    fontFamily: 'Gilroy-SemiBold',
    fontStyle: 'normal',
    fontWeight: '400',
    fontSize: 20,
    lineHeight: 25,
    color: '#FFA501',
  },
  dailyVisitTitleTravel: {
    width: 83,
    height: 25,
    fontFamily: 'Gilroy-SemiBold',
    fontStyle: 'normal',
    fontWeight: '400',
    fontSize: 20,
    lineHeight: 25,
    color: '#7947EC',
  },
  dailyVisitCountTextGrocery: {
    width: 14,
    height: 21,
    fontFamily: 'Poppins',
    fontStyle: 'normal',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 21,
    color: '#008080',
  },
  dailyVisitCountTextFood: {
    width: 14,
    height: 21,
    fontFamily: 'Poppins',
    fontStyle: 'normal',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 21,
    color: '#FFA501',
  },
  dailyVisitCountTextTravel: {
    width: 14,
    height: 21,
    fontFamily: 'Poppins',
    fontStyle: 'normal',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 21,
    color: '#7A48EC',
  },
  frame149: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 24,
    paddingVertical: 0,
    gap: 21,
    width: width - 20,
    height: 157,
    marginTop: 24,
  },
  loveTextContainer: {
    width: 203,
    height: 157,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  loveText: {
    fontFamily: 'Gilroy-Bold',
    fontStyle: 'normal',
    fontWeight: '700',
    fontSize: 42.3051,
    lineHeight: 52,
    color: '#FFBDBD',
  },
  loveIconFrame: {
    width: 112,
    height: 112,
    position: 'relative',
  },
  loveIconVector: {
    position: 'absolute',
    left: 112 * 0.0521, // 5.21%
    top: 112 * 0.0938, // 9.38%
    width: 112 * (1 - 0.0521 * 2), // ~100.33px
    height: 112 * (1 - 0.0938 * 2), // ~90.99px
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmationOverlay: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1000,
    paddingHorizontal: 20,
  },
  transcriptOverlay: {
    position: 'absolute',
    bottom: 120,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 999,
  },
  transcriptText: {
    fontFamily: 'Gilroy-Medium',
    fontSize: 14,
    color: '#0E6E98',
    textAlign: 'center',
  },
  confirmationBubble: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    maxWidth: width * 0.85,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  confirmationText: {
    fontFamily: 'Gilroy-Medium',
    fontSize: 14,
    color: '#1E1E1E',
    textAlign: 'center',
  },
  confirmButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
    minWidth: 100,
  },
  confirmButtonYes: {
    backgroundColor: '#4CAF50',
  },
  confirmButtonNo: {
    backgroundColor: '#F44336',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Gilroy-Bold',
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 20,
    gap: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 5,
  },
  navItem: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    flex: 1,
    minWidth: 56,
  },
  navItemCenter: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    width: 56,
  },
  navIcon: {
    width: 28,
    height: 28,
    minWidth: 28,
    minHeight: 28,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  navLabel: {
    fontFamily: 'Gilroy-Medium',
    fontSize: 10,
    lineHeight: 12,
    textTransform: 'uppercase',
    color: '#000000',
  },
  navLabelActive: {
    fontFamily: 'Gilroy-Medium',
    fontSize: 10,
    lineHeight: 12,
    textTransform: 'uppercase',
    color: '#011EFF',
  },
  navCenterButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  textInputOverlay: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 25,
    paddingLeft: 16,
    paddingRight: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 100,
  },
  debugTextInput: {
    flex: 1,
    height: 44,
    fontSize: 14,
    fontFamily: 'Gilroy-Medium',
    color: '#1E1E1E',
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FF7858',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
});
