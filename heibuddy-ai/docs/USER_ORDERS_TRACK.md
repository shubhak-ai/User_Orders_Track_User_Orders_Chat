# User Orders Track Layer

## Overview

The **User Orders Track** layer provides real-time order tracking functionality for HeiBuddy users. This layer enables users to:

- View all their orders with filtering and pagination
- Track individual order status in real-time
- View delivery progress with timeline visualization
- See delivery partner information
- View live location updates (when available)
- Get estimated arrival times
- Refresh tracking data on-demand

---

## Architecture

This implementation follows the existing HeiBuddy architecture patterns:

### Backend Structure

```
src/
├── routes/
│   └── order-tracking.routes.ts       # HTTP endpoints
├── services/
│   └── order-tracking.service.ts      # Business logic
├── shared/
│   └── types/
│       └── order.types.ts             # TypeScript interfaces
```

### Frontend Structure

```
HeiBuddy/
├── app/
│   ├── order-tracking.tsx             # Order tracking detail screen
│   └── orders-list.tsx                # Orders list screen
└── services/
    └── orderTrackingService.ts        # API client
```

---

## Backend API

### Base URL

All endpoints are prefixed with `/api/v1/orders`

### Authentication

All endpoints require JWT authentication via the `Authorization: Bearer <token>` header.

---

### Endpoints

#### 1. Get User Orders

**GET** `/api/v1/orders`

Fetch paginated list of user orders with optional filtering.

**Query Parameters:**

| Parameter  | Type     | Required | Default | Description                           |
| ---------- | -------- | -------- | ------- | ------------------------------------- |
| `status`   | string   | No       | -       | Filter by order status                |
| `dateFrom` | ISO 8601 | No       | -       | Filter orders from this date          |
| `dateTo`   | ISO 8601 | No       | -       | Filter orders until this date         |
| `page`     | number   | No       | 1       | Page number (1-indexed)               |
| `limit`    | number   | No       | 10      | Items per page (max 100)              |

**Status Values:**

- `pending` - Order placed but not started
- `in_progress` - Order is being prepared/delivered
- `completed` - Order delivered successfully
- `cancelled` - Order was cancelled
- `failed` - Order failed

**Response:**

```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "orderId": "550e8400-e29b-41d4-a716-446655440000",
        "orderName": "Grocery Delivery",
        "orderStatus": "in_progress",
        "currentStage": "out_for_delivery",
        "riskLevel": "low",
        "isBlocked": false,
        "vendorId": "vendor-001",
        "vendorName": "Fresh Grocery",
        "partnerId": "partner-001",
        "userId": "user-001",
        "paymentId": "pay-001",
        "amount": 2500,
        "currency": "INR",
        "paymentStatus": "success",
        "createdDate": "2026-02-17T10:30:00.000Z",
        "modifiedDate": "2026-02-17T11:00:00.000Z",
        "estimatedDeliveryTime": "2026-02-17T12:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3
    }
  }
}
```

**Example:**

```bash
curl -X GET "http://localhost:3002/api/v1/orders?status=in_progress&page=1&limit=10" \
  -H "Authorization: Bearer <token>"
```

---

#### 2. Get Order Tracking

**GET** `/api/v1/orders/:orderId/track`

Get detailed tracking information for a specific order.

**Path Parameters:**

| Parameter | Type   | Required | Description      |
| --------- | ------ | -------- | ---------------- |
| `orderId` | string | Yes      | UUID of the order |

**Response:**

```json
{
  "success": true,
  "data": {
    "orderId": "550e8400-e29b-41d4-a716-446655440000",
    "orderName": "Grocery Delivery",
    "orderStatus": "in_progress",
    "currentStage": "out_for_delivery",
    "timeline": [
      {
        "stage": "placed",
        "timestamp": "2026-02-17T10:30:00.000Z",
        "description": "Order has been placed",
        "completed": true
      },
      {
        "stage": "confirmed",
        "timestamp": "2026-02-17T10:32:00.000Z",
        "description": "Order confirmed by vendor",
        "completed": true
      },
      {
        "stage": "preparing",
        "timestamp": "2026-02-17T10:35:00.000Z",
        "description": "Order is being prepared",
        "completed": true
      },
      {
        "stage": "packed",
        "timestamp": "2026-02-17T10:50:00.000Z",
        "description": "Order has been packed",
        "completed": true
      },
      {
        "stage": "out_for_delivery",
        "timestamp": "2026-02-17T11:00:00.000Z",
        "description": "Order is out for delivery",
        "completed": true
      },
      {
        "stage": "delivered",
        "timestamp": "2026-02-17T12:00:00.000Z",
        "description": "Order has been delivered",
        "completed": false
      }
    ],
    "deliveryPartner": {
      "id": "partner-001",
      "name": "Rahul Kumar",
      "phoneNumber": "+919876543210",
      "rating": 4.8
    },
    "liveLocation": {
      "latitude": 12.9716,
      "longitude": 77.5946,
      "timestamp": "2026-02-17T11:30:00.000Z"
    },
    "estimatedDeliveryTime": "2026-02-17T12:00:00.000Z",
    "vendorName": "Fresh Grocery",
    "vendorId": "vendor-001",
    "amount": 2500,
    "currency": "INR",
    "deliveryAddress": {
      "addressLine1": "123 Main Street",
      "addressLine2": "Apartment 4B",
      "city": "Bangalore",
      "state": "Karnataka",
      "postalCode": "560001",
      "latitude": 12.9716,
      "longitude": 77.5946
    }
  }
}
```

