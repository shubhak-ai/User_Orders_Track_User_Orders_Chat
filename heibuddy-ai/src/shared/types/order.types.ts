/**
 * Order Types and Interfaces
 * Defines data structures for order tracking functionality
 */

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  currency: string;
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

export type OrderStage =
  | 'placed'
  | 'confirmed'
  | 'preparing'
  | 'packed'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type OrderStatus =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'failed';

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
  items?: OrderItem[];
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

export interface GetUserOrdersRequest {
  userId: string;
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

export interface GetOrderTrackingRequest {
  orderId: string;
  userId: string;
}

export interface GetOrderTrackingResponse {
  success: boolean;
  data: OrderTracking;
}
