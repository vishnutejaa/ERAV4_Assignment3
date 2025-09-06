// Background Service Worker for Article Summarizer Chrome Extension
// Handles Gemini API calls and email sending

class BackgroundService {
    constructor() {
        this.init();
    }

    init() {
        try {
            console.log('Background script: Setting up message listener...');
            
            // Listen for messages from popup and content scripts
            chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
                console.log('Background script: Received message:', request.action);
                
                try {
                    if (request.action === 'ping') {
                        // Simple ping to check if background script is available
                        console.log('Background script: Responding to ping');
                        sendResponse({ success: true, message: 'Background script is available' });
                        return false; // No need to keep message channel open for simple ping
                    }
                    
                    if (request.action === 'summarizeArticle') {
                        console.log('Background script: Processing summarizeArticle request');
                        // Handle the async operation and send response
                        this.handleSummarizeArticle(request.data)
                            .then(result => {
                                console.log('Background script: Sending summarizeArticle response:', result);
                                sendResponse(result);
                            })
                            .catch(error => {
                                console.error('Background script: Error in summarizeArticle:', error);
                                sendResponse({
                                    success: false,
                                    error: error.message || 'Unknown error occurred'
                                });
                            });
                        return true; // Keep message channel open for async response
                    }
                    
                    // Unknown action
                    console.warn('Background script: Unknown action requested:', request.action);
                    sendResponse({ success: false, error: 'Unknown action: ' + request.action });
                    return false;
                    
                } catch (error) {
                    console.error('Background script: Error handling message:', error);
                    sendResponse({ success: false, error: 'Internal error: ' + error.message });
                    return false;
                }
            });
            
