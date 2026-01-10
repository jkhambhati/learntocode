# Structural Heart Research Setup Guide

## Prerequisites

✅ Python 3.11+ installed
✅ Required packages installed:
- `anthropic` (v0.75.0)
- `schedule` (v1.2.2)

## API Key Setup

You need an Anthropic API key to run this research system.

### Option 1: Using .env file (Recommended)

1. **Create a .env file:**
   ```bash
   cp .env.example .env
   ```

2. **Edit the .env file and add your API key:**
   ```bash
   nano .env
   ```

   Replace `your_api_key_here` with your actual Anthropic API key:
   ```
   ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxxx
   ```

3. **Run using the helper script:**
   ```bash
   ./run_research.sh
   ```

### Option 2: Export environment variable directly

```bash
export ANTHROPIC_API_KEY="sk-ant-xxxxxxxxxxxxxxxxxxxxx"
python3 structural_heart_research.py
```

### Option 3: Set for single command

```bash
ANTHROPIC_API_KEY="sk-ant-xxxxxxxxxxxxxxxxxxxxx" python3 structural_heart_research.py
```

## Getting an API Key

If you don't have an Anthropic API key:

1. Go to: https://console.anthropic.com/
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key (it starts with `sk-ant-`)

## Running the Research System

The script has multiple execution options:

### Option 1: Single Domain Innovation (Default)
Analyzes TAVR conduction abnormalities and generates innovations.

```bash
./run_research.sh
```

### Other Options (in the script)

Edit `structural_heart_research.py` to uncomment other options:

- **Option 2:** Complete TAVR Innovation Suite (6 challenges)
- **Option 3:** Alternative Access Innovation Lab
- **Option 4:** Leaflet Modification Innovation Lab
- **Option 5:** Mitral Intervention Innovation Suite
- **Option 6:** Tricuspid Intervention Innovation Suite
- **Option 7:** Complete Innovation Program (⚠️ 30-60+ minutes, many API calls)

## Output Files

The system generates:

- **JSON reports:** Detailed innovation data with all research findings
- **HTML presentations:** Visual summaries for easy review

Example files:
```
TAVR_reducing_conduction_abnormalities_and_pacemaker_requirement_20260110_143022.json
innovation_presentation_TAVR_20260110.html
```

## Cost Considerations

- The default Option 1 makes ~30-40 API calls
- Full innovation suites make hundreds of API calls
- Monitor your API usage at: https://console.anthropic.com/

## Troubleshooting

### "API key is NOT set"
- Make sure your .env file exists and contains the API key
- Check that there are no extra spaces in the .env file
- Verify the key starts with `sk-ant-`

### Import errors
- Reinstall packages: `pip install anthropic schedule`

### Permission denied for run_research.sh
- Make it executable: `chmod +x run_research.sh`

## Support

For issues with:
- **Anthropic API:** https://docs.anthropic.com/
- **This script:** Check the comments in structural_heart_research.py
