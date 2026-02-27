/**
 * Order Tracking Service
 * Business logic for order tracking functionality
 */

import {
  Order,
  OrderTracking,
  GetUserOrdersRequest,
  GetUserOrdersResponse,
  GetOrderTrackingRequest,
  GetOrderTrackingResponse,
  OrderStage,
  TimelineEvent,
} from '../shared/types/order.types';
import { apiGet } from '../shared/clients/api.client';
import { redisGet, redisSet } from '../shared/clients/redis.client';
import { logger } from '../shared/utils/logger';
import { config } from '../config';
import { NotFoundError, ForbiddenError } from '../shared/utils/errors';

const CACHE_TTL = 60; // 1 minute for order data
const TRACKING_CACHE_TTL = 30; // 30 seconds for live tracking data

/**
 * Get user orders list with pagination and filtering
 */
export async function getUserOrders(
  request: GetUserOrdersRequest
): Promise<GetUserOrdersResponse> {
  const { userId, status, dateFrom, dateTo, page = 1, limit = 10 } = request;

  logger.info('Fetching user orders', { userId, status, page, limit });

  try {
    // Build cache key
    const cacheKey = `orders:${userId}:${status || 'all'}:${page}:${limit}`;

    // Try cache first
    const cached = await redisGet(cacheKey);
    if (cached) {
      logger.debug('Returning cached orders', { userId, cacheKey });
      return JSON.parse(cached);
    }

    // Build query parameters
    const params: Record<string, string> = {
      page: page.toString(),
      limit: limit.toString(),
    };

    if (status) params.status = status;
    if (dateFrom) params.dateFrom = dateFrom;
    if (dateTo) params.dateTo = dateTo;

    // Fetch from main API (heibuddy-api)
    const response = await apiGet<{
      orders: any[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    }>(`/api/v1/users/${userId}/orders`, params, {
      internalKey: config.api.internalKey,
    });

    // Transform response to match our interface
    const orders: Order[] = response.orders.map((order: any) => ({
      orderId: order.OrderId,
      orderName: order.OrderName || 'Order',
      orderStatus: normalizeOrderStatus(order.OrderStatus),
      currentStage: determineCurrentStage(order.OrderStatus),
      riskLevel: order.RiskLevel,
      isBlocked: order.IsBlocked || false,
      vendorId: order.VendorId,
      vendorName: order.VendorName,
      partnerId: order.PartnerId,
      userId: order.UserId,
      paymentId: order.PaymentId,
      amount: order.Amount,
      currency: order.Currency || 'INR',
      paymentStatus: order.PaymentStatus,
      createdDate: order.CreatedDate,
      modifiedDate: order.ModifiedDate,
      estimatedDeliveryTime: order.EstimatedDeliveryTime,
    }));

    const result: GetUserOrdersResponse = {
      success: true,
      data: {
        orders,
        pagination: response.pagination,
      },
    };

    // Cache the result
    await redisSet(cacheKey, JSON.stringify(result), CACHE_TTL);

    logger.info('User orders fetched successfully', {
      userId,
      count: orders.length,
    });

    return result;
  } catch (error) {
    logger.error('Error fetching user orders', { userId, error });
    throw error;
  }
}

/**
 * Get detailed order tracking information
 */
export async function getOrderTracking(
  request: GetOrderTrackingRequest
): Promise<GetOrderTrackingResponse> {
  const { orderId, userId } = request;

  logger.info('Fetching order tracking', { orderId, userId });

  try {
    // Build cache key for tracking data
    const cacheKey = `order:track:${orderId}`;

    // Try cache first (shorter TTL for live tracking)
    const cached = await redisGet(cacheKey);
    if (cached) {
      const cachedData = JSON.parse(cached);
      // Verify ownership
      if (cachedData.data.userId !== userId) {
        throw new ForbiddenError(
          'You do not have permission to view this order'
        );
      }
      logger.debug('Returning cached order tracking', { orderId });
      return cachedData;
    }

    // Fetch order details from main API
    const orderData = await apiGet<any>(
      `/api/v1/orders/${orderId}`,
      {},
      {
        internalKey: config.api.internalKey,
      }
    );

    if (!orderData) {
      throw new NotFoundError('Order not found');
    }

    // Verify order ownership
    if (orderData.UserId !== userId) {
      throw new ForbiddenError(
        'You do not have permission to view this order'
      );
    }

    // Fetch vendor details if available
    let vendorName = orderData.VendorName || 'Unknown Vendor';
    if (orderData.VendorId && !orderData.VendorName) {
      try {
        const vendorData = await apiGet<any>(
          `/api/v1/vendors/${orderData.VendorId}`,
          {},
          { internalKey: config.api.internalKey }
        );
        vendorName = vendorData.VendorName || vendorName;
      } catch (err) {
        logger.warn('Could not fetch vendor details', {
          vendorId: orderData.VendorId,
        });
      }
    }

    // Fetch delivery partner info if available
    let deliveryPartner = undefined;
    if (orderData.PartnerId) {
      try {
        const partnerData = await apiGet<any>(
          `/api/v1/partners/${orderData.PartnerId}`,
          {},
          { internalKey: config.api.internalKey }
        );
        deliveryPartner = {
          id: partnerData.PartnerId,
          name: partnerData.PartnerName || 'Delivery Partner',
          phoneNumber: partnerData.Phone,
          rating: partnerData.Rating,
        };
      } catch (err) {
        logger.warn('Could not fetch partner details', {
          partnerId: orderData.PartnerId,
        });
      }
    }

    // Fetch live location if partner is assigned and order is out for delivery
    let liveLocation = undefined;
    const currentStage = determineCurrentStage(orderData.OrderStatus);
    if (orderData.PartnerId && currentStage === 'out_for_delivery') {
      try {
        const locationData = await apiGet<any>(
          `/api/v1/partners/${orderData.PartnerId}/location`,
          {},
          { internalKey: config.api.internalKey }
        );
        if (locationData.Latitude && locationData.Longitude) {
          liveLocation = {
            latitude: locationData.Latitude,
            longitude: locationData.Longitude,
            timestamp: locationData.UpdatedAt || new Date().toISOString(),
          };
        }
      } catch (err) {
        logger.debug('Could not fetch live location', {
          partnerId: orderData.PartnerId,
        });
      }
    }

    // Build timeline from order status
    const timeline = buildTimeline(orderData);

    // Fetch delivery address if available
    let deliveryAddress = undefined;
    if (orderData.AddressId) {
      try {
        const addressData = await apiGet<any>(
          `/api/v1/users/${userId}/addresses/${orderData.AddressId}`,
          {},
          { internalKey: config.api.internalKey }
        );
        deliveryAddress = {
          addressLine1: addressData.AddressLine1,
          addressLine2: addressData.AddressLine2,
          city: addressData.City,
          state: addressData.State,
          postalCode: addressData.PostalCode,
          latitude: addressData.Latitude,
          longitude: addressData.Longitude,
        };
      } catch (err) {
        logger.debug('Could not fetch delivery address', {
          addressId: orderData.AddressId,
        });
      }
    }

    const tracking: OrderTracking = {
      orderId: orderData.OrderId,
      orderName: orderData.OrderName || 'Order',
      orderStatus: normalizeOrderStatus(orderData.OrderStatus),
      currentStage,
      timeline,
      deliveryPartner,
      liveLocation,
      estimatedDeliveryTime: orderData.EstimatedDeliveryTime,
      vendorName,
      vendorId: orderData.VendorId,
      amount: orderData.Amount,
      currency: orderData.Currency || 'INR',
      deliveryAddress,
    };

    const response: GetOrderTrackingResponse = {
      success: true,
      data: tracking,
    };

    // Cache with shorter TTL for live updates
    await redisSet(cacheKey, JSON.stringify(response), TRACKING_CACHE_TTL);

    logger.info('Order tracking fetched successfully', { orderId });

    return response;
  } catch (error) {
    logger.error('Error fetching order tracking', { orderId, error });
    throw error;
  }
}

/**
 * Normalize order status from various formats
 */
function normalizeOrderStatus(status: string): Order['orderStatus'] {
  const normalized = status?.toLowerCase();

  if (
    normalized === 'pending' ||
    normalized === 'placed' ||
    normalized === 'confirmed'
  ) {
    return 'pending';
  }
  if (
    normalized === 'in_progress' ||
    normalized === 'preparing' ||
    normalized === 'packed' ||
    normalized === 'out_for_delivery'
  ) {
    return 'in_progress';
  }
  if (normalized === 'completed' || normalized === 'delivered') {
    return 'completed';
  }
  if (normalized === 'cancelled') {
    return 'cancelled';
  }
  if (normalized === 'failed') {
    return 'failed';
  }

  return 'pending';
}

/**
 * Determine current stage from order status
 */
function determineCurrentStage(status: string): OrderStage {
  const normalized = status?.toLowerCase();

  if (normalized === 'placed' || normalized === 'pending') return 'placed';
  if (normalized === 'confirmed') return 'confirmed';
  if (normalized === 'preparing') return 'preparing';
  if (normalized === 'packed') return 'packed';
  if (normalized === 'out_for_delivery' || normalized === 'in_progress')
    return 'out_for_delivery';
  if (normalized === 'delivered' || normalized === 'completed')
    return 'delivered';
  if (normalized === 'cancelled') return 'cancelled';

  return 'placed';
}

/**
 * Build timeline events from order data
 */
function buildTimeline(orderData: any): TimelineEvent[] {
  const timeline: TimelineEvent[] = [];
  const currentStage = determineCurrentStage(orderData.OrderStatus);

  const stages: OrderStage[] = [
    'placed',
    'confirmed',
    'preparing',
    'packed',
    'out_for_delivery',
    'delivered',
  ];

  const stageDescriptions: Record<OrderStage, string> = {
    placed: 'Order has been placed',
    confirmed: 'Order confirmed by vendor',
    preparing: 'Order is being prepared',
    packed: 'Order has been packed',
    out_for_delivery: 'Order is out for delivery',
    delivered: 'Order has been delivered',
    cancelled: 'Order was cancelled',
  };

  // If cancelled, show special timeline
  if (currentStage === 'cancelled') {
    timeline.push({
      stage: 'placed',
      timestamp: orderData.CreatedDate,
      description: stageDescriptions.placed,
      completed: true,
    });
    timeline.push({
      stage: 'cancelled',
      timestamp: orderData.ModifiedDate || orderData.CreatedDate,
      description: stageDescriptions.cancelled,
      completed: true,
    });
    return timeline;
  }

  // Build normal timeline
  const currentStageIndex = stages.indexOf(currentStage);

  stages.forEach((stage, index) => {
    const completed = index <= currentStageIndex;
    timeline.push({
      stage,
      timestamp: completed
        ? orderData.CreatedDate
        : orderData.EstimatedDeliveryTime || '',
      description: stageDescriptions[stage],
      completed,
    });
  });

  return timeline;
}

/**
 * Refresh order tracking (invalidate cache)
 */
export async function refreshOrderTracking(
  orderId: string,
  userId: string
): Promise<GetOrderTrackingResponse> {
  logger.info('Refreshing order tracking', { orderId, userId });

  // Invalidate cache
  const cacheKey = `order:track:${orderId}`;
  await redisSet(cacheKey, '', 0); // Delete cache entry

  // Fetch fresh data
  return getOrderTracking({ orderId, userId });
}
