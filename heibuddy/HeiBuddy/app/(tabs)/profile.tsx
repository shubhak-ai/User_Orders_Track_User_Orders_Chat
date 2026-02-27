import { LinearGradient } from 'expo-linear-gradient';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Alert, Dimensions, Image, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View, PanResponder } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { signOut as cognitoSignOut } from '../../services/cognitoService';
import { getUserProfile } from '../../utils/userProfileStorage';
import { clearAuthState, getAuthState, getCurrentUserPhone } from '../../utils/authStorage';
import { useTheme } from '../../contexts/ThemeContext';
import { Colors } from '../../constants/theme';
import Svg, { Path } from 'react-native-svg';

import PulseIcon from '../../assets/images/Pulse.svg';
import UserIcon from '../../assets/images/User-Icon.svg';

const { width } = Dimensions.get('window');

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

// Custom Slider Component - drag to adjust
function SliderRow({
  label,
  value,
  onValueChange,
  theme,
}: {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  theme: 'light' | 'dark';
}) {
  const sliderWidthRef = useRef(0);
  const onValueChangeRef = useRef(onValueChange);
  onValueChangeRef.current = onValueChange;

  const handleTouch = useCallback((evt: any) => {
    const width = sliderWidthRef.current;
    if (width > 0) {
      const touchX = evt.nativeEvent.locationX;
      const newValue = Math.max(0, Math.min(100, (touchX / width) * 100));
      onValueChangeRef.current(Math.round(newValue));
    }
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: handleTouch,
      onPanResponderMove: handleTouch,
    })
  ).current;

  return (
    <View style={styles.sliderContainer}>
      <View style={styles.sliderRowHeader}>
        <Text style={[styles.sliderLabel, { color: Colors[theme].text }]}>{label}</Text>
        <Text style={[styles.sliderValueInline, { color: Colors[theme].textSecondary }]}>{value}%</Text>
      </View>
      <View
        style={styles.sliderTrack}
        onLayout={(e) => { sliderWidthRef.current = e.nativeEvent.layout.width; }}
        {...panResponder.panHandlers}
      >
        <View style={[styles.sliderFill, { width: `${value}%` }]} />
        <View style={[styles.sliderThumb, { left: `${value}%`, marginLeft: -10 }]} />
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme, isDark, toggleTheme } = useTheme();
  const [userName, setUserName] = useState<string>('User');
  const [userGender, setUserGender] = useState<string>('Male');
  const [voiceGender, setVoiceGender] = useState<'Male' | 'Female'>('Male');
  const [warmth, setWarmth] = useState(50);
  const [clarity, setClarity] = useState(50);
  const [speakingPace, setSpeakingPace] = useState(50);
  const [aiPersonalisation, setAiPersonalisation] = useState(true);
  const [locationTracking, setLocationTracking] = useState(true);
  const [usageAnalytics, setUsageAnalytics] = useState(true);

  // Load user profile data
  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const isAuth = await getAuthState();
        if (isAuth) {
          const phoneNumber = await getCurrentUserPhone();
          if (phoneNumber) {
            const profile = await getUserProfile(phoneNumber);
            if (profile?.firstName) {
              setUserName(profile.firstName);
            }
            if (profile?.gender) {
              setUserGender(profile.gender);
              setVoiceGender(profile.gender as 'Male' | 'Female');
            }
          }
        }
      } catch (error) {
        console.error('Error loading user profile:', error);
      }
    };
    loadUserProfile();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await cognitoSignOut();
              await clearAuthState();
              router.replace('/login');
            } catch (error) {
              router.replace('/login');
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: Colors[theme].background }]} edges={['top']}>
      <ScrollView 
        style={[styles.scrollView, { backgroundColor: Colors[theme].background }]}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 80 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Image
              source={require('../../assets/images/User-Icon.png')}
              style={styles.avatarImage}
              resizeMode="contain"
            />
          </View>
          <Text style={[styles.profileName, { color: Colors[theme].text }]}>{userName}</Text>
          <View style={styles.badgesContainer}>
            <View style={[styles.badge, { backgroundColor: Colors[theme].cardBackground }]}>
              <Text style={[styles.badgeText, { color: Colors[theme].textSecondary }]}>ID: 10480819</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: isDark ? Colors[theme].cardBackground : '#F0EBFF' }]}>
              <MaterialIcons name="person" size={14} color={isDark ? Colors[theme].textSecondary : "#7447DD"} />
              <Text style={[styles.badgeText, { color: isDark ? Colors[theme].textSecondary : Colors[theme].text }]}>23</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: isDark ? Colors[theme].cardBackground : '#E3F7EC' }]}>
              <Text style={[styles.badgeText, { color: isDark ? Colors[theme].textSecondary : Colors[theme].text }]}>Lv. 0</Text>
            </View>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: Colors[theme].cardBackground, borderColor: Colors[theme].border }]}>
            <Text style={[styles.statLabel, { color: Colors[theme].textSecondary }]}>Balance</Text>
            <Text style={[styles.statValue, { color: Colors[theme].text }]}>₹3408</Text>
            <Text style={[styles.statSubtext, { color: Colors[theme].textSecondary }]}>+₹120 CASHBACK</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: Colors[theme].cardBackground, borderColor: Colors[theme].border }]}>
            <Text style={[styles.statLabel, { color: Colors[theme].textSecondary }]}>Orders</Text>
            <Text style={[styles.statValue, { color: Colors[theme].text }]}>12</Text>
            <Text style={[styles.statSubtext, { color: Colors[theme].textSecondary }]}>4 ACTIVE</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: Colors[theme].cardBackground, borderColor: Colors[theme].border }]}>
            <Text style={[styles.statLabel, { color: Colors[theme].textSecondary }]}>Plans</Text>
            <Text style={[styles.statValue, { color: Colors[theme].text }]}>PRO</Text>
            <Text style={[styles.statSubtext, { color: Colors[theme].textSecondary }]}>ACTIVE</Text>
          </View>
        </View>

        {/* Wallet Button */}
        <TouchableOpacity style={styles.walletButton}>
          <LinearGradient
            colors={['#FF6B6B', '#5B6DF7']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.walletGradient}
          >
            <MaterialIcons name="account-balance-wallet" size={24} color="#FFFFFF" />
            <Text style={styles.walletText}>Wallet</Text>
            <MaterialIcons name="chevron-right" size={24} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>

        {/* Voice Personalisation Section */}
        <View style={[styles.section, { backgroundColor: Colors[theme].cardBackground, borderColor: Colors[theme].border }]}>
          <Text style={[styles.sectionTitle, { color: Colors[theme].textSecondary }]}>VOICE PERSONALISATION</Text>
          <View style={styles.sectionContent}>
            <View style={styles.genderToggle}>
              <TouchableOpacity
                style={[styles.genderButton, voiceGender === 'Male' && styles.genderButtonActive]}
                onPress={() => setVoiceGender('Male')}
              >
                <Text style={[styles.genderText, { color: isDark ? '#000000' : (voiceGender === 'Male' ? Colors[theme].text : Colors[theme].textSecondary) }]}>Male</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.genderButton, voiceGender === 'Female' && styles.genderButtonActive]}
                onPress={() => setVoiceGender('Female')}
              >
                <Text style={[styles.genderText, { color: isDark ? '#000000' : (voiceGender === 'Female' ? Colors[theme].text : Colors[theme].textSecondary) }]}>Female</Text>
              </TouchableOpacity>
            </View>

            {/* Voice Review Cards */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.voiceCardsContainer}>
              <View style={styles.voiceCard}>
                <View style={styles.voiceAvatar}>
                  <MaterialIcons name="mic" size={24} color="#7447DD" />
                </View>
                <Text style={[styles.voiceCardName, { color: Colors[theme].text }]}>Voice 1</Text>
              </View>
              <View style={styles.voiceCard}>
                <View style={styles.voiceAvatar}>
                  <MaterialIcons name="mic" size={24} color="#7447DD" />
                </View>
                <Text style={[styles.voiceCardName, { color: Colors[theme].text }]}>Voice 2</Text>
              </View>
              <View style={styles.voiceCard}>
                <View style={styles.voiceAvatar}>
                  <MaterialIcons name="mic" size={24} color="#7447DD" />
                </View>
                <Text style={[styles.voiceCardName, { color: Colors[theme].text }]}>Voice 3</Text>
              </View>
            </ScrollView>
          </View>
        </View>

        {/* Voice Training Section */}
        <View style={[styles.section, { backgroundColor: Colors[theme].cardBackground, borderColor: Colors[theme].border }]}>
          <Text style={[styles.sectionTitle, { color: Colors[theme].textSecondary }]}>VOICE TRAINING</Text>
          <View style={styles.sectionContent}>
            <TouchableOpacity style={styles.trainingButton}>
              <MaterialIcons name="record-voice-over" size={24} color="#7447DD" />
              <Text style={[styles.trainingButtonText, { color: isDark ? '#000000' : Colors[theme].text }]}>Start Voice Training</Text>
              <MaterialIcons name="chevron-right" size={24} color={Colors[theme].textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Advanced Settings Section */}
        <View style={[styles.section, { backgroundColor: Colors[theme].cardBackground, borderColor: Colors[theme].border }]}>
          <Text style={[styles.sectionTitle, { color: Colors[theme].textSecondary }]}>ADVANCED SETTINGS</Text>
          <View style={styles.sectionContent}>
            <SliderRow label="Warmth" value={warmth} onValueChange={setWarmth} theme={theme} />
            <SliderRow label="Clarity" value={clarity} onValueChange={setClarity} theme={theme} />
            <SliderRow label="Speaking Pace" value={speakingPace} onValueChange={setSpeakingPace} theme={theme} />
          </View>
        </View>

        {/* AI Personalisation Center */}
        <View style={[styles.section, { backgroundColor: Colors[theme].cardBackground, borderColor: Colors[theme].border }]}>
          <Text style={[styles.sectionTitle, { color: Colors[theme].textSecondary }]}>AI PERSONALISATION CENTER</Text>
          <View style={styles.sectionContent}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <MaterialIcons name="smart-toy" size={24} color="#7447DD" />
                <Text style={[styles.settingText, { color: Colors[theme].text }]}>AI Personalisation</Text>
              </View>
              <Switch
                value={aiPersonalisation}
                onValueChange={setAiPersonalisation}
                trackColor={{ false: '#E0E0E0', true: '#7447DD' }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <MaterialIcons name="location-on" size={24} color="#7447DD" />
                <Text style={[styles.settingText, { color: Colors[theme].text }]}>Location Tracking</Text>
              </View>
              <Switch
                value={locationTracking}
                onValueChange={setLocationTracking}
                trackColor={{ false: '#E0E0E0', true: '#7447DD' }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <MaterialIcons name="analytics" size={24} color="#7447DD" />
                <Text style={[styles.settingText, { color: Colors[theme].text }]}>Usage Analytics</Text>
              </View>
              <Switch
                value={usageAnalytics}
                onValueChange={setUsageAnalytics}
                trackColor={{ false: '#E0E0E0', true: '#7447DD' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* Privacy & Security */}
        <View style={[styles.section, { backgroundColor: Colors[theme].cardBackground, borderColor: Colors[theme].border }]}>
          <Text style={[styles.sectionTitle, { color: Colors[theme].textSecondary }]}>PRIVACY & SECURITY</Text>
          <View style={styles.sectionContent}>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <MaterialIcons name="lock" size={24} color="#7447DD" />
                <Text style={[styles.menuItemText, { color: Colors[theme].text }]}>Change Password</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={Colors[theme].textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <MaterialIcons name="fingerprint" size={24} color="#7447DD" />
                <Text style={[styles.menuItemText, { color: Colors[theme].text }]}>Biometric Authentication</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={Colors[theme].textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <MaterialIcons name="security" size={24} color="#7447DD" />
                <Text style={[styles.menuItemText, { color: Colors[theme].text }]}>Two-Factor Authentication</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={Colors[theme].textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Family & Profiles */}
        <View style={[styles.section, { backgroundColor: Colors[theme].cardBackground, borderColor: Colors[theme].border }]}>
          <Text style={[styles.sectionTitle, { color: Colors[theme].textSecondary }]}>FAMILY & PROFILES</Text>
          <View style={styles.sectionContent}>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <MaterialIcons name="military-tech" size={24} color="#7447DD" />
                <Text style={[styles.menuItemText, { color: Colors[theme].text }]}>Child / Senior Mode</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={Colors[theme].textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <MaterialIcons name="military-tech" size={24} color="#7447DD" />
                <Text style={[styles.menuItemText, { color: Colors[theme].text }]}>Add / Switch Profiles</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={Colors[theme].textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <MaterialIcons name="account-balance-wallet" size={24} color="#7447DD" />
                <Text style={[styles.menuItemText, { color: Colors[theme].text }]}>Linked Wallets</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={Colors[theme].textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Support & Trust */}
        <View style={[styles.section, { backgroundColor: Colors[theme].cardBackground, borderColor: Colors[theme].border }]}>
          <Text style={[styles.sectionTitle, { color: Colors[theme].textSecondary }]}>SUPPORT & TRUST</Text>
          <View style={[styles.divider, { backgroundColor: Colors[theme].border }]} />
          <View style={styles.sectionContent}>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <MaterialIcons name="help-outline" size={20} color="#7447DD" />
                <Text style={[styles.menuItemText, { color: Colors[theme].text }]}>Help Center</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={Colors[theme].textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <MaterialIcons name="home" size={24} color="#7447DD" />
                <Text style={[styles.menuItemText, { color: Colors[theme].text }]}>Send Feedback</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={Colors[theme].textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <MaterialIcons name="star-outline" size={24} color="#7447DD" />
                <Text style={[styles.menuItemText, { color: Colors[theme].text }]}>Reward records</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={Colors[theme].textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <MaterialIcons name="feedback" size={24} color="#7447DD" />
                <Text style={[styles.menuItemText, { color: Colors[theme].text }]}>Contact Support</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={Colors[theme].textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <MaterialIcons name="settings" size={24} color="#7447DD" />
                <Text style={[styles.menuItemText, { color: Colors[theme].text }]}>Privacy Policy</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={Colors[theme].textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <MaterialIcons name="settings" size={24} color="#7447DD" />
                <Text style={[styles.menuItemText, { color: Colors[theme].text }]}>Terms of Service</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={Colors[theme].textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <MaterialIcons name="settings" size={24} color="#7447DD" />
                <Text style={[styles.menuItemText, { color: Colors[theme].text }]}>Refund Policy</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={Colors[theme].textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem} onPress={toggleTheme}>
              <View style={styles.menuItemLeft}>
                <MaterialIcons
                  name={isDark ? 'light-mode' : 'dark-mode'}
                  size={24}
                  color="#7447DD"
                />
                <Text style={[styles.menuItemText, { color: Colors[theme].text }]}>Dark Theme</Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: '#E0E0E0', true: '#7447DD' }}
                thumbColor="#FFFFFF"
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
              <View style={styles.menuItemLeft}>
                <MaterialIcons name="logout" size={24} color="#E53935" />
                <Text style={[styles.menuItemText, { color: '#E53935' }]}>Logout</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={Colors[theme].textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Bottom Navigation - fixed at bottom with safe area */}
      <View style={[styles.bottomNav, { backgroundColor: Colors[theme].cardBackground, borderTopColor: Colors[theme].border, paddingBottom: Math.max(8, insets.bottom) }]}>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/')}>
          <View style={styles.navIcon}>
            <PulseIcon width={28} height={28} color={Colors[theme].textSecondary} />
          </View>
          <Text style={[styles.navLabel, { color: Colors[theme].textSecondary }]}>PULSE</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/orders')}>
          <View style={styles.navIcon}>
            <OrdersIcon color={Colors[theme].textSecondary} size={28} />
          </View>
          <Text style={[styles.navLabel, { color: Colors[theme].textSecondary }]}>ORDERS</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItemCenter}>
          <LinearGradient
            colors={['#FF6B6B', '#5B6DF7']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.navCenterButton}
          >
            <MaterialIcons name="mic" size={24} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/explore')}>
          <View style={styles.navIcon}>
            <MaterialIcons name="explore" size={28} color={Colors[theme].textSecondary} />
          </View>
          <Text style={[styles.navLabel, { color: Colors[theme].textSecondary }]}>EXPLORE</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/profile')}>
          <View style={styles.navIcon}>
            <UserIcon width={28} height={28} color={isDark ? "#5B6DF7" : "#011EFF"} />
          </View>
          <Text style={[styles.navLabel, { color: isDark ? "#5B6DF7" : "#011EFF" }]}>PROFILE</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F6F8FA',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  profileHeader: {
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 20,
  },
  avatarContainer: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  profileName: {
    fontSize: 24,
    fontFamily: 'Gilroy-SemiBold',
    fontWeight: '600',
    marginBottom: 12,
  },
  badgesContainer: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    gap: 4,
  },
  ageBadge: {
    backgroundColor: '#F0EBFF',
  },
  levelBadge: {
    backgroundColor: '#E3F7EC',
  },
  badgeText: {
    fontSize: 12,
    fontFamily: 'Gilroy-SemiBold',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Gilroy-Medium',
    color: 'rgba(0, 0, 0, 0.48)',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: 20,
    fontFamily: 'Gilroy-SemiBold',
    color: '#000000',
    marginBottom: 4,
  },
  statSubtext: {
    fontSize: 10,
    fontFamily: 'Gilroy-Medium',
  },
  walletButton: {
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 16,
    overflow: 'hidden',
  },
  walletGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    gap: 12,
  },
  walletText: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Gilroy-SemiBold',
    color: '#FFFFFF',
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Gilroy-SemiBold',
    color: 'rgba(0, 0, 0, 0.48)',
    padding: 16,
    paddingBottom: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    marginHorizontal: 16,
  },
  sectionContent: {
    padding: 16,
    paddingTop: 0,
  },
  genderToggle: {
    flexDirection: 'row',
    backgroundColor: '#F6F8FA',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  genderButtonActive: {
    backgroundColor: '#FFFFFF',
  },
  genderText: {
    fontSize: 14,
    fontFamily: 'Gilroy-SemiBold',
  },
  genderTextActive: {
    // Color handled inline
  },
  voiceCardsContainer: {
    marginTop: 8,
  },
  voiceCard: {
    width: 100,
    marginRight: 12,
    alignItems: 'center',
  },
  voiceAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F0EBFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  voiceCardName: {
    fontSize: 12,
    fontFamily: 'Gilroy-Medium',
  },
  trainingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#F6F8FA',
    borderRadius: 12,
    gap: 12,
  },
  trainingButtonText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Gilroy-SemiBold',
  },
  sliderContainer: {
    marginBottom: 20,
  },
  sliderRowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sliderValueInline: {
    fontSize: 14,
    fontFamily: 'Gilroy-SemiBold',
    minWidth: 36,
    textAlign: 'center',
  },
  sliderLabel: {
    fontSize: 14,
    fontFamily: 'Gilroy-SemiBold',
  },
  sliderTrack: {
    width: '100%',
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    position: 'relative',
    marginVertical: 8,
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#7447DD',
    borderRadius: 2,
  },
  sliderThumb: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#7447DD',
    top: -8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  sliderValue: {
    fontSize: 12,
    fontFamily: 'Gilroy-Medium',
    textAlign: 'right',
    marginTop: 4,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingText: {
    fontSize: 14,
    fontFamily: 'Gilroy-SemiBold',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  menuItemText: {
    fontSize: 14,
    fontFamily: 'Gilroy-SemiBold',
    textTransform: 'capitalize',
  },
  bottomSpacing: {
    height: 0,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
  navLabel: {
    fontFamily: 'Gilroy-Medium',
    fontSize: 10,
    lineHeight: 12,
    textTransform: 'uppercase',
  },
  navLabelActive: {
    // Color handled inline
  },
});