            console.log('Background script: Message listener set up successfully');
            
        } catch (error) {
            console.error('Background script: Failed to set up message listener:', error);
        }
    }

    async handleSummarizeArticle(data) {
        try {
            console.log('Background script: Received summarizeArticle request with data:', data);
            
            const { url, title, content, email } = data;
            
            // Validate input
            if (!url || !title || !content || !email) {
                console.error('Background script: Missing required data:', { url: !!url, title: !!title, content: !!content, email: !!email });
                return {
                    success: false,
                    error: 'Missing required data for summarization'
                };
            }

            // Get API key from storage
            const apiKey = await this.getStorageValue('geminiApiKey');
            if (!apiKey) {
                console.error('Background script: No API key found');
                return {
                    success: false,
                    error: 'Gemini API key not found. Please configure it in the extension popup.'
                };
            }

            console.log('Background script: Starting Gemini API call...');
            
            // Generate summary using Gemini API
            const summary = await this.generateSummaryWithGemini(content, title, apiKey);
            
            if (!summary) {
                console.error('Background script: No summary generated from Gemini API');
                return {
                    success: false,
                    error: 'Failed to generate summary with Gemini API'
                };
            }

            console.log('Background script: Summary generated, sending email...');
            
            // Send email with summary
            const emailSent = await this.sendEmailWithSummary(email, title, url, summary);
            
            if (emailSent) {
                // Save to recent summaries
                await this.saveRecentSummary(title, url, summary);
                
                console.log('Background script: Process completed successfully');
                return {
                    success: true,
                    summary: summary
                };
            } else {
                console.error('Background script: Failed to send email');
                return {
                    success: false,
                    error: 'Failed to send email'
                };
            }

        } catch (error) {
            console.error('Background script: Error in handleSummarizeArticle:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async generateSummaryWithGemini(content, title, apiKey) {
        try {
            // Prepare prompt for Gemini API
            const prompt = this.createSummaryPrompt(content, title);
            
            // Call Gemini API with timeout
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
            
            try {
                /*
                // old code
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
                */
                // new code
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{
                                text: prompt
                            }]
                        }],
                        generationConfig: {
                            temperature: 0.3,
                            topK: 40,
                            topP: 0.95,
                            maxOutputTokens: 1000,
                        },
                        safetySettings: [
                            {
                                category: "HARM_CATEGORY_HARASSMENT",
                                threshold: "BLOCK_MEDIUM_AND_ABOVE"
                            },
                            {
                                category: "HARM_CATEGORY_HATE_SPEECH",
                                threshold: "BLOCK_MEDIUM_AND_ABOVE"
                            },
                            {
                                category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                                threshold: "BLOCK_MEDIUM_AND_ABOVE"
                            },
                            {
                                category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                                threshold: "BLOCK_MEDIUM_AND_ABOVE"
                            }
                        ]
                    }),
                    signal: controller.signal
                });
                
                clearTimeout(timeoutId);
                
                if (!response.ok) {
                    let errorMessage = `Gemini API error: ${response.status} ${response.statusText}`;
                    try {
                        const errorData = await response.json();
                        errorMessage = `Gemini API error: ${errorData.error?.message || response.statusText}`;
                    } catch (parseError) {
                        console.error('Could not parse error response:', parseError);
                    }
                    throw new Error(errorMessage);
                }

                const data = await response.json();
                
                /*
                // old code
                if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                    return data.candidates[0].content.parts[0].text;
                } else {
                    throw new Error('Invalid response format from Gemini API');
                }
                */
                // new code
                if (data.candidates && data.candidates.length > 0 && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts.length > 0) {
                    return data.candidates[0].content.parts[0].text;
                } else {
                    // Handle cases where the response is valid but doesn't contain the expected content
                    // This can happen if the content is blocked for safety reasons
                    if (data.promptFeedback && data.promptFeedback.blockReason) {
                        throw new Error(`Content blocked by Gemini API due to: ${data.promptFeedback.blockReason}`);
                    }
                    throw new Error('Invalid response format from Gemini API');
                }
                
            } catch (error) {
                clearTimeout(timeoutId);
                if (error.name === 'AbortError') {
                    throw new Error('Request to Gemini API timed out after 30 seconds');
                }
                throw error;
            }

        } catch (error) {
            console.error('Error calling Gemini API:', error);
            throw error;
        }
    }

    createSummaryPrompt(content, title) {
        return `Please provide a comprehensive summary of the following article. The summary should be well-structured, informative, and suitable for email communication.

Article Title: ${title}

Article Content:
${content}

Please provide a summary that includes:
1. Main topic and key points
2. Important details and insights
3. Key takeaways
4. Overall conclusion

Format the summary in a clear, professional manner that would be appropriate for email communication. Keep it concise but comprehensive (around 200-300 words).`;
    }

    async sendEmailWithSummary(email, title, url, summary) {
        try {
            // Create email content
            const emailContent = this.createEmailContent(title, url, summary);
            const subject = `Article Summary: ${title}`;
            
            // Send email via backend server
            const emailSent = await this.sendEmailViaBackend(email, subject, emailContent);
            
            if (emailSent) {
                console.log('Email sent successfully to:', email);
                return true;
            } else {
                console.error('Failed to send email');
                return false;
            }
            
        } catch (error) {
            console.error('Error sending email:', error);
            return false;
        }
    }

    createEmailContent(title, url, summary) {
        return `
Dear User,

Here's your article summary:

Title: ${title}
URL: ${url}

Summary:
${summary}

---
This summary was generated by the Article Summarizer Chrome Extension.
        `.trim();
    }

    async sendEmailViaBackend(toEmail, subject, content) {
        try {
            // Backend server URL - update this to match your server
            const backendUrl = 'http://localhost:3000/send-email';
            
            const response = await fetch(backendUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    to: toEmail,
                    subject: subject,
                    content: content
                })
            });

            if (!response.ok) {
                throw new Error(`Backend server error: ${response.status} ${response.statusText}`);
            }

            const result = await response.json();
            
            if (result.success) {
                console.log('Email sent via backend:', result.messageId);
                return true;
            } else {
                console.error('Backend email error:', result.error);
                return false;
            }
            
        } catch (error) {
            console.error('Backend communication error:', error);
            
            // Check if it's a connection error (server not running)
            if (error.message.includes('Failed to fetch') || 
                error.message.includes('ERR_CONNECTION_REFUSED')) {
                console.error('Backend server is not running. Please start the server.');
            }
            
            return false;
        }
    }

    async saveRecentSummary(title, url, summary) {
        try {
            const recentSummaries = await this.getStorageValue('recentSummaries') || [];
            
            const newSummary = {
                title: title,
                url: url,
                summary: summary,
                timestamp: Date.now()
            };
            
            // Add new summary to the beginning
            recentSummaries.unshift(newSummary);
            
            // Keep only the last 10 summaries
            if (recentSummaries.length > 10) {
                recentSummaries.splice(10);
            }
            
            await this.setStorageValue('recentSummaries', recentSummaries);
            
        } catch (error) {
            console.error('Error saving recent summary:', error);
        }
    }

    // Utility methods for storage
    async getStorageValue(key) {
        return new Promise((resolve) => {
            chrome.storage.local.get([key], (result) => {
                resolve(result[key]);
            });
        });
    }

    async setStorageValue(key, value) {
        return new Promise((resolve) => {
            chrome.storage.local.set({ [key]: value }, resolve);
        });
    }
}

// Service worker activation event
self.addEventListener('activate', (event) => {
    console.log('Background script: Service worker activated');
    event.waitUntil(self.clients.claim());
});

// Service worker installation event
self.addEventListener('install', (event) => {
    console.log('Background script: Service worker installed');
    event.waitUntil(self.skipWaiting());
});

// Initialize the background service with error handling
try {
    console.log('Background script: Initializing Article Summarizer extension...');
    
    // Check if chrome.runtime is available
    if (typeof chrome !== 'undefined' && chrome.runtime) {
        console.log('Background script: Chrome runtime is available');
        
        // Initialize the service
        const backgroundService = new BackgroundService();
        console.log('Background script: Article Summarizer extension initialized successfully');
        
        // Keep a reference to prevent garbage collection
        self.backgroundService = backgroundService;
        
    } else {
        console.error('Background script: Chrome runtime is not available');
    }
} catch (error) {
    console.error('Background script: Failed to initialize:', error);
}

