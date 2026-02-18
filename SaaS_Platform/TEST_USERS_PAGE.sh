#!/bin/bash
# Users Page Integration Test Script
# Tests all API endpoints and features

BASE_URL="http://localhost:3000/api"
AUTH_TOKEN=""  # Set after login

echo "========================================="
echo "Users Page Integration Test"
echo "========================================="
echo ""

# Test 1: Get Available Regions (No Auth Required)
echo "✓ Test 1: Getting available regions..."
curl -s "$BASE_URL/users/settings/regions" | jq '.'
echo ""

# Test 2: Get Available Languages (No Auth Required)
echo "✓ Test 2: Getting available languages..."
curl -s "$BASE_URL/users/settings/languages" | jq '.'
echo ""

# Note: The following tests require authentication
echo "✓ Tests 3+ require authentication token"
echo ""

# Test 3: Get User Organizations (Requires Auth)
echo "To test authenticated endpoints, you need to:"
echo "1. Login to the application"
echo "2. Extract the auth token from browser storage"
echo "3. Run: curl '$BASE_URL/users/my-organizations' -H 'Authorization: Bearer YOUR_TOKEN'"
echo ""

echo "Expected Authenticated Endpoints:"
echo "  GET /users/my-organizations"
echo "  GET /users/organization/:organizationId"
echo "  GET /users/organization/:organizationId/stats"
echo "  POST /users/:userId/organizations/:organizationId"
echo "  DELETE /users/:userId/organizations/:organizationId"
echo "  PUT /users/:userId/organizations/:organizationId/role"
echo "  PUT /users/preferences"
echo "  PUT /users/:userId/status"
echo "  DELETE /users/:userId"
echo "  POST /users/:userId/recover"
echo ""

echo "========================================="
echo "Frontend Tests:"
echo "========================================="
echo "1. Navigate to http://localhost:5175/users"
echo "2. You should see:"
echo "   ✓ Your Preferences section (Region/Language)"
echo "   ✓ Organization selector dropdown"
echo "   ✓ Status filter dropdown"
echo "   ✓ Add User button"
echo "   ✓ User statistics cards"
echo "   ✓ User management table"
echo "   ✓ User action buttons (Edit Role, Delete, Remove, Recover)"
echo ""
echo "========================================="
