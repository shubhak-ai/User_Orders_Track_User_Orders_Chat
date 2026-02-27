/**
 * Orders List Screen
 * Display user's orders with filtering and navigation to tracking
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import {
  getUserOrders,
  Order,
  OrderStatus,
  getOrderStatusColor,
  getOrderStatusLabel,
  formatCurrency,
  formatDateTime,
} from '../services/orderTrackingService';
import { useTheme } from '../contexts/ThemeContext';
import { Colors } from '../constants/theme';

type FilterOption = 'all' | OrderStatus;

export default function OrdersListScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<FilterOption>('all');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const filters: { label: string; value: FilterOption }[] = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'in_progress' },
    { label: 'Completed', value: 'completed' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  // Load orders
  const loadOrders = async (pageNum: number = 1, showLoader = true) => {
    try {
      if (showLoader && pageNum === 1) setLoading(true);
      if (pageNum > 1) setLoadingMore(true);
      setError(null);

      const response = await getUserOrders({
        status: selectedFilter === 'all' ? undefined : selectedFilter,
        page: pageNum,
        limit: 10,
      });

      if (pageNum === 1) {
        setOrders(response.data.orders);
      } else {
        setOrders((prev) => [...prev, ...response.data.orders]);
      }

      setHasMore(pageNum < response.data.pagination.totalPages);
      setPage(pageNum);
    } catch (err: any) {
      console.error('Error loading orders:', err);
      setError(err.message || 'Failed to load orders');
      if (pageNum === 1) {
        Alert.alert('Error', err.message || 'Failed to load orders');
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Refresh orders
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadOrders(1, false);
    setRefreshing(false);
  }, [selectedFilter]);

  // Load more orders
  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      loadOrders(page + 1, false);
    }
  };

  // Handle filter change
  const handleFilterChange = (filter: FilterOption) => {
    setSelectedFilter(filter);
    setPage(1);
    setHasMore(true);
  };

  useEffect(() => {
    loadOrders();
  }, [selectedFilter]);

  // Render order card
  const renderOrderCard = ({ item }: { item: Order }) => {
    const statusColor = getOrderStatusColor(item.currentStage);
    const statusLabel = getOrderStatusLabel(item.currentStage);

    return (
      <TouchableOpacity
        style={[
          styles.orderCard,
          { backgroundColor: theme === 'dark' ? '#1F1F1F' : '#FFF' },
        ]}
        onPress={() =>
          router.push({
            pathname: '/order-tracking',
            params: { orderId: item.orderId },
          })
        }
        activeOpacity={0.7}
      >
        <View style={styles.orderHeader}>
          <View style={styles.orderTitleContainer}>
            <Text style={[styles.orderName, { color: Colors[theme].text }]}>
              {item.orderName}
            </Text>
            <Text style={[styles.orderDate, { color: Colors[theme].textSecondary }]}>
              {formatDateTime(item.createdDate)}
            </Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color={Colors[theme].textSecondary} />
        </View>

        {item.vendorName && (
          <Text style={[styles.vendorName, { color: Colors[theme].textSecondary }]}>
            {item.vendorName}
          </Text>
        )}

        <View style={styles.orderFooter}>
          <View style={[styles.statusBadge, { backgroundColor: `${statusColor}20` }]}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
          </View>

          {item.amount && (
            <Text style={[styles.amount, { color: Colors[theme].text }]}>
              {formatCurrency(item.amount, item.currency)}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  // Render empty state
  const renderEmptyState = () => {
    if (loading) return null;

    return (
      <View style={styles.emptyContainer}>
        <MaterialIcons
          name="shopping-bag"
          size={64}
          color={theme === 'dark' ? '#3F3F3F' : '#E5E7EB'}
        />
        <Text style={[styles.emptyText, { color: Colors[theme].textSecondary }]}>
          {selectedFilter === 'all'
            ? 'No orders yet'
            : `No ${selectedFilter} orders`}
        </Text>
        <Text style={[styles.emptySubtext, { color: Colors[theme].textSecondary }]}>
          Orders you place will appear here
        </Text>
      </View>
    );
  };

  // Render footer
  const renderFooter = () => {
    if (!loadingMore) return null;

    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={Colors[theme].tint} />
      </View>
    );
  };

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
          <Text style={[styles.headerTitle, { color: Colors[theme].text }]}>My Orders</Text>
          {orders.length > 0 && (
            <Text style={[styles.orderCount, { color: Colors[theme].textSecondary }]}>
              {orders.length} order{orders.length !== 1 ? 's' : ''}
            </Text>
          )}
        </View>
      </View>

      {/* Filters */}
      <View
        style={[
          styles.filtersContainer,
          { backgroundColor: theme === 'dark' ? '#000' : '#FFF' },
        ]}
      >
        {filters.map((filter) => (
          <TouchableOpacity
            key={filter.value}
            style={[
              styles.filterButton,
              selectedFilter === filter.value && {
                backgroundColor: theme === 'dark' ? '#8B5CF620' : '#8B5CF610',
              },
            ]}
            onPress={() => handleFilterChange(filter.value)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterText,
                {
                  color:
                    selectedFilter === filter.value
                      ? '#8B5CF6'
                      : Colors[theme].textSecondary,
                  fontWeight: selectedFilter === filter.value ? '600' : '400',
                },
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Orders List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors[theme].tint} />
          <Text style={[styles.loadingText, { color: Colors[theme].text }]}>
            Loading orders...
          </Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrderCard}
          keyExtractor={(item) => item.orderId}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmptyState}
          ListFooterComponent={renderFooter}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={Colors[theme].tint}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    fontSize: 24,
    fontWeight: '700',
  },
  orderCount: {
    fontSize: 14,
    marginTop: 2,
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  filterText: {
    fontSize: 14,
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
  listContent: {
    padding: 16,
    flexGrow: 1,
  },
  orderCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderTitleContainer: {
    flex: 1,
  },
  orderName: {
    fontSize: 16,
    fontWeight: '600',
  },
  orderDate: {
    fontSize: 14,
    marginTop: 2,
  },
  vendorName: {
    fontSize: 14,
    marginTop: 8,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  amount: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  footerLoader: {
    paddingVertical: 20,
  },
});
