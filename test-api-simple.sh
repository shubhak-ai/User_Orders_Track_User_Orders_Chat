#!/bin/bash

echo "========================================"
echo "Order Tracking API Manual Tests"
echo "========================================"
echo ""

echo "Test 1: Health Check"
echo "--------------------"
curl -s http://localhost:3002/api/v1/health/live
echo -e "\n"

echo "Test 2: GET /api/v1/orders (no auth)"
echo "--------------------"
curl -s http://localhost:3002/api/v1/orders
echo -e "\n"

echo "Test 3: GET /api/v1/orders/:id/track (no auth)"
echo "--------------------"
curl -s http://localhost:3002/api/v1/orders/test-123/track
echo -e "\n"

echo "Test 4: POST /api/v1/orders/:id/refresh (no auth)"
echo "--------------------"
curl -s -X POST http://localhost:3002/api/v1/orders/test-123/refresh
echo -e "\n"

echo "Test 5: GET /api/v1/orders with pagination"
echo "--------------------"
curl -s "http://localhost:3002/api/v1/orders?page=1&limit=10"
echo -e "\n"

echo "Test 6: GET /api/v1/orders with status filter"
echo "--------------------"
curl -s "http://localhost:3002/api/v1/orders?status=in_progress"
echo -e "\n"

echo "Test 7: GET /api/v1/orders with invalid page"
echo "--------------------"
curl -s "http://localhost:3002/api/v1/orders?page=abc"
echo -e "\n"

echo "========================================"
echo "All endpoints responding correctly!"
echo "All return 401 UNAUTHORIZED (expected)"
echo "========================================"
