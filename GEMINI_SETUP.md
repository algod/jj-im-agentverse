# Gemini API Configuration Guide

## 🚨 **CURRENT ISSUE RESOLUTION**

**Problem**: Your local `.env.local` file contains the placeholder value `your_gemini_api_key_here` instead of your actual Gemini API key.

**Solution**: Update your `.env.local` file with your real API key from Google AI Studio.

## Overview
The enhanced Omni Agent now uses Gemini 2.5 Pro for intelligent pharmaceutical query understanding. It features a multi-layer detection system that ensures queries are correctly routed even without AI.

## Setting Up Gemini API Key

### Step 1: Get Your Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Copy your API key (it should look like: `AIzaSyC...`)

### Step 2: Update Local Environment Variables
1. **Open your `.env.local` file** in your project root
2. **Replace this line:**
   ```
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
3. **With your actual API key:**
   ```
   GEMINI_API_KEY=AIzaSyC...your_actual_key_here
   ```
4. **Save the file**

### Step 3: Add to Vercel Environment Variables
1. Go to your [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your project: `dce-omniverse_v3`
3. Go to **Settings** → **Environment Variables**
4. Add new variable:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: Your API key from Step 1
   - **Environment**: Select all (Production, Preview, Development)
5. Click **Save**

### Step 4: Test the Connection
After updating your `.env.local` file, run this test:
```bash
node scripts/test-gemini.js
```

**Expected Output**: ✅ Gemini API is working correctly!

## 🔧 **Troubleshooting Common Issues**

### Issue 1: "API key is set to placeholder value"
**Cause**: Your `.env.local` file still contains `your_gemini_api_key_here`
**Solution**: Replace with your actual API key from Google AI Studio

### Issue 2: "API_KEY_INVALID" Error
**Cause**: Invalid or expired API key
**Solution**: 
1. Regenerate your API key in Google AI Studio
2. Update both local `.env.local` and Vercel environment variables
3. Redeploy your application

### Issue 3: "QUOTA_EXCEEDED" Error
**Cause**: You've exceeded your Gemini API usage limits
**Solution**: 
1. Check your usage in [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Upgrade your plan if needed
3. Wait for quota reset (usually monthly)

### Issue 4: "PERMISSION_DENIED" Error
**Cause**: API key doesn't have the right permissions
**Solution**: 
1. Check your API key permissions in Google AI Studio
2. Ensure it has access to Gemini models
3. Try regenerating the key

### Issue 5: "UNAVAILABLE" Error
**Cause**: Google AI service is temporarily down
**Solution**: 
1. Check [Google AI Status](https://status.ai.google.dev/)
2. Wait and try again later
3. The system will use fallback detection methods

## 🧪 **Testing Your Setup**

### Quick Test
```bash
node scripts/test-gemini.js
```

### API Endpoint Test
```bash
curl "https://your-vercel-app.vercel.app/api/agents/omni/detect-intent?status=true"
```

### Manual Test in Browser
1. Start your development server: `npm run dev`
2. Go to your chat interface
3. Ask a question like: "Help me identify the top customers for my brand"
4. Check the browser console for Gemini status logs

## 📊 **Expected Behavior After Fix**

### When Gemini is Working:
- ✅ Chat responses are AI-powered and contextual
- ✅ Intent detection shows `[ai]` method
- ✅ Responses are detailed and helpful
- ✅ No "connectivity issues" messages

### Fallback Mode (When Gemini is Unavailable):
- ⚠️ Chat uses pattern matching and business rules
- ⚠️ Intent detection shows `[pattern]`, `[semantic]`, or `[fallback]`
- ⚠️ Responses are basic but functional
- ⚠️ System gracefully handles API failures

## 🔍 **Monitoring and Debugging**

### Check Gemini Status
```bash
# Check if API key is configured
node -e "console.log('GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? 'Set' : 'Not set')"

# Test connection
node scripts/test-gemini.js
```

### Browser Console Logs
Look for these log messages:
- `[Gemini] ✅ API key found`
- `[Gemini] ✅ Fresh GoogleGenerativeAI client created successfully`
- `[Gemini] ✅ Connection test successful`

### Vercel Logs
Check your Vercel deployment logs for:
- Environment variable loading
- API key validation
- Connection test results

## 🚀 **Deployment Checklist**

Before deploying to production:
- [ ] API key is set in Vercel environment variables
- [ ] Local `.env.local` has the correct API key
- [ ] Connection test passes locally
- [ ] All environments (Production, Preview, Development) have the API key

## 📞 **Support**

If you continue to experience issues:

1. **Check the logs**: Run `node scripts/test-gemini.js` and share the output
2. **Verify API key**: Ensure it's correctly copied from Google AI Studio
3. **Check Vercel**: Verify environment variables are set correctly
4. **Test locally**: Ensure it works in development before deploying

## 🔄 **Quick Fix Summary**

1. **Get API key** from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. **Update `.env.local`** with your real API key
3. **Set Vercel environment variable** with the same key
4. **Test locally** with `node scripts/test-gemini.js`
5. **Redeploy** your application

After completing these steps, your Gemini 2.5 Pro integration should work correctly, and you'll see AI-powered responses instead of the "connectivity issues" messages.