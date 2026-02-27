#!/bin/bash

# ============================================================================
# Order Chat API Test Script
# ============================================================================
# Tests all REST API endpoints for the order chat system
# ============================================================================

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
API_URL="${API_URL:-http://localhost:3002/api/v1}"
ORDER_ID="${ORDER_ID:-ORD-TEST-123}"

echo -e "${BLUE}==================================================${NC}"
echo -e "${BLUE}  Order Chat API Tests${NC}"
echo -e "${BLUE}==================================================${NC}"
echo ""
echo -e "API URL: ${API_URL}"
echo -e "Order ID: ${ORDER_ID}"
echo ""

# Check if JWT token is provided
if [ -z "$JWT_TOKEN" ]; then
  echo -e "${YELLOW}⚠️  JWT_TOKEN environment variable not set${NC}"
  echo ""
  echo "Please set JWT_TOKEN before running tests:"
  echo ""
  echo -e "${BLUE}export JWT_TOKEN=\"your-jwt-token-here\"${NC}"
  echo ""
  echo "To get a token:"
  echo "1. Log in to the mobile app"
  echo "2. Check console logs for access token"
  echo "3. Or use: aws cognito-idp admin-initiate-auth ..."
  echo ""
  exit 1
fi

# Test counter
TESTS_PASSED=0
TESTS_FAILED=0

# Test function
run_test() {
  local test_name="$1"
  local method="$2"
  local endpoint="$3"
  local data="$4"

  echo -e "${YELLOW}Running: ${test_name}${NC}"

  if [ -z "$data" ]; then
    response=$(curl -s -w "\n%{http_code}" -X "$method" "${API_URL}${endpoint}" \
      -H "Authorization: Bearer ${JWT_TOKEN}" \
      -H "Content-Type: application/json")
  else
    response=$(curl -s -w "\n%{http_code}" -X "$method" "${API_URL}${endpoint}" \
      -H "Authorization: Bearer ${JWT_TOKEN}" \
      -H "Content-Type: application/json" \
      -d "$data")
  fi

  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')

  if [ "$http_code" -ge 200 ] && [ "$http_code" -lt 300 ]; then
    echo -e "${GREEN}✓ PASSED${NC} (HTTP $http_code)"
    echo "$body" | jq '.' 2>/dev/null || echo "$body"
    echo ""
    TESTS_PASSED=$((TESTS_PASSED + 1))
  else
    echo -e "${RED}✗ FAILED${NC} (HTTP $http_code)"
    echo "$body" | jq '.' 2>/dev/null || echo "$body"
    echo ""
    TESTS_FAILED=$((TESTS_FAILED + 1))
  fi
}

# ============================================================================
# Test Suite
# ============================================================================

echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
echo -e "${BLUE}Test 1: Health Check${NC}"
echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
run_test "Health Check" "GET" "/health/live" ""

echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
echo -e "${BLUE}Test 2: Get or Create Chat${NC}"
echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
run_test "Get or Create Chat" "GET" "/orders/${ORDER_ID}/chat" ""

echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
echo -e "${BLUE}Test 3: Send Text Message${NC}"
echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
run_test "Send Text Message" "POST" "/orders/${ORDER_ID}/chat/message" \
  '{"message":"Hello from test script!","message_type":"text"}'

echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
echo -e "${BLUE}Test 4: Send Another Message${NC}"
echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
run_test "Send Another Message" "POST" "/orders/${ORDER_ID}/chat/message" \
  '{"message":"I am waiting at the gate.","message_type":"text"}'

echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
echo -e "${BLUE}Test 5: Get Messages (Default Pagination)${NC}"
echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
run_test "Get Messages" "GET" "/orders/${ORDER_ID}/chat/messages?limit=50" ""

echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
echo -e "${BLUE}Test 6: Get Messages (Small Limit)${NC}"
echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
run_test "Get Messages (Limit 2)" "GET" "/orders/${ORDER_ID}/chat/messages?limit=2" ""

echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
echo -e "${BLUE}Test 7: Mark Messages as Read${NC}"
echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
run_test "Mark as Read" "PATCH" "/orders/${ORDER_ID}/chat/read" '{}'

echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
echo -e "${BLUE}Test 8: Validation - Empty Message${NC}"
echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
run_test "Empty Message (Should Fail)" "POST" "/orders/${ORDER_ID}/chat/message" \
  '{"message":"","message_type":"text"}'

echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
echo -e "${BLUE}Test 9: Validation - Invalid Message Type${NC}"
echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
run_test "Invalid Type (Should Fail)" "POST" "/orders/${ORDER_ID}/chat/message" \
  '{"message":"Test","message_type":"invalid"}'

echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
echo -e "${BLUE}Test 10: Get Chat Again (Cache Test)${NC}"
echo -e "${BLUE}──────────────────────────────────────────────────${NC}"
run_test "Get Chat (Cached)" "GET" "/orders/${ORDER_ID}/chat" ""

# ============================================================================
# Results Summary
# ============================================================================

echo ""
echo -e "${BLUE}==================================================${NC}"
echo -e "${BLUE}  Test Results${NC}"
echo -e "${BLUE}==================================================${NC}"
echo ""
echo -e "Total Tests: $((TESTS_PASSED + TESTS_FAILED))"
echo -e "${GREEN}Passed: ${TESTS_PASSED}${NC}"
echo -e "${RED}Failed: ${TESTS_FAILED}${NC}"
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
  echo -e "${GREEN}✓ All tests passed!${NC}"
  exit 0
else
  echo -e "${RED}✗ Some tests failed${NC}"
  exit 1
fi
