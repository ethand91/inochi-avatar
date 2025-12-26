#!/bin/bash
set -e

echo "🦊 Building and serving Inochi2D Demo"
echo "======================================"
echo ""

# Build if dist doesn't exist
if [ ! -d "dist" ] || [ ! -f "dist/inochi_fox_demo.js" ]; then
    ./build.sh
fi

echo "🌐 Starting local server..."
echo "   URL: http://localhost:8080"
echo "   Press Ctrl+C to stop"
echo ""

cd dist
python3 -m http.server 8080