**Example:**

```bash
curl -X GET "http://localhost:3002/api/v1/orders/550e8400-e29b-41d4-a716-446655440000/track" \
  -H "Authorization: Bearer <token>"
```

---

#### 3. Refresh Order Tracking

**POST** `/api/v1/orders/:orderId/refresh`

Refresh tracking data for an order (invalidates cache and fetches fresh data).

**Path Parameters:**

| Parameter | Type   | Required | Description      |
| --------- | ------ | -------- | ---------------- |
| `orderId` | string | Yes      | UUID of the order |

**Response:**

Same as "Get Order Tracking" endpoint.

**Example:**

```bash
curl -X POST "http://localhost:3002/api/v1/orders/550e8400-e29b-41d4-a716-446655440000/refresh" \
  -H "Authorization: Bearer <token>"
```

---

#### 4. Get Order Details

**GET** `/api/v1/orders/:orderId`

Get basic order details (same response as tracking endpoint).

**Path Parameters:**

| Parameter | Type   | Required | Description      |
| --------- | ------ | -------- | ---------------- |
| `orderId` | string | Yes      | UUID of the order |

**Response:**

Same as "Get Order Tracking" endpoint.

---

### Error Responses

All endpoints follow the standard error format:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "page must be a positive integer"
  }
}
```

**Error Codes:**

| Code                | Status | Description                         |
| ------------------- | ------ | ----------------------------------- |
| `VALIDATION_ERROR`  | 400    | Invalid request parameters          |
| `UNAUTHORIZED`      | 401    | Missing or invalid authentication   |
| `FORBIDDEN`         | 403    | User cannot access this order       |
| `NOT_FOUND`         | 404    | Order not found                     |
| `INTERNAL_ERROR`    | 500    | Server error                        |

---

## Frontend Integration

### Service Layer

The frontend uses `orderTrackingService.ts` to interact with the API:

```typescript
import {
  getUserOrders,
  getOrderTracking,
  refreshOrderTracking,
} from '../services/orderTrackingService';

// Get user orders
const response = await getUserOrders({
  status: 'in_progress',
  page: 1,
  limit: 10,
});

// Get order tracking
const tracking = await getOrderTracking('order-id');

// Refresh tracking
const refreshed = await refreshOrderTracking('order-id');
```

### Screens

#### Orders List Screen

**Route:** `/orders-list`

Features:
- Displays all user orders
- Filtering by status (All, Active, Completed, Cancelled)
- Pull-to-refresh
- Infinite scroll pagination
- Tap to view tracking details

#### Order Tracking Screen

**Route:** `/order-tracking?orderId={orderId}`

Features:
- Real-time order status display
- Visual timeline with progress indicators
- ETA countdown for active deliveries
- Delivery partner information
- Delivery address display
- Pull-to-refresh
- Call delivery partner (if available)

---

## Setup Instructions

### Backend Setup

1. **Environment Variables**

   No additional environment variables required. The service uses existing configuration:

   - `HEIBUDDY_API_URL` - URL of the main API service
   - `API_TIMEOUT` - API request timeout
   - `REDIS_HOST`, `REDIS_PORT` - Redis configuration for caching

2. **Start the Server**

   ```bash
   cd heibuddy-ai
   npm run dev
   ```

3. **Verify Endpoints**

   ```bash
   # Test health check
   curl http://localhost:3002/api/v1/health/live

   # Test orders endpoint (requires auth)
   curl -X GET "http://localhost:3002/api/v1/orders" \
     -H "Authorization: Bearer <your-jwt-token>"
   ```

### Frontend Setup

1. **Environment Variables**

   Add to `.env`:

   ```env
   # For Android Emulator
   EXPO_PUBLIC_API_URL=http://10.0.2.2:3002

   # For iOS Simulator
   EXPO_PUBLIC_API_URL=http://localhost:3002

   # For Physical Device (replace with your LAN IP)
   EXPO_PUBLIC_API_URL=http://192.168.1.100:3002
   ```

2. **Start the App**

   ```bash
   cd heibuddy/HeiBuddy
   npm start
   ```

3. **Navigate to Orders**

   - From app, navigate to "Orders" tab
   - Or use the orders list screen: `/orders-list`
   - Tap on any order to view tracking details

---

## Data Flow

### Orders List Flow

```
User Opens Orders Screen
        ↓
Frontend calls getUserOrders()
        ↓
API checks Redis cache
        ↓
    Cache Hit? ──No──> Call main API (/api/v1/users/{userId}/orders)
        │                       ↓
       Yes              Transform response
        │                       ↓
        └─────────> Return orders + pagination
```

### Order Tracking Flow

```
User Opens Tracking Screen
        ↓
Frontend calls getOrderTracking(orderId)
        ↓
