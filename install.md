# Quick Installation Guide

## Step 1: Create Icons
1. Open `create_icons.html` in your browser
2. Customize colors if desired
3. Click "Generate Icons"
4. Download all three icon sizes
5. Rename them to `icon16.png`, `icon48.png`, and `icon128.png`
6. Replace the placeholder files in the `icons/` folder

## Step 2: Get Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Create a new API key
4. Copy the key (you'll need it in step 4)

## Step 3: Install Extension
1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the folder containing this extension
5. The extension should now appear in your extensions list

## Step 4: Configure Extension
1. Click the extension icon in your toolbar
2. Enter your Gemini API key and click "Save"
3. Enter your email address and click "Save"
4. You're ready to use it!

## Step 5: Test the Extension
1. Go to any article website (e.g., news site, blog)
2. Click the extension icon
3. Click "Read & Summarize Article"
4. Check your email for the summary

## Troubleshooting
- If icons don't appear, make sure you replaced the placeholder files
- If you get API errors, verify your Gemini API key is correct
- Check the browser console (F12) for any error messages
- Make sure the extension has permission to access the current website

## File Structure After Installation
```
ERAV4/
├── manifest.json
├── popup.html
├── popup.css
├── popup.js
├── content.js
├── background.js
├── icons/
│   ├── icon16.png    ← Your actual PNG file
│   ├── icon48.png    ← Your actual PNG file
│   └── icon128.png   ← Your actual PNG file
├── create_icons.html
├── install.md
└── README.md
```

## Next Steps
- Read the full README.md for detailed information
- Customize the extension appearance in `popup.css`
- Modify functionality in `popup.js` or `content.js`
- Add real email integration in `background.js`
