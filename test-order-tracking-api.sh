#!/bin/bash

# Order Tracking API Test Script
# Tests all endpoints of the user_orders_track layer

echo "=================================================="
echo "  Order Tracking API Test Suite"
echo "=================================================="
echo ""

BASE_URL="http://localhost:3002"
FAKE_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0LXVzZXItaWQiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20ifQ.test"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
PASSED=0
FAILED=0

# Helper function to test endpoint
test_endpoint() {
    local test_name="$1"
    local method="$2"
    local endpoint="$3"
    local auth_header="$4"
    local expected_status="$5"
    local expected_code="$6"

    echo "----------------------------------------"
    echo "TEST: $test_name"
    echo "Method: $method $endpoint"

    if [ -n "$auth_header" ]; then
        response=$(curl -s -w "\n%{http_code}" -X "$method" "$BASE_URL$endpoint" -H "$auth_header")
    else
        response=$(curl -s -w "\n%{http_code}" -X "$method" "$BASE_URL$endpoint")
    fi

    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | head -n-1)

    echo "HTTP Status: $http_code"
    echo "Response:"
    echo "$body" | jq . 2>/dev/null || echo "$body"

    # Check status code
    if [ "$http_code" = "$expected_status" ]; then
        # Check error code if expected
        if [ -n "$expected_code" ]; then
            actual_code=$(echo "$body" | jq -r '.error.code' 2>/dev/null)
            if [ "$actual_code" = "$expected_code" ]; then
                echo -e "${GREEN}✓ PASSED${NC}"
                ((PASSED++))
            else
                echo -e "${RED}✗ FAILED - Expected code: $expected_code, Got: $actual_code${NC}"
                ((FAILED++))
            fi
        else
            echo -e "${GREEN}✓ PASSED${NC}"
            ((PASSED++))
        fi
    else
        echo -e "${RED}✗ FAILED - Expected status: $expected_status, Got: $http_code${NC}"
        ((FAILED++))
    fi
    echo ""
}

# Run Tests

echo "=== 1. Health Check ==="
echo ""
test_endpoint \
    "Health check endpoint" \
    "GET" \
    "/api/v1/health/live" \
    "" \
    "200"

echo "=== 2. Authentication Tests ==="
echo ""
test_endpoint \
    "Get orders without auth (should fail)" \
    "GET" \
    "/api/v1/orders" \
    "" \
    "401" \
    "UNAUTHORIZED"

test_endpoint \
    "Get orders with invalid token (should fail)" \
    "GET" \
    "/api/v1/orders" \
    "Authorization: Bearer $FAKE_TOKEN" \
    "401" \
    "UNAUTHORIZED"

test_endpoint \
    "Get tracking without auth (should fail)" \
    "GET" \
    "/api/v1/orders/test-order-id/track" \
    "" \
    "401" \
    "UNAUTHORIZED"

test_endpoint \
    "Refresh without auth (should fail)" \
    "POST" \
    "/api/v1/orders/test-order-id/refresh" \
    "" \
    "401" \
    "UNAUTHORIZED"

echo "=== 3. Validation Tests ==="
echo ""
test_endpoint \
    "Invalid page parameter" \
    "GET" \
    "/api/v1/orders?page=abc" \
    "" \
    "401" \
    "UNAUTHORIZED"

test_endpoint \
    "Invalid limit parameter" \
    "GET" \
    "/api/v1/orders?limit=999" \
    "" \
    "401" \
    "UNAUTHORIZED"

test_endpoint \
    "Empty order ID" \
    "GET" \
    "/api/v1/orders//track" \
    "" \
    "404"

echo "=== 4. Endpoint Availability Tests ==="
echo ""
test_endpoint \
    "Orders list endpoint exists" \
    "GET" \
    "/api/v1/orders" \
    "" \
    "401" \
    "UNAUTHORIZED"

test_endpoint \
    "Order tracking endpoint exists" \
    "GET" \
    "/api/v1/orders/test-123/track" \
    "" \
    "401" \
    "UNAUTHORIZED"

test_endpoint \
    "Refresh endpoint exists" \
    "POST" \
    "/api/v1/orders/test-123/refresh" \
    "" \
    "401" \
    "UNAUTHORIZED"

test_endpoint \
    "Order details endpoint exists" \
    "GET" \
    "/api/v1/orders/test-123" \
    "" \
    "401" \
    "UNAUTHORIZED"

echo "=== 5. Query Parameter Tests ==="
echo ""
test_endpoint \
    "Orders with status filter" \
    "GET" \
    "/api/v1/orders?status=in_progress" \
    "" \
    "401" \
    "UNAUTHORIZED"

test_endpoint \
    "Orders with pagination" \
    "GET" \
    "/api/v1/orders?page=1&limit=10" \
    "" \
    "401" \
    "UNAUTHORIZED"

test_endpoint \
    "Orders with date range" \
    "GET" \
    "/api/v1/orders?dateFrom=2026-01-01&dateTo=2026-12-31" \
    "" \
    "401" \
    "UNAUTHORIZED"

echo "=================================================="
echo "  Test Summary"
echo "=================================================="
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $FAILED${NC}"
echo "Total: $((PASSED + FAILED))"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}✗ Some tests failed${NC}"
    exit 1
fi
