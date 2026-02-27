/**
 * Order Tracking Service
 * Frontend service for order tracking API integration
 */

import { fetchAuthSession } from 'aws-amplify/auth';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export type OrderStatus =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'failed';

export type OrderStage =
  | 'placed'
  | 'confirmed'
  | 'preparing'
  | 'packed'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface Order {
  orderId: string;
  orderName: string;
  orderStatus: OrderStatus;
  currentStage: OrderStage;
  riskLevel?: string;
  isBlocked: boolean;
  vendorId: string;
  vendorName?: string;
  partnerId?: string;
  userId: string;
  paymentId?: string;
  amount?: number;
  currency?: string;
  paymentStatus?: string;
  createdDate: string;
  modifiedDate?: string;
  estimatedDeliveryTime?: string;
}

export interface DeliveryPartner {
  id: string;
  name: string;
  phoneNumber?: string;
  rating?: number;
}

export interface LiveLocation {
  latitude: number;
  longitude: number;
  timestamp: string;
}

export interface TimelineEvent {
  stage: OrderStage;
  timestamp: string;
  description: string;
  completed: boolean;
}

export interface OrderTracking {
  orderId: string;
  orderName: string;
  orderStatus: OrderStatus;
  currentStage: OrderStage;
  timeline: TimelineEvent[];
  deliveryPartner?: DeliveryPartner;
  liveLocation?: LiveLocation;
  estimatedDeliveryTime?: string;
  vendorName: string;
  vendorId: string;
  amount?: number;
  currency?: string;
  deliveryAddress?: {
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    latitude?: number;
    longitude?: number;
  };
}

export interface GetUserOrdersParams {
  status?: OrderStatus;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

export interface GetUserOrdersResponse {
  success: boolean;
  data: {
    orders: Order[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export interface GetOrderTrackingResponse {
  success: boolean;
  data: OrderTracking;
}

/**
 * Get authentication token from AWS Cognito
 * IMPORTANT: Backend expects ACCESS token, not ID token
 */
async function getAuthToken(): Promise<string> {
  try {
    const session = await fetchAuthSession();
    // Backend expects accessToken (not idToken)
    const token = session.tokens?.accessToken?.toString();

    if (!token) {
      throw new Error('No authentication token available');
    }

    return token;
  } catch (error) {
    console.error('Error getting auth token:', error);
    throw new Error('Authentication failed. Please sign in again.');
  }
}

/**
 * Make authenticated API request
 */
async function makeAuthenticatedRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  try {
    const token = await getAuthToken();

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`
      );
    }

    return response.json();
  } catch (error) {
    console.error(`API request failed for ${endpoint}:`, error);
    throw error;
  }
}

/**
 * Get user orders with pagination and filtering
 */
export async function getUserOrders(
  params: GetUserOrdersParams = {}
): Promise<GetUserOrdersResponse> {
  try {
    const queryParams = new URLSearchParams();

    if (params.status) queryParams.append('status', params.status);
    if (params.dateFrom) queryParams.append('dateFrom', params.dateFrom);
    if (params.dateTo) queryParams.append('dateTo', params.dateTo);
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());

    const queryString = queryParams.toString();
    const endpoint = `/api/v1/orders${queryString ? `?${queryString}` : ''}`;

    return makeAuthenticatedRequest<GetUserOrdersResponse>(endpoint);
  } catch (error) {
    console.error('Error fetching user orders:', error);
    throw error;
  }
}

/**
 * Get detailed order tracking information
 */
export async function getOrderTracking(
  orderId: string
): Promise<GetOrderTrackingResponse> {
  try {
    if (!orderId || orderId.trim() === '') {
      throw new Error('Order ID is required');
    }

    const endpoint = `/api/v1/orders/${encodeURIComponent(orderId)}/track`;
    return makeAuthenticatedRequest<GetOrderTrackingResponse>(endpoint);
  } catch (error) {
    console.error('Error fetching order tracking:', error);
    throw error;
  }
}

/**
 * Refresh order tracking data (invalidate cache)
 */
export async function refreshOrderTracking(
  orderId: string
): Promise<GetOrderTrackingResponse> {
  try {
    if (!orderId || orderId.trim() === '') {
      throw new Error('Order ID is required');
    }

    const endpoint = `/api/v1/orders/${encodeURIComponent(orderId)}/refresh`;
    return makeAuthenticatedRequest<GetOrderTrackingResponse>(endpoint, {
      method: 'POST',
    });
  } catch (error) {
    console.error('Error refreshing order tracking:', error);
    throw error;
  }
}

/**
 * Get single order details
 */
export async function getOrderDetails(
  orderId: string
): Promise<GetOrderTrackingResponse> {
  try {
    if (!orderId || orderId.trim() === '') {
      throw new Error('Order ID is required');
    }

    const endpoint = `/api/v1/orders/${encodeURIComponent(orderId)}`;
    return makeAuthenticatedRequest<GetOrderTrackingResponse>(endpoint);
  } catch (error) {
    console.error('Error fetching order details:', error);
    throw error;
  }
}

/**
 * Get order status color based on current stage
 */
export function getOrderStatusColor(stage: OrderStage): string {
  const colorMap: Record<OrderStage, string> = {
    placed: '#9CA3AF',
    confirmed: '#3B82F6',
    preparing: '#F59E0B',
    packed: '#F97316',
    out_for_delivery: '#8B5CF6',
    delivered: '#10B981',
    cancelled: '#EF4444',
  };

  return colorMap[stage] || '#9CA3AF';
}

/**
 * Get order status label for display
 */
export function getOrderStatusLabel(stage: OrderStage): string {
  const labelMap: Record<OrderStage, string> = {
    placed: 'Order Placed',
    confirmed: 'Confirmed',
    preparing: 'Preparing',
    packed: 'Packed',
    out_for_delivery: 'On the way',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  };

  return labelMap[stage] || 'Unknown';
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number, currency: string = 'INR'): string {
  if (currency === 'INR') {
    return `₹${amount.toLocaleString('en-IN')}`;
  }

  return `${currency} ${amount.toLocaleString()}`;
}

/**
 * Format date/time for display
 */
export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();

  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  // If within last hour, show "X mins ago"
  if (diffMins < 60) {
    return `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`;
  }

  // If within last 24 hours, show "X hours ago"
  if (diffHours < 24) {
    return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  }

  // If within last 7 days, show "X days ago"
  if (diffDays < 7) {
    return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  }

  // Otherwise, show formatted date
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

/**
 * Calculate ETA in minutes from ISO date string
 */
export function calculateETA(estimatedTime: string): number {
  const eta = new Date(estimatedTime);
  const now = new Date();

  const diffMs = eta.getTime() - now.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  return Math.max(0, diffMins);
}
