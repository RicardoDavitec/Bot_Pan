#!/usr/bin/env bash
set -e

# Simple smoke tests for remote endpoints (expects curl + jq)
API_BASE=${API_BASE:-"https://api-panico.franca.sp.gov.br"}

echo "Using API base: $API_BASE"

echo "Check /users (HEAD)"
curl -I "$API_BASE/users" || true

echo "Check /devices (HEAD)"
curl -I "$API_BASE/devices" || true

echo "Check /panic-logs (HEAD)"
curl -I "$API_BASE/panic-logs" || true

echo "Optional: create demo user (if API allows unauth POST)"
# Uncomment and adapt if allowed by API
# curl -s -X POST "$API_BASE/users" -H "Content-Type: application/json" -d '{"name":"Smoke User","cpf":"00000000000","phone":"+5511999999999"}' | jq . || true

echo "Smoke tests done."