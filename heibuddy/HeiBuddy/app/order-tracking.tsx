/**
 * Order Tracking Screen
 * Detailed view for tracking a specific order
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import {
  getOrderTracking,
  refreshOrderTracking,
  OrderTracking,
  getOrderStatusColor,
  getOrderStatusLabel,
  formatCurrency,
  calculateETA,
} from '../services/orderTrackingService';
import { useTheme } from '../contexts/ThemeContext';
import { Colors } from '../constants/theme';

const { width, height } = Dimensions.get('window');

export default function OrderTrackingScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const [tracking, setTracking] = useState<OrderTracking | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load tracking data
  const loadTrackingData = async (showLoader = true) => {
    if (!orderId) {
      setError('Order ID is missing');
      setLoading(false);
      return;
    }

    try {
      if (showLoader) setLoading(true);
      setError(null);

      const response = await getOrderTracking(orderId);
      setTracking(response.data);
    } catch (err: any) {
      console.error('Error loading tracking data:', err);
      setError(err.message || 'Failed to load order tracking');
      Alert.alert('Error', err.message || 'Failed to load order tracking');
    } finally {
      setLoading(false);
    }
  };

  // Refresh tracking data
  const handleRefresh = async () => {
    if (!orderId) return;

    try {
      setRefreshing(true);
      const response = await refreshOrderTracking(orderId);
      setTracking(response.data);
    } catch (err: any) {
      console.error('Error refreshing tracking:', err);
      Alert.alert('Error', 'Failed to refresh tracking data');
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadTrackingData();
  }, [orderId]);

  // Render loading state
  if (loading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme === 'dark' ? '#000' : '#FFF' }]}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors[theme].tint} />
          <Text style={[styles.loadingText, { color: Colors[theme].text }]}>
            Loading tracking info...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Render error state
  if (error || !tracking) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme === 'dark' ? '#000' : '#FFF' }]}
      >
        <View style={styles.errorContainer}>
          <MaterialIcons
            name="error-outline"
            size={64}
            color={theme === 'dark' ? '#FF6B6B' : '#EF4444'}
          />
          <Text style={[styles.errorText, { color: Colors[theme].text }]}>
            {error || 'Order not found'}
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => loadTrackingData()}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={[styles.backLink, { color: Colors[theme].tint }]}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const statusColor = getOrderStatusColor(tracking.currentStage);
  const statusLabel = getOrderStatusLabel(tracking.currentStage);
  const eta = tracking.estimatedDeliveryTime
    ? calculateETA(tracking.estimatedDeliveryTime)
    : null;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme === 'dark' ? '#000' : '#F9FAFB' }]}
      edges={[]}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: theme === 'dark' ? '#000' : '#FFF',
            paddingTop: 10 + insets.top,
          },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialIcons name="chevron-left" size={28} color={Colors[theme].text} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: Colors[theme].text }]}>
            Order Tracking
          </Text>
          <Text style={[styles.orderIdText, { color: Colors[theme].textSecondary }]}>
            #{tracking.orderId.slice(0, 8)}
          </Text>
        </View>
        <TouchableOpacity onPress={handleRefresh} disabled={refreshing}>
          <MaterialIcons
            name="refresh"
            size={24}
            color={refreshing ? Colors[theme].textSecondary : Colors[theme].tint}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Status Card */}
        <View
          style={[
            styles.statusCard,
            { backgroundColor: theme === 'dark' ? '#1F1F1F' : '#FFF' },
          ]}
        >
          <View style={[styles.statusBadge, { backgroundColor: `${statusColor}20` }]}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
          </View>

          {eta !== null && tracking.currentStage === 'out_for_delivery' && (
            <View style={styles.etaContainer}>
              <Text style={[styles.etaLabel, { color: Colors[theme].textSecondary }]}>
                Estimated Arrival Time
              </Text>
              <Text style={[styles.etaValue, { color: Colors[theme].text }]}>
                {eta} mins
              </Text>
            </View>
          )}

          <View style={styles.orderInfo}>
            <Text style={[styles.orderName, { color: Colors[theme].text }]}>
              {tracking.orderName}
            </Text>
            <Text style={[styles.vendorName, { color: Colors[theme].textSecondary }]}>
              {tracking.vendorName}
            </Text>
            {tracking.amount && (
              <Text style={[styles.amount, { color: Colors[theme].text }]}>
                {formatCurrency(tracking.amount, tracking.currency)}
              </Text>
            )}
          </View>
        </View>

        {/* Timeline */}
        <View
          style={[
            styles.timelineCard,
            { backgroundColor: theme === 'dark' ? '#1F1F1F' : '#FFF' },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>
            Order Progress
          </Text>

          {tracking.timeline.map((event, index) => (
            <View key={event.stage} style={styles.timelineItem}>
              <View style={styles.timelineLeft}>
                <View
                  style={[
                    styles.timelineDot,
                    {
                      backgroundColor: event.completed
                        ? getOrderStatusColor(event.stage)
                        : theme === 'dark'
                        ? '#3F3F3F'
                        : '#E5E7EB',
                    },
                  ]}
                />
                {index < tracking.timeline.length - 1 && (
                  <View
                    style={[
                      styles.timelineLine,
                      {
                        backgroundColor: event.completed
                          ? getOrderStatusColor(event.stage)
                          : theme === 'dark'
                          ? '#3F3F3F'
                          : '#E5E7EB',
                      },
                    ]}
                  />
                )}
              </View>
              <View style={styles.timelineRight}>
                <Text
                  style={[
                    styles.timelineTitle,
                    {
                      color: event.completed ? Colors[theme].text : Colors[theme].textSecondary,
                    },
                  ]}
                >
                  {getOrderStatusLabel(event.stage)}
                </Text>
                <Text style={[styles.timelineDescription, { color: Colors[theme].textSecondary }]}>
                  {event.description}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Delivery Partner */}
        {tracking.deliveryPartner && (
          <View
            style={[
              styles.partnerCard,
              { backgroundColor: theme === 'dark' ? '#1F1F1F' : '#FFF' },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>
              Delivery Partner
            </Text>
            <View style={styles.partnerInfo}>
              <View style={styles.partnerAvatar}>
                <MaterialIcons name="person" size={32} color={Colors[theme].tint} />
              </View>
              <View style={styles.partnerDetails}>
                <Text style={[styles.partnerName, { color: Colors[theme].text }]}>
                  {tracking.deliveryPartner.name}
                </Text>
                {tracking.deliveryPartner.rating && (
                  <View style={styles.ratingContainer}>
                    <MaterialIcons name="star" size={16} color="#FCD34D" />
                    <Text style={[styles.rating, { color: Colors[theme].text }]}>
                      {tracking.deliveryPartner.rating.toFixed(1)}
                    </Text>
                  </View>
                )}
              </View>
              {tracking.deliveryPartner.phoneNumber && (
                <TouchableOpacity style={styles.callButton}>
                  <MaterialIcons name="phone" size={24} color={Colors[theme].tint} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* Delivery Address */}
        {tracking.deliveryAddress && (
          <View
            style={[
              styles.addressCard,
              { backgroundColor: theme === 'dark' ? '#1F1F1F' : '#FFF' },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>
              Delivery Address
            </Text>
            <View style={styles.addressContent}>
              <MaterialIcons
                name="location-on"
                size={24}
                color={Colors[theme].textSecondary}
              />
              <View style={styles.addressText}>
                <Text style={[styles.addressLine, { color: Colors[theme].text }]}>
                  {tracking.deliveryAddress.addressLine1}
                </Text>
                {tracking.deliveryAddress.addressLine2 && (
                  <Text style={[styles.addressLine, { color: Colors[theme].text }]}>
                    {tracking.deliveryAddress.addressLine2}
                  </Text>
                )}
                <Text style={[styles.addressLine, { color: Colors[theme].text }]}>
                  {tracking.deliveryAddress.city}, {tracking.deliveryAddress.state}{' '}
                  {tracking.deliveryAddress.postalCode}
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 24,
    paddingHorizontal: 32,
    paddingVertical: 12,
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  backLink: {
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  backButton: {
    padding: 4,
  },
  headerContent: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  orderIdText: {
    fontSize: 14,
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  statusCard: {
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  etaContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  etaLabel: {
    fontSize: 14,
  },
  etaValue: {
    fontSize: 36,
    fontWeight: '700',
    marginTop: 4,
  },
  orderInfo: {
    marginTop: 20,
  },
  orderName: {
    fontSize: 20,
    fontWeight: '700',
  },
  vendorName: {
    fontSize: 16,
    marginTop: 4,
  },
  amount: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 8,
  },
  timelineCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  timelineLeft: {
    alignItems: 'center',
    marginRight: 16,
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    marginTop: 4,
  },
  timelineRight: {
    flex: 1,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  timelineDescription: {
    fontSize: 14,
    marginTop: 2,
  },
  partnerCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  partnerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  partnerAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#8B5CF620',
    justifyContent: 'center',
    alignItems: 'center',
  },
  partnerDetails: {
    flex: 1,
    marginLeft: 12,
  },
  partnerName: {
    fontSize: 16,
    fontWeight: '600',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  rating: {
    fontSize: 14,
    marginLeft: 4,
  },
  callButton: {
    padding: 8,
  },
  addressCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  addressContent: {
    flexDirection: 'row',
  },
  addressText: {
    flex: 1,
    marginLeft: 12,
  },
  addressLine: {
    fontSize: 14,
    marginBottom: 4,
  },
});
