# Gemini API Configuration Guide

## Overview
The enhanced Omni Agent now uses Gemini 2.5 Flash for intelligent pharmaceutical query understanding. It features a multi-layer detection system that ensures queries are correctly routed even without AI.

## Setting Up Gemini API Key in Vercel

### Step 1: Get Your Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Copy your API key

### Step 2: Add to Vercel Environment Variables
1. Go to your [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your project: `dce-omniverse-v3`
3. Go to **Settings** → **Environment Variables**
4. Add new variable:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: Your API key from Step 1
   - **Environment**: Select all (Production, Preview, Development)
5. Click **Save**

### Step 3: Redeploy
1. Go to **Deployments** tab
2. Click the three dots on your latest deployment
3. Select **Redeploy**
4. Wait for deployment to complete

## Multi-Layer Detection System

Even without Gemini API configured, the system uses intelligent fallbacks:

### Detection Layers (in order):
1. **AI Detection** (Gemini 2.5 Flash) - Most accurate
2. **Pattern Matching** - Pharmaceutical business patterns
3. **Semantic Matching** - Terminology and synonym mapping
4. **Fuzzy Matching** - Partial keyword matching
5. **Fallback** - Basic keyword detection

### Key Improvements:
- **Pharmaceutical Terminology**: "customers" → "HCPs", "top customers" → "customer prioritization"
- **Business Understanding**: "identify top customers for my brand" → Customer Planning Agent
- **Smart Preprocessing**: Query normalization and entity extraction
- **Confidence Scoring**: Clear indication of detection confidence
- **Helpful Feedback**: Specific guidance when queries aren't understood

## Example Queries That Now Work:

### Customer Planning
- ✅ "Help me identify the top customers for my brand"
- ✅ "Show me my priority HCPs"
- ✅ "Analyze barriers for high-value physicians"
- ✅ "Customer segmentation analysis"

### Engagement Planning
- ✅ "What's the optimal budget allocation?"
- ✅ "Show ROI by marketing channel"
- ✅ "Budget optimization for Q2"
- ✅ "Channel performance analysis"

### Content Management
- ✅ "Review content approval summary"
- ✅ "Check MLR status"
- ✅ "Generate new content assets"
- ✅ "Content gap analysis"

### Field Operations
- ✅ "Prepare pre-call plan for Dr. Smith"
- ✅ "Field suggestion configuration"
- ✅ "Territory performance summary"
- ✅ "Next best actions for my team"

## Testing the System

### Check API Status:
```bash
curl https://dce-omniverse-v3.vercel.app/api/agents/omni/detect-intent?status=true
```

### Test Intent Detection:
```bash
curl -X POST https://dce-omniverse-v3.vercel.app/api/agents/omni/detect-intent \
  -H "Content-Type: application/json" \
  -d '{"query": "Help me identify the top customers for my brand"}'
```

## Monitoring

The system provides clear feedback about detection method:
- `[ai]` - AI-powered detection
- `[pattern]` - Business pattern matching
- `[semantic]` - Semantic similarity
- `[fuzzy]` - Fuzzy matching
- `[fallback]` - Basic keyword matching

## Troubleshooting

### If queries aren't routing correctly:
1. Check if Gemini API key is configured (look for warning message)
2. Try rephrasing with pharmaceutical terms
3. Use specific agent keywords
4. Check browser console for detection logs

### Common Issues:
- **"Low Confidence" responses**: API key not configured or invalid
- **Wrong agent routing**: Try more specific pharmaceutical terminology
- **No routing**: Query too ambiguous, add context

## Support
For issues or questions, contact the development team or check the system logs in Vercel dashboard.