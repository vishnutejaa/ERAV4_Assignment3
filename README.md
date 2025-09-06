# Article Summarizer Chrome Extension

A Chrome extension that reads articles from web pages and sends email summaries using the Google Gemini API.

## Features

- **Smart Article Extraction**: Uses multiple methods to extract article content from web pages
- **AI-Powered Summaries**: Generates comprehensive summaries using Google's Gemini API
- **Email Integration**: Sends summaries directly to your email address
- **Modern UI**: Clean, responsive interface with progress indicators
- **Recent Summaries**: Tracks your summarization history
- **Cross-Platform**: Works on any website with article content

## Prerequisites

1. **Google Gemini API Key**: You'll need a Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. **Chrome Browser**: This extension works with Chrome and other Chromium-based browsers
3. **Valid Email Address**: For receiving article summaries

## Installation

### Method 1: Load Unpacked Extension (Recommended for Development)

1. **Download/Clone this repository** to your local machine
2. **Open Chrome** and navigate to `chrome://extensions/`
3. **Enable Developer Mode** by toggling the switch in the top right corner
4. **Click "Load unpacked"** and select the folder containing this extension
5. **Pin the extension** to your toolbar for easy access

### Method 2: Create Icons (Required)

Before loading the extension, you need to create icon files:

1. **Create PNG icons** in the following sizes:
   - `icons/icon16.png` (16x16 pixels)
   - `icons/icon48.png` (48x48 pixels)
   - `icons/icon128.png` (128x128 pixels)

2. **Replace the placeholder files** in the `icons/` directory with your actual PNG icons

You can use any image editor like:
- [Canva](https://canva.com) (free online)
- [GIMP](https://gimp.org) (free desktop)
- [Figma](https://figma.com) (free online)
- Or any icon generator service

## Configuration

1. **Click the extension icon** in your Chrome toolbar
2. **Enter your Gemini API key** and click "Save"
3. **Enter your email address** and click "Save"
4. **The extension is now ready to use!**

## Usage

1. **Navigate to any article** you want to summarize
2. **Click the extension icon** in your toolbar
3. **Click "Read & Summarize Article"**
4. **Wait for processing** - the extension will:
   - Extract article content from the page
   - Generate a summary using Gemini AI
   - Send the summary to your email
5. **View recent summaries** in the extension popup

## How It Works

### Article Extraction
The extension uses multiple intelligent methods to extract article content:

1. **CSS Selectors**: Looks for common article content selectors
2. **Readability Algorithm**: Implements a simplified Readability-like algorithm
3. **Main Content Detection**: Identifies the main content area
4. **Fallback Methods**: Uses body text as a last resort

### AI Summarization
- **Gemini API Integration**: Uses Google's latest AI model for high-quality summaries
- **Structured Prompts**: Carefully crafted prompts for consistent, professional summaries
- **Content Optimization**: Automatically trims content to fit API limits

### Email Delivery
- **Summary Format**: Professional, structured summaries suitable for email
- **Metadata Included**: Article title, URL, and timestamp
- **Recent History**: Tracks your summarization activity

## File Structure

```
article-summarizer/
├── manifest.json          # Extension configuration
├── popup.html            # Main popup interface
├── popup.css             # Popup styling
├── popup.js              # Popup functionality
├── content.js            # Content script for article extraction
├── background.js         # Background service worker
├── icons/                # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md             # This file
```

## API Configuration

### Gemini API Setup

1. **Visit [Google AI Studio](https://makersuite.google.com/app/apikey)**
2. **Sign in with your Google account**
3. **Create a new API key**
4. **Copy the API key** and paste it in the extension
5. **Keep your API key secure** - don't share it publicly

### API Limits and Costs

- **Free Tier**: Google provides free API usage (check current limits)
- **Rate Limiting**: Be mindful of API call frequency
- **Content Limits**: Articles are automatically trimmed to fit API constraints

## Troubleshooting

### Common Issues

1. **"Could not establish connection. Receiving end does not exist."**
   - This is a common Chrome extension communication issue
   - **Solution**: Go to `chrome://extensions/`, find "Article Summarizer", and click the refresh button
   - If that doesn't work, restart Chrome and try again
   - See detailed troubleshooting guide in `TROUBLESHOOTING.md`

2. **"API key not found"**
   - Make sure you've saved your Gemini API key in the extension
   - Check that the key is valid and active

3. **"Failed to extract article content"**
   - Try refreshing the page and trying again
   - Some sites may have anti-scraping measures
   - Check if the page has actual article content

4. **"Error generating summary"**
   - Verify your API key is correct
   - Check your internet connection
   - Ensure the article content isn't too long

5. **Extension not working**
   - Make sure Developer Mode is enabled
   - Try reloading the extension
   - Check Chrome's extension error console

### Recent Fixes (v1.1)

- **Fixed connection errors** between popup and background script
- **Added timeout handling** for Gemini API calls (30 seconds)
- **Improved error handling** and user feedback
- **Added connection health checks** before sending messages
- **Enhanced logging** for better debugging

### Debug Mode

1. **Open Chrome DevTools** (F12)
2. **Go to Console tab**
3. **Click the extension icon** to trigger actions
4. **Look for error messages** in the console

## Security and Privacy

- **Local Storage**: All settings are stored locally in your browser
- **No Data Collection**: The extension doesn't collect or transmit personal data
- **API Key Security**: Your API key is stored locally and never shared
- **Content Privacy**: Article content is only sent to Google's Gemini API for processing

## Customization

### Modifying the Extension

- **Styling**: Edit `popup.css` to change the appearance
- **Functionality**: Modify `popup.js` for different behaviors
- **Extraction**: Customize `content.js` for specific websites
- **API Integration**: Update `background.js` for different AI services

### Adding Email Services

The current version simulates email sending. To add real email functionality:

1. **Gmail API**: Requires OAuth2 setup and user authentication
2. **SendGrid/Mailgun**: Add API keys and integration code
3. **Custom SMTP**: Implement your own email server integration

## Contributing

Feel free to contribute improvements:

1. **Fork the repository**
2. **Create a feature branch**
3. **Make your changes**
4. **Submit a pull request**

## License

This project is open source and available under the MIT License.

## Support

If you encounter issues:

1. **Check the troubleshooting section** above
2. **Review the console logs** for error messages
3. **Create an issue** in the repository
4. **Check Chrome's extension documentation**

## Updates

To update the extension:

1. **Download the latest version**
2. **Remove the old extension** from Chrome
3. **Load the new version** using "Load unpacked"
4. **Your settings will be preserved** in local storage

---

**Note**: This extension is for educational and personal use. Please respect website terms of service and API usage limits.
