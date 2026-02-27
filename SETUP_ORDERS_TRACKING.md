# Quick Setup Guide: User Orders Tracking

## 🚀 Quick Start (5 Minutes)

### Backend Setup

```bash
# 1. Navigate to backend
cd heibuddy-ai

# 2. Start Redis (if not already running)
docker compose up -d redis

# 3. Start the server
npm run dev

# ✅ Server should start on http://localhost:3002
```

### Frontend Setup

```bash
# 1. Navigate to frontend
cd heibuddy/HeiBuddy

# 2. Verify .env has API_URL
cat .env | grep EXPO_PUBLIC_API_URL
# Should show: EXPO_PUBLIC_API_URL=http://10.0.2.2:3002

# 3. Start Expo
npm start

# 4. Run on Android
# Press 'a' in terminal

# ✅ App should launch with orders tracking enabled
```

---

## 🧪 Quick Test

### Test Backend API

```bash
# 1. Get auth token (from your app or Postman)
TOKEN="your-jwt-token-here"

# 2. Test orders endpoint
curl -X GET "http://localhost:3002/api/v1/orders" \
  -H "Authorization: Bearer $TOKEN"

# Expected: 200 OK with orders array

# 3. Test tracking endpoint (replace with real order ID)
curl -X GET "http://localhost:3002/api/v1/orders/ORDER_ID/track" \
  -H "Authorization: Bearer $TOKEN"

# Expected: 200 OK with tracking details
```

### Test Frontend

1. Open app
2. Navigate to Orders tab
3. You should see orders list (or empty state)
4. Tap on any order
5. You should see tracking screen with timeline

---

## 📂 What Was Added

### Backend Files (New)

```
heibuddy-ai/src/
├── routes/order-tracking.routes.ts       # API endpoints
├── services/order-tracking.service.ts    # Business logic
└── shared/types/order.types.ts           # TypeScript types
```

### Frontend Files (New)

```
heibuddy/HeiBuddy/
├── app/order-tracking.tsx                # Tracking screen
├── app/orders-list.tsx                   # List screen
└── services/orderTrackingService.ts      # API service
```

### Modified Files

```
heibuddy-ai/src/routes/index.ts           # Added orders route
heibuddy/HeiBuddy/.env                    # Added API_URL
```

---

## 🔌 API Endpoints

| Method | Endpoint                           | Description           |
| ------ | ---------------------------------- | --------------------- |
| GET    | `/api/v1/orders`                   | Get user orders       |
| GET    | `/api/v1/orders/:orderId/track`    | Get tracking info     |
| POST   | `/api/v1/orders/:orderId/refresh`  | Refresh tracking      |

**Base URL:** `http://localhost:3002`

---

## 🎨 UI Screens

### Orders List (`/orders-list`)

- Shows all user orders
- Filter by status (All, Active, Completed, Cancelled)
- Pull to refresh
- Infinite scroll
- Tap order → Go to tracking

### Order Tracking (`/order-tracking?orderId=XXX`)

- Shows order status
- Timeline with progress
- ETA countdown (for active orders)
- Delivery partner info
- Delivery address
- Pull to refresh

---

## 🐛 Troubleshooting

### Backend won't start

```bash
# Check if port 3002 is available
lsof -i :3002

# Check Redis is running
redis-cli ping
# Should return: PONG

# Check logs
tail -f heibuddy-ai/logs/error.log
```

### Frontend can't connect to backend

**Android Emulator:**
```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:3002
```

**iOS Simulator:**
```env
EXPO_PUBLIC_API_URL=http://localhost:3002
```

**Physical Device:**
```env
EXPO_PUBLIC_API_URL=http://YOUR_LAN_IP:3002
# Example: http://192.168.1.100:3002
```

### 401 Unauthorized Error

- Make sure you're logged in
- Check JWT token is valid
- Verify Cognito configuration

### Orders not showing

- Check main API service is running
- Verify database has order data
- Check backend logs for errors

---

## 📖 Full Documentation

For complete documentation, see:

- **[USER_ORDERS_TRACK.md](heibuddy-ai/docs/USER_ORDERS_TRACK.md)** - API documentation
- **[USER_ORDERS_TRACK_IMPLEMENTATION.md](USER_ORDERS_TRACK_IMPLEMENTATION.md)** - Implementation details

---

## ✅ Verification Checklist

- [ ] Backend starts without errors
- [ ] Redis is connected
- [ ] Can call `/api/v1/orders` with auth token
- [ ] Frontend app launches
- [ ] Can navigate to orders screens
- [ ] Orders list displays (or shows empty state)
- [ ] Can tap order to view tracking
- [ ] Tracking screen shows timeline
- [ ] Pull to refresh works

---

## 🎯 Key Features

✅ View all orders with filtering
✅ Track order status in real-time
✅ Visual timeline with progress
✅ ETA for active deliveries
✅ Delivery partner info
✅ Delivery address display
✅ Pull to refresh
✅ Dark mode support

---

## 📞 Need Help?

1. Check [USER_ORDERS_TRACK.md](heibuddy-ai/docs/USER_ORDERS_TRACK.md) for detailed docs
2. Review backend logs: `heibuddy-ai/logs/`
3. Check existing code patterns in `src/routes/ai.routes.ts`

---

**Ready to test!** 🚀
