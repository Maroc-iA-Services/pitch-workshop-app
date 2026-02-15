@echo off
REM Build script: bundles frontend + backend into a single deployable app
REM Usage: build.bat

echo === Building Frontend ===
cd frontend
call npm ci
call npm run build
cd ..

echo === Copying frontend build to backend ===
if exist backend\frontend_dist rmdir /s /q backend\frontend_dist
xcopy /E /I /Y frontend\dist backend\frontend_dist

echo === Done! ===
echo To run locally:  cd backend ^&^& python -m uvicorn main:app --port 8000
echo App will be at:  http://localhost:8000
