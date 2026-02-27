import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Dimensions, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { useVoiceAssistant } from '../../hooks/useVoiceAssistant';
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

export default function ExploreScreen() {
  const router = useRouter();
  const pathname = usePathname();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('Eat');
  const {
    isListening,
    startListening,
  } = useVoiceAssistant({
    onConfirmed: (transcript) => {
      setSearchQuery(transcript);
    },
  });

  const handleMicrophonePress = async () => {
    if (!isListening && startListening) {
      await startListening();
    }
  };

  // Sample data for "Happening near you" cards (icons: MaterialCommunityIcons - replace with Flaticon PNGs in assets if preferred)
  const nearbyPlaces = [
    {
      id: 1,
      status: 'Open',
      time: '5 min',
      transport: 'Walking',
      name: 'Pharmacy',
      price: '₹249',
      iconName: 'medical-bag' as const,
    },
    {
      id: 2,
      status: 'Open',
      time: '8 min',
      transport: 'Walking',
      name: 'Grocery',
      price: '₹549',
      iconName: 'cart' as const,
    },
    {
      id: 3,
      status: 'Open',
      time: '3 min',
      transport: 'Walking',
      name: 'Cafe',
      price: '₹195',
      iconName: 'coffee' as const,
    },
  ];

  // Sample data for bundles (icons: movie, car, popcorn for Movie + Cab + Snacks)
  const bundles = [
    {
      id: 1,
      title: 'Movie + Cab + Snacks',
      status: 'Arriving',
      time: '12 min ago',
      total: '₹680 Total',
      save: 'Save ₹85',
      image: require('../../assets/images/Rectangle 19430.png'),
      icons: ['movie', 'car', 'popcorn'] as const,
    },
    {
      id: 2,
      title: 'Movie + Cab + Snacks',
      status: 'Arriving',
      time: '12 min ago',
      total: '₹680 Total',
      save: 'Save ₹85',
      image: require('../../assets/images/Rectangle 19430.png'),
      icons: ['movie', 'car', 'popcorn'] as const,
    },
  ];

  // Trending Now - popular/hot items right now
  const trendingNowCards = [
    {
      id: 1,
      title: 'Lunch Usual',
      time: '1 pm',
      description: 'Tuesday Usual Meghna Biryani',
      action: 'Schedule Order',
      iconName: 'food-fork-drink' as const,
    },
    {
      id: 2,
      title: 'Rain Expected',
      time: '6 pm',
      description: 'Book Covered Transport Home',
      action: 'Set Reminder',
      iconName: 'weather-rainy' as const,
    },
    {
      id: 3,
      title: 'Weekend Grocery',
      time: '10 am',
      description: 'Saturday Morning Grocery Run',
      action: 'Order Now',
      iconName: 'cart' as const,
    },
    {
      id: 4,
      title: 'Movie Night',
      time: '7 pm',
      description: 'Tickets + Snacks Combo',
      action: 'Book Now',
      iconName: 'movie' as const,
    },
  ];

  // Your Go To Services - user's frequent/regular services
  const goToServicesCards = [
    {
      id: 1,
      title: 'Medicine Refill',
      time: '9 am',
      description: 'Monthly Prescription Pickup',
      action: 'Order Now',
      iconName: 'medical-bag' as const,
    },
    {
      id: 2,
      title: 'Office Cab',
      time: '8 am',
      description: 'Daily Commute to Work',
      action: 'Book Cab',
      iconName: 'car' as const,
    },
    {
      id: 3,
      title: 'Grocery Weekly',
      time: 'Sun',
      description: 'Weekly Essentials Delivery',
      action: 'Schedule',
      iconName: 'cart' as const,
    },
    {
      id: 4,
      title: 'Food Favourite',
      time: '7 pm',
      description: 'Usual Dinner from Biryani House',
      action: 'Order Again',
      iconName: 'food-fork-drink' as const,
    },
  ];

  // Filter options
  const filters = ['Eat', 'Go', 'Fix', 'Relax', 'Care', 'Spa', 'Stay'];

  // Icon config for each filter (use MaterialCommunityIcons; replace with Flaticon PNGs in assets if preferred)
  const filterIcons: Record<string, { name: keyof typeof MaterialCommunityIcons.glyphMap; color: string }> = {
    Eat: { name: 'food-fork-drink', color: '#FFA501' },
    Go: { name: 'car', color: '#3498DB' },
    Fix: { name: 'wrench', color: '#E67E22' },
    Relax: { name: 'meditation', color: '#27AE60' },
    Care: { name: 'heart-pulse', color: '#E74C3C' },
    Spa: { name: 'spa', color: '#9B59B6' },
    Stay: { name: 'bed', color: '#3498DB' },
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: Colors[theme].background }]} edges={[]}>
      <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
        {/* Search Bar - fixed at top near camera */}
        <View style={[styles.searchContainer, { paddingTop: 8 + insets.top, paddingHorizontal: 24, backgroundColor: Colors[theme].background }]}>
          <View style={styles.searchInputContainer}>
              <MaterialIcons name="search" size={18} color="#0F1729" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search or say what you need…"
                placeholderTextColor="#000000"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              <TouchableOpacity 
                style={[
                  styles.micButton,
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

        <ScrollView 
          style={[styles.scrollView, { backgroundColor: Colors[theme].background }]}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Happening near you Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>HAPPENING NEAR YOU</Text>
            </View>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScroll}
            >
              {nearbyPlaces.map((place) => (
                <View key={place.id} style={styles.nearbyCard}>
                  <View style={styles.cardContent}>
                    <View style={styles.cardHeader}>
                      <View style={styles.statusBadge}>
                        <Text style={styles.statusText}>{place.status}</Text>
                      </View>
                      <View style={styles.timeBadge}>
                        <Text style={styles.timeText}>{place.time}</Text>
                        <View style={styles.dot} />
                        <Text style={styles.timeText}>{place.transport}</Text>
                      </View>
                    </View>
                    <View style={styles.cardInfo}>
                      <View style={styles.placeIconWrapper}>
                        <MaterialCommunityIcons
                          name={place.iconName}
                          size={24}
                          color={theme === 'dark' ? Colors[theme].text : '#0F1729'}
                        />
                      </View>
                      <Text style={styles.placeName}>{place.name}</Text>
                      <Text style={styles.placePrice}>{place.price}</Text>
                    </View>
                  </View>
                  <TouchableOpacity style={styles.visitButton}>
                    <Text style={styles.visitButtonText}>Visit Nearby</Text>
                    <MaterialIcons name="chevron-right" size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>

          {/* Bundles Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>BUNDLES</Text>
            </View>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScroll}
            >
              {bundles.map((bundle) => (
                <View key={bundle.id} style={styles.bundleCard}>
                  <View style={styles.bundleImageContainer}>
                    <Image
                      source={bundle.image}
                      style={styles.bundleImage}
                      resizeMode="cover"
                    />
                    <View style={styles.bundleIconsOverlay}>
                      {bundle.icons?.map((icon, idx) => (
                        <View key={idx} style={styles.bundleIconBadge}>
                          <MaterialCommunityIcons name={icon} size={14} color="#FFFFFF" />
                        </View>
                      ))}
                    </View>
                  </View>
                  <View style={styles.bundleContent}>
                    <View style={styles.bundleHeader}>
                      <Text style={styles.bundleTitle}>{bundle.title}</Text>
                      <View style={styles.bundleTime}>
                        <Text style={styles.bundleStatus}>{bundle.status}</Text>
                        <View style={styles.dot} />
                        <Text style={styles.bundleTimeText}>{bundle.time}</Text>
                      </View>
                    </View>
                    <View style={styles.bundleFooter}>
                      <View style={styles.bundlePriceContainer}>
                        <Text style={styles.bundleTotal}>{bundle.total}</Text>
                        <Text style={styles.bundleSave}>{bundle.save}</Text>
                      </View>
                      <TouchableOpacity style={styles.bundleButton}>
                        <Text style={styles.bundleButtonText}>Get Bundle</Text>
                        <MaterialIcons name="chevron-right" size={16} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>

          {/* Explore by need Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>EXPLORE BY NEED</Text>
            </View>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtersContainer}
            >
              {filters.map((filter) => {
                const iconConfig = filterIcons[filter];
                return (
                  <TouchableOpacity
                    key={filter}
                    style={[
                      styles.filterButton,
                      selectedFilter === filter && styles.filterButtonActive
                    ]}
                    onPress={() => setSelectedFilter(filter)}
                  >
                    {filter === 'Eat' && (
                      <Image
                        source={require('../../assets/images/Rectangle 14-3.png')}
                        style={styles.filterImage}
                        resizeMode="contain"
                      />
                    )}
                    {filter === 'Go' && (
                      <Image
                        source={require('../../assets/images/Rectangle 14.png')}
                        style={styles.filterImage}
                        resizeMode="contain"
                      />
                    )}
                    {['Fix', 'Relax', 'Care', 'Spa', 'Stay'].includes(filter) && iconConfig && (
                      <View style={styles.filterIconWrapper}>
                        <MaterialCommunityIcons
                          name={iconConfig.name}
                          size={20}
                          color={iconConfig.color}
                        />
                      </View>
                    )}
                    <Text style={[
                      styles.filterText,
                      selectedFilter === filter && styles.filterTextActive
                    ]}>
                      {filter}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Trending now Section */}
          <View style={styles.section}>
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: '#000000' }]}>TRENDING NOW</Text>
              </View>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalScroll}
              >
                {trendingNowCards.map((card) => (
                  <View key={card.id} style={styles.trendingCard}>
                    <View style={styles.trendingContent}>
                      <View style={styles.trendingHeader}>
                        <View style={styles.trendingIconWrapper}>
                          <MaterialCommunityIcons name={card.iconName} size={18} color="#475CFF" />
                        </View>
                        <Text style={styles.trendingTitle} numberOfLines={1} ellipsizeMode="tail">{card.title}</Text>
                        <View style={styles.dot} />
                        <Text style={styles.trendingTime}>{card.time}</Text>
                      </View>
                      <Text style={styles.trendingDescription} numberOfLines={2} ellipsizeMode="tail">{card.description}</Text>
                    </View>
                    <TouchableOpacity style={styles.trendingButton}>
                      <Text style={styles.trendingButtonText} numberOfLines={1}>{card.action}</Text>
                      <MaterialIcons name="chevron-right" size={16} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            </View>
          </View>

          {/* Your go to services Section */}
          <View style={styles.section}>
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: '#000000' }]}>YOUR GO TO SERVICES</Text>
              </View>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalScroll}
              >
                {goToServicesCards.map((card) => (
                  <View key={card.id} style={styles.trendingCard}>
                    <View style={styles.trendingContent}>
                      <View style={styles.trendingHeader}>
                        <View style={styles.trendingIconWrapper}>
                          <MaterialCommunityIcons name={card.iconName} size={18} color="#475CFF" />
                        </View>
                        <Text style={styles.trendingTitle} numberOfLines={1} ellipsizeMode="tail">{card.title}</Text>
                        <View style={styles.dot} />
                        <Text style={styles.trendingTime}>{card.time}</Text>
                      </View>
                      <Text style={styles.trendingDescription} numberOfLines={2} ellipsizeMode="tail">{card.description}</Text>
                    </View>
                    <TouchableOpacity style={styles.trendingButton}>
                      <Text style={styles.trendingButtonText} numberOfLines={1}>{card.action}</Text>
                      <MaterialIcons name="chevron-right" size={16} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            </View>
          </View>
        </ScrollView>
      </View>

      {/* Bottom Navigation */}
      <View style={[styles.bottomNav, { backgroundColor: Colors[theme].cardBackground, borderTopColor: Colors[theme].border, paddingBottom: Math.max(8, insets.bottom) }]}>
        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => router.push('/(tabs)')}
        >
          <View style={styles.navIcon}>
            <PulseIcon 
              width={28}
              height={28}
              color={pathname === '/(tabs)' || pathname === '/' ? (theme === 'dark' ? "#5B6DF7" : "#011EFF") : Colors[theme].textSecondary}
            />
          </View>
          <Text style={[styles.navLabel, { color: Colors[theme].textSecondary }]}>PULSE</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => router.push('/(tabs)/orders')}
        >
          <View style={styles.navIcon}>
            <OrdersIcon color={theme === 'dark' ? '#A0A0A0' : '#A0A0A0'} size={28} />
          </View>
          <Text style={[styles.navLabel, { color: Colors[theme].textSecondary }]}>ORDERS</Text>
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

        <TouchableOpacity style={styles.navItem}>
          <View style={styles.navIcon}>
            <MaterialIcons name="explore" size={28} color={theme === 'dark' ? '#5B6DF7' : '#011EFF'} />
          </View>
          <Text style={[styles.navLabel, { color: theme === 'dark' ? '#5B6DF7' : '#011EFF' }]}>Explore</Text>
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
    borderRadius: 48,
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
    overflow: 'hidden',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 120,
    gap: 16,
  },
  searchContainer: {
    width: '100%',
    paddingBottom: 12,
    zIndex: 10,
  },
  searchInputContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingLeft: 16,
    paddingRight: 10,
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 64,
    height: 48,
    borderWidth: 2,
    borderColor: 'rgba(0, 0, 0, 0.12)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Gilroy-Medium',
    fontSize: 14,
    lineHeight: 17,
    letterSpacing: -0.4,
    color: '#000000',
  },
  micButton: {
    width: 52,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 2,
  },
  section: {
    marginBottom: 16,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 0.1,
    borderColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 24,
    padding: 12,
    gap: 16,
  },
  sectionHeader: {
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 1,
    textTransform: 'uppercase',
    textAlign: 'left',
    color: '#0F172A',
  },
  horizontalScroll: {
    gap: 8,
    paddingRight: 24,
  },
  nearbyCard: {
    width: 185,
    height: 230,
    backgroundColor: '#E9FBF5',
    borderRadius: 16,
    padding: 10,
    gap: 16,
    justifyContent: 'flex-end',
  },
  cardContent: {
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    flexWrap: 'wrap',
  },
  statusBadge: {
    paddingVertical: 8,
    paddingHorizontal: 7,
    backgroundColor: '#7EE7C8',
    borderRadius: 8,
  },
  statusText: {
    fontFamily: 'Gilroy-Bold',
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: -0.355556,
    color: 'rgba(0, 0, 0, 0.8)',
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    backgroundColor: '#7EE7C8',
    borderRadius: 8,
    gap: 4,
  },
  timeText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 12,
    lineHeight: 15,
    color: '#000000',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#000000',
  },
  cardInfo: {
    gap: 8,
    paddingTop: 4,
  },
  placeIconWrapper: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeName: {
    fontFamily: 'Gilroy-Bold',
    fontSize: 24,
    lineHeight: 30,
    textTransform: 'capitalize',
    color: '#000000',
  },
  placePrice: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 20,
    lineHeight: 25,
    color: '#000000',
  },
  visitButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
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
  visitButtonText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 14,
    lineHeight: 17,
    color: '#FFFFFF',
  },
  bundleCard: {
    width: 331,
    height: 133,
    backgroundColor: '#F3EFFF',
    borderRadius: 16,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  bundleImageContainer: {
    width: 100,
    height: 133,
    position: 'relative',
  },
  bundleImage: {
    width: 100,
    height: 133,
    backgroundColor: '#D9D9D9',
  },
  bundleIconsOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
  },
  bundleIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(71, 92, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bundleContent: {
    flex: 1,
    padding: 12,
    paddingLeft: 4,
    gap: 20,
    justifyContent: 'center',
  },
  bundleHeader: {
    gap: 8,
  },
  bundleTitle: {
    fontFamily: 'Gilroy-Bold',
    fontSize: 20,
    lineHeight: 25,
    textTransform: 'capitalize',
    color: 'rgba(0, 0, 0, 0.84)',
  },
  bundleTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bundleStatus: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 12,
    lineHeight: 15,
    color: '#000000',
  },
  bundleTimeText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 12,
    lineHeight: 15,
    color: '#000000',
  },
  bundleFooter: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  bundlePriceContainer: {
    gap: 1,
  },
  bundleTotal: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 16,
    lineHeight: 20,
    color: '#000000',
  },
  bundleSave: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 15,
    lineHeight: 18,
    color: '#22C55E',
  },
  bundleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginLeft: 12,
    backgroundColor: '#475CFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 3,
    gap: 6,
  },
  bundleButtonText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 14,
    lineHeight: 17,
    color: '#FFFFFF',
  },
  filtersContainer: {
    gap: 8,
    paddingRight: 24,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.24)',
    borderRadius: 10,
    justifyContent: 'center',
    gap: 6,
  },
  filterImage: {
    width: 20,
    height: 20,
  },
  filterIconWrapper: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#011EFF',
    borderColor: '#011EFF',
  },
  filterText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: -0.355556,
    color: 'rgba(0, 0, 0, 0.8)',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  trendingCard: {
    width: 168,
    height: 154,
    backgroundColor: 'rgba(71, 92, 255, 0.1)',
    borderRadius: 16,
    padding: 10,
    gap: 12,
    justifyContent: 'flex-end',
    alignItems: 'stretch',
  },
  trendingContent: {
    gap: 8,
    flex: 1,
    alignSelf: 'stretch',
  },
  trendingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendingIconWrapper: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trendingTitle: {
    fontFamily: 'Gilroy-Bold',
    fontSize: 16,
    lineHeight: 20,
    textTransform: 'capitalize',
    color: '#000000',
    textAlign: 'left',
    flex: 1,
  },
  trendingTime: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 12,
    lineHeight: 15,
    color: '#000000',
  },
  trendingDescription: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 14,
    lineHeight: 17,
    textTransform: 'capitalize',
    color: 'rgba(0, 0, 0, 0.64)',
    textAlign: 'left',
  },
  trendingButton: {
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
  },
  trendingButtonText: {
    fontFamily: 'Gilroy-SemiBold',
    fontSize: 14,
    lineHeight: 17,
    color: '#FFFFFF',
    textAlign: 'left',
    flex: 1,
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
