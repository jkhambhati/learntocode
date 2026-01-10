#!/bin/bash
# Helper script to run the structural heart research with environment variables

# Check if .env file exists
if [ -f .env ]; then
    echo "Loading environment variables from .env file..."
    export $(cat .env | grep -v '^#' | xargs)
else
    echo "❌ No .env file found!"
    echo ""
    echo "Please create a .env file with your ANTHROPIC_API_KEY:"
    echo "  1. Copy .env.example to .env"
    echo "  2. Edit .env and add your API key"
    echo ""
    echo "Example:"
    echo "  cp .env.example .env"
    echo "  nano .env  # or use your preferred editor"
    exit 1
fi

# Check if API key is set
if [ -z "$ANTHROPIC_API_KEY" ]; then
    echo "❌ ANTHROPIC_API_KEY is not set in .env file"
    exit 1
fi

echo "✅ API key loaded successfully"
echo "🚀 Running structural heart research..."
echo ""

# Run the Python script
python3 structural_heart_research.py
