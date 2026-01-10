#!/usr/bin/env python3
"""
Simple test script to verify your Anthropic API setup
Run this before executing the full research system
"""

import os
import sys

def test_setup():
    print("=" * 60)
    print("🧪 Testing Structural Heart Research Setup")
    print("=" * 60)
    print()

    # Check Python version
    print("✓ Checking Python version...")
    if sys.version_info < (3, 7):
        print("  ❌ Python 3.7+ required")
        return False
    print(f"  ✅ Python {sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}")
    print()

    # Check for required packages
    print("✓ Checking required packages...")
    try:
        import anthropic
        print(f"  ✅ anthropic (v{anthropic.__version__})")
    except ImportError:
        print("  ❌ anthropic not installed")
        print("     Install: pip install anthropic")
        return False

    try:
        import schedule
        print(f"  ✅ schedule installed")
    except ImportError:
        print("  ❌ schedule not installed")
        print("     Install: pip install schedule")
        return False
    print()

    # Check for API key
    print("✓ Checking API key...")
    api_key = os.environ.get("ANTHROPIC_API_KEY")

    if not api_key:
        print("  ❌ ANTHROPIC_API_KEY not set")
        print()
        print("  Setup instructions:")
        print("  1. Create .env file: cp .env.example .env")
        print("  2. Edit .env and add your API key")
        print("  3. Run: ./run_research.sh")
        print()
        print("  Or export directly:")
        print('  export ANTHROPIC_API_KEY="sk-ant-your-key-here"')
        return False

    if not api_key.startswith("sk-ant-"):
        print("  ⚠️  API key doesn't look right (should start with 'sk-ant-')")
        return False

    print(f"  ✅ API key found (starts with: {api_key[:15]}...)")
    print()

    # Test API connection
    print("✓ Testing API connection...")
    try:
        client = anthropic.Anthropic(api_key=api_key)

        # Make a simple test request
        response = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=100,
            messages=[{
                "role": "user",
                "content": "Reply with just 'OK' if you can read this."
            }]
        )

        print("  ✅ API connection successful!")
        print(f"  Response: {response.content[0].text}")
        print()

    except anthropic.AuthenticationError:
        print("  ❌ Authentication failed - check your API key")
        return False
    except anthropic.APIError as e:
        print(f"  ❌ API error: {e}")
        return False
    except Exception as e:
        print(f"  ❌ Unexpected error: {e}")
        return False

    # All checks passed
    print("=" * 60)
    print("✅ All checks passed! Your setup is ready.")
    print("=" * 60)
    print()
    print("Next steps:")
    print("1. Run the research system:")
    print("   ./run_research.sh")
    print()
    print("2. Or run directly:")
    print("   python3 structural_heart_research.py")
    print()
    print("3. See SETUP.md for more options")
    print()

    return True

if __name__ == "__main__":
    success = test_setup()
    sys.exit(0 if success else 1)
