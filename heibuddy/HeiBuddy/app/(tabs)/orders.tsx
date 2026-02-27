import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Dimensions, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import PulseIcon from '../../assets/images/Pulse.svg';
import UserIcon from '../../assets/images/User-Icon.svg';
import { useTheme } from '../../contexts/ThemeContext';
import { Colors } from '../../constants/theme';
import Svg, { Path } from 'react-native-svg';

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

export default function OrdersScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  // Sample order data
  const orders = [
    {
      id: 1,
      tags: ['Food delivery', 'swiggy order', 'Biriyani house', 'Arriving at 2:14 pm'],
      avatar: require('../../assets/images/3d_avatar_22.png'),
      message: 'Rahul is on his way to the restaurants pickup your order',
      time: '2:14 pm',
      date: 'Fri 16 jan',
      status: 'Cooking',
      statusBg: '#E3F7EC',
      progress: 92,
      progressBg: '#E3F7EC',
    },
    {
      id: 2,
      tags: ['Mobility', 'To airport', 'Arriving at 6:32 pm', 'Pickup at 5:16 pm'],
      avatar: require('../../assets/images/3d_avatar_23.png'),
      message: 'Bhim is on his way to pickup you',
      time: '2:14 pm',
      date: 'Fri 16 jan',
      status: 'In-Progress',
      statusBg: '#FFF6E7',
      progress: 27,
      progressBg: '#FFF6E7',
    },
    {
      id: 3,
      tags: ['Finance', 'Electricity bill payment', 'Paid'],
      avatar: require('../../assets/images/3d_avatar_23.png'),
      message: 'Besom ₹3450 paid successfully',
      time: '2:14 pm',
      date: 'Fri 16 jan',
      status: 'Paid',
      statusBg: '#7EE7C8',
      progress: 100,
      progressBg: '#7EE7C8',
    },
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme === 'dark' ? '#000000' : '#FFFFFF' }]} edges={[]}>
      {/* Header Section - White (light) / Black (dark) */}
      <View style={[styles.headerSection, { backgroundColor: theme === 'dark' ? '#000000' : '#FFFFFF', paddingTop: 10 + insets.top }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <MaterialIcons name="chevron-left" size={24} color={theme === 'dark' ? '#FFFFFF' : Colors[theme].text} />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={[styles.headerTitle, { color: theme === 'dark' ? '#FFFFFF' : Colors[theme].text }]}>My orders</Text>
            <View style={styles.headerSubtitle}>
              <Text style={[styles.countText, { color: theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : Colors[theme].textSecondary }]}>2 active</Text>
              <View style={[styles.dot, { backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : Colors[theme].textSecondary }]} />
              <Text style={[styles.countText, { color: theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : Colors[theme].textSecondary }]}>4 total</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
        {/* Orders List */}
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {orders.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              {/* Tags */}
              <View style={styles.tagsContainer}>
                {order.tags.map((tag, index) => {
                  // For order 3 (Besom), only "Paid" tag should be green, others should be yellow
                  const tagBgColor = order.id === 3 && tag === 'Paid' 
                    ? '#7EE7C8' 
                    : order.id === 3 
                    ? '#FFF6E7' 
                    : order.statusBg;
                  
                  return (
                    <View 
                      key={index} 
                      style={[
                        styles.tag,
                        { backgroundColor: tagBgColor }
                      ]}
                    >
                      <Text style={styles.tagText}>{tag}</Text>
                    </View>
                  );
                })}
              </View>

              {/* Avatar Block */}
              <View style={styles.avatarBlock}>
                <View style={styles.avatarContainer}>
                  <Image
                    source={order.avatar}
                    style={styles.avatar}
                    resizeMode="cover"
                  />
                </View>
                <View style={styles.infoContainer}>
                  <Text style={styles.messageText}>{order.message}</Text>
                  <View style={styles.timeContainer}>
                    <Text style={styles.timeText}>{order.time}</Text>
                    <View style={styles.dot} />
                    <Text style={styles.timeText}>{order.date}</Text>
                  </View>
                </View>
              </View>

              {/* Status Badge with Progress */}
              <View style={[styles.statusContainer, { backgroundColor: order.statusBg }]}>
                <Text style={styles.statusText}>{order.status}</Text>
                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill,
                        { 
                          width: `${order.progress}%`,
                          backgroundColor: '#475CFF'
                        }
                      ]} 
                    />
                  </View>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Bottom Navigation */}
      <View style={[styles.bottomNav, { backgroundColor: Colors[theme].cardBackground, borderTopColor: Colors[theme].border, paddingBottom: Math.max(8, insets.bottom) }]}>
        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => router.push('/(tabs)')}
        >
          <View style={styles.navIcon}>
            <PulseIcon width={28} height={28} color={theme === 'dark' ? '#A0A0A0' : '#A0A0A0'} />
          </View>
          <Text style={[styles.navLabel, { color: Colors[theme].textSecondary }]}>PULSE</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem}>
          <View style={styles.navIcon}>
            <OrdersIcon color={theme === 'dark' ? '#5B6DF7' : '#011EFF'} size={28} />
          </View>
          <Text style={[styles.navLabel, { color: theme === 'dark' ? '#5B6DF7' : '#011EFF' }]}>ORDERS</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navItemCenter}
          onPress={() => router.push('/(tabs)')}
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
        >
          <View style={styles.navIcon}>
            <MaterialIcons name="explore" size={28} color={theme === 'dark' ? '#A0A0A0' : '#A0A0A0'} />
          </View>
          <Text style={[styles.navLabel, { color: Colors[theme].textSecondary }]}>Explore</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/profile')}>
          <View style={styles.navIcon}>
            <UserIcon width={28} height={28} color={theme === 'dark' ? '#A0A0A0' : '#A0A0A0'} />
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
    backgroundColor: '#F6F8FA',
  },
  container: {
    flex: 1,
    width: width,
    backgroundColor: '#F6F8FA',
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
    paddingBottom: 12,
    position: 'relative',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -6,
  },
  headerTextContainer: {
    flex: 1,
    gap: 4,
  },
  headerTitle: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  countText: {
    fontFamily: 'Gilroy-Medium',
    fontSize: 14,
    lineHeight: 20,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0, 0, 0, 0.64)',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 120,
    gap: 16,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 16,
    padding: 10,
    gap: 16,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tag: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  tagText: {
    fontFamily: 'Gilroy-Bold',
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: -0.355556,
    color: 'rgba(0, 0, 0, 0.8)',
  },
  avatarBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  infoContainer: {
    flex: 1,
    gap: 4,
  },
  messageText: {
    fontFamily: 'Gilroy-Bold',
    fontSize: 16,
    lineHeight: 22,
    color: '#000000',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 14,
    lineHeight: 17,
    color: 'rgba(0, 0, 0, 0.48)',
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 12,
  },
  statusText: {
    fontFamily: 'Gilroy-Bold',
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: -0.355556,
    color: 'rgba(0, 0, 0, 0.8)',
  },
  progressContainer: {
    flex: 1,
  },
  progressBar: {
    height: 9,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 40,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 38,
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
    borderTopWidth: 1,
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
  },
  navLabelActive: {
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
});
