#!/bin/bash
# Build script: bundles frontend + backend into a single deployable app
# Usage: bash build.sh

set -e

echo "=== Building Frontend ==="
cd frontend
npm ci
npm run build
cd ..

echo "=== Copying frontend build to backend ==="
rm -rf backend/frontend_dist
cp -r frontend/dist backend/frontend_dist

echo "=== Done! ==="
echo "To run locally:  cd backend && uvicorn main:app --port 8000"
echo "App will be at:  http://localhost:8000"