API checks Redis cache (30s TTL)
        ↓
    Cache Hit? ──No──> Fetch order details (main API)
        │                       ↓
       Yes              Fetch vendor info
        │                       ↓
        │               Fetch partner info
        │                       ↓
        │               Fetch live location (if out_for_delivery)
        │                       ↓
        │               Build timeline
        │                       ↓
        └─────────> Return full tracking data
```

### Refresh Flow

```
User Pulls to Refresh
        ↓
Frontend calls refreshOrderTracking(orderId)
        ↓
API invalidates cache
        ↓
Fetch fresh data from main API
        ↓
Cache new data (30s TTL)
        ↓
Return to frontend
```

---

## Caching Strategy

### Orders List Cache

- **Key:** `orders:{userId}:{status}:{page}:{limit}`
- **TTL:** 60 seconds
- **Rationale:** Order lists don't change frequently

### Order Tracking Cache

- **Key:** `order:track:{orderId}`
- **TTL:** 30 seconds
- **Rationale:** Tracking data needs to be relatively fresh for live updates

### Cache Invalidation

- Manual refresh (POST `/refresh`) invalidates cache immediately
- Automatic expiry via TTL
- Failed API calls do not cache

---

## UI/UX Guidelines

### Status Colors

| Stage                | Color (HEX) | Use Case                  |
| -------------------- | ----------- | ------------------------- |
| `placed`             | `#9CA3AF`   | Order just placed         |
| `confirmed`          | `#3B82F6`   | Vendor confirmed          |
| `preparing`          | `#F59E0B`   | Being prepared            |
| `packed`             | `#F97316`   | Ready for pickup          |
| `out_for_delivery`   | `#8B5CF6`   | On the way                |
| `delivered`          | `#10B981`   | Successfully delivered    |
| `cancelled`          | `#EF4444`   | Order cancelled           |

### Timeline Visualization

```
● Placed           ✓ Completed
│
● Confirmed        ✓ Completed
│
● Preparing        ✓ Completed
│
● Packed           ○ In Progress
│
○ Out for Delivery ○ Pending
│
○ Delivered        ○ Pending
```

### ETA Display

- Show ETA only for `out_for_delivery` stage
- Display in minutes: "12 mins"
- Update via pull-to-refresh

---

## Testing

### Backend Tests

```bash
cd heibuddy-ai
npm test -- order-tracking
```

### Manual Testing

1. **Test Orders List**
   ```bash
   # Get all orders
   curl -X GET "http://localhost:3002/api/v1/orders?page=1&limit=10" \
     -H "Authorization: Bearer <token>"

   # Filter by status
   curl -X GET "http://localhost:3002/api/v1/orders?status=in_progress" \
     -H "Authorization: Bearer <token>"
   ```

2. **Test Order Tracking**
   ```bash
   curl -X GET "http://localhost:3002/api/v1/orders/{orderId}/track" \
     -H "Authorization: Bearer <token>"
   ```

3. **Test Refresh**
   ```bash
   curl -X POST "http://localhost:3002/api/v1/orders/{orderId}/refresh" \
     -H "Authorization: Bearer <token>"
   ```

### Frontend Testing

1. Open Orders List screen
2. Verify orders display correctly
3. Test filter tabs (All, Active, Completed, Cancelled)
4. Test pull-to-refresh
5. Test infinite scroll
6. Tap on order to view tracking
7. Verify timeline displays correctly
8. Test pull-to-refresh on tracking screen

---

## Dependencies

### Backend

No new dependencies required. Uses existing:

- `express` - HTTP server
- `ioredis` - Redis caching
- `winston` - Logging

### Frontend

No new dependencies required. Uses existing:

- `aws-amplify` - Authentication
- `expo-router` - Navigation
- `expo-linear-gradient` - UI gradients
- `@expo/vector-icons` - Icons

---

## Future Enhancements

### Real-Time Updates

Currently uses polling (pull-to-refresh). Future enhancement:

1. WebSocket integration for live updates
2. Push notifications for status changes
3. Automatic ETA recalculation

### Live Map Integration

Add interactive map showing:

- Delivery partner's live location
- Delivery route
- User's delivery address
- ETA-based route visualization

### Order Management

Add capabilities for:

- Cancel order
- Modify delivery address
- Rate delivery partner
- Report issues

---

## Troubleshooting

### Issue: Orders not loading

**Solution:**
1. Verify authentication token is valid
2. Check API URL in `.env`
3. Verify main API service is running
4. Check Redis connection

### Issue: Tracking data outdated

**Solution:**
1. Use pull-to-refresh to invalidate cache
2. Check Redis TTL settings
3. Verify main API is returning latest data

### Issue: 403 Forbidden error

**Solution:**
1. Verify JWT token contains correct user ID
2. Check order ownership (user can only view their own orders)
3. Verify Cognito configuration matches

---

## Support

For issues or questions:

1. Check logs: `heibuddy-ai/logs/`
2. Review error messages in API responses
3. Verify environment configuration
4. Check Redis and main API connectivity

---

## License

Copyright © 2026 HeiBuddy. All rights reserved.
