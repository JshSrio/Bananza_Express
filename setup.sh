#!/bin/bash

# FILLÉT Setup Script
# This script helps you set up and run the FILLÉT delivery system

echo "🍽️  FILLÉT - Elevated. Delivered."
echo "=================================="
echo ""

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed."
    echo "   Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"

# Check for pnpm
if ! command -v pnpm &> /dev/null; then
    echo "⚠️  pnpm is not installed."
    echo "   Installing pnpm globally..."
    npm install -g pnpm
fi

echo "✅ pnpm found: $(pnpm --version)"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
pnpm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully!"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "=================================="
echo "✅ Setup complete!"
echo ""
echo "To start the development server:"
echo "  pnpm dev"
echo ""
echo "To build for production:"
echo "  pnpm run build"
echo ""
echo "To run the admin system:"
echo "  cd admin-system && python admin.py"
echo ""
echo "📖 For more details, read DEPLOYMENT.md"
echo "=================================="
