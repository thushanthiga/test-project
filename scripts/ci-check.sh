#!/bin/bash
set -e

echo "Running Backend Lints..."
cd backend
python3 -m black . --check
python3 -m flake8 .
python3 -m mypy .

echo "Running Frontend Lints..."
cd ../frontend
npm run build
npm run tauri -- build --no-bundle # Dry run build check
