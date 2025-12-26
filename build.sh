#!/bin/bash
set -e

echo "🦊 Building Inochi2D Demo (Manual WASM Build)"
echo "=============================================="
echo ""

# Check for wasm-bindgen-cli
if ! command -v wasm-bindgen &> /dev/null; then
    echo "📦 Installing wasm-bindgen-cli..."
    cargo install wasm-bindgen-cli
fi

# Build WASM (lib only, skip bins)
echo "🔨 Compiling Rust to WASM..."
cargo build --lib --target wasm32-unknown-unknown --release

# Generate JS bindings
echo "🔗 Generating JS bindings..."
wasm-bindgen target/wasm32-unknown-unknown/release/inochi_fox_demo.wasm \
    --out-dir dist \
    --target web \
    --no-typescript

# Create dist directory structure
echo "📁 Setting up dist directory..."
mkdir -p dist/model

# Copy HTML
cp index.html dist/

# Copy model if it exists
if [ -f "model/fox_girl.inp" ]; then
    cp model/fox_girl.inp dist/model/
    echo "✅ Model copied"
else
    echo "⚠️  Warning: model/fox_girl.inp not found"
fi

echo ""
echo "✅ Build complete!"
echo "📂 Output: dist/"
echo ""
echo "To run locally:"
echo "  cd dist && python3 -m http.server 8080"
echo "  Then open http://localhost:8080"
echo ""
