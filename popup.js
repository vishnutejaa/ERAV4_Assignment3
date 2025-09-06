// Popup JavaScript for Article Summarizer Chrome Extension
// Handles UI interactions and communicates with background script

class PopupManager {
    constructor() {
        this.init();
    }

    init() {
        // Load saved settings
        this.loadSettings();
        
        // Get current tab info
        this.getCurrentTabInfo();
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Load recent summaries
        this.loadRecentSummaries();
    }

    async loadSettings() {
        // Load API key from storage
        const apiKey = await this.getStorageValue('geminiApiKey');
        if (apiKey) {
            document.getElementById('apiKey').value = apiKey;
        }

        // Load email from storage
        const email = await this.getStorageValue('userEmail');
        if (email) {
            document.getElementById('email').value = email;
        }
    }

    async getCurrentTabInfo() {
        try {
            // Get current active tab
            const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (tabs && tabs.length > 0) {
                const tab = tabs[0];
                if (tab && tab.url && tab.url.startsWith('http')) {
                    // Update page info
                    document.getElementById('pageTitle').textContent = tab.title || 'No title';
                    document.getElementById('pageUrl').textContent = tab.url;
                    
                    // Enable read button if we have API key and email
                    const apiKey = await this.getStorageValue('geminiApiKey');
                    const email = await this.getStorageValue('userEmail');
                    
                    if (apiKey && email) {
                        document.getElementById('readArticle').disabled = false;
                    }
                }
            }
        } catch (error) {
            console.error('Error getting tab info:', error);
            this.showStatus('Error getting tab info', 'error');
        }
    }

    setupEventListeners() {
        // Save API key button
        document.getElementById('saveApiKey').addEventListener('click', () => {
            this.saveApiKey();
        });

        // Save email button
        document.getElementById('saveEmail').addEventListener('click', () => {
            this.saveEmail();
        });

        // Read article button
        document.getElementById('readArticle').addEventListener('click', () => {
            this.readArticle();
        });

        // Enter key support for inputs
        document.getElementById('apiKey').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.saveApiKey();
        });

        document.getElementById('email').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.saveEmail();
        });
    }

    async saveApiKey() {
        const apiKey = document.getElementById('apiKey').value.trim();
        
        if (!apiKey) {
            this.showStatus('Please enter a valid API key', 'error');
            return;
        }

        try {
            await this.setStorageValue('geminiApiKey', apiKey);
            this.showStatus('API key saved successfully!', 'success');
            
            // Check if we can enable read button
            const email = await this.getStorageValue('userEmail');
            if (email) {
                document.getElementById('readArticle').disabled = false;
            }
        } catch (error) {
            console.error('Error saving API key:', error);
            this.showStatus('Error saving API key', 'error');
        }
    }

    async saveEmail() {
        const email = document.getElementById('email').value.trim();
        
        if (!email || !this.isValidEmail(email)) {
            this.showStatus('Please enter a valid email address', 'error');
            return;
        }

        try {
            await this.setStorageValue('userEmail', email);
            this.showStatus('Email saved successfully!', 'success');
            
            // Check if we can enable read button
            const apiKey = await this.getStorageValue('geminiApiKey');
            if (apiKey) {
                document.getElementById('readArticle').disabled = false;
            }
        } catch (error) {
            console.error('Error saving email:', error);
            this.showStatus('Error saving email', 'error');
        }
    }

    async readArticle() {
        try {
            // Check if background script is available
            try {
                console.log('Popup: Checking background script availability...');
                
                // Add timeout to ping request
                const pingPromise = chrome.runtime.sendMessage({ action: 'ping' });
                const timeoutPromise = new Promise((_, reject) => 
                    setTimeout(() => reject(new Error('Ping timeout')), 5000)
                );
                
                const pingResponse = await Promise.race([pingPromise, timeoutPromise]);
                console.log('Popup: Ping response received:', pingResponse);
                
                if (!pingResponse || !pingResponse.success) {
                    throw new Error('Background script ping failed');
                }
                
            } catch (error) {
                console.error('Popup: Background script ping failed:', error);
                this.showStatus('Extension background service not available. Please refresh the extension.', 'error');
                return;
            }
            
            // Get current tab
            const tabs = await chrome.tabs.query({ active: true, currentWindow: true });

            if (!tabs || tabs.length === 0) {
                this.showStatus('No valid page to read', 'error');
                return;
            }
            const tab = tabs[0];

            if (!tab || !tab.url) {
                this.showStatus('No valid page to read', 'error');
                return;
            }

            // Show progress
            this.showProgress(true);
            this.showStatus('Reading article...', 'info');

            // Send message to content script to extract article content
            let response;
            try {
                response = await chrome.tabs.sendMessage(tab.id, {
                    action: 'extractArticle'
                });
            } catch (error) {
                console.error('Error communicating with content script:', error);
                
                // Try to inject the content script manually
                try {
                    await chrome.scripting.executeScript({
                        target: { tabId: tab.id },
                        files: ['content.js']
                    });
                    
                    // Wait a moment for the script to initialize
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    
                    // Try again
                    response = await chrome.tabs.sendMessage(tab.id, {
                        action: 'extractArticle'
                    });
                } catch (injectionError) {
                    console.error('Failed to inject content script:', injectionError);
                    this.showStatus('Failed to access page content. Please try refreshing the page.', 'error');
                    return;
                }
            }

            if (response && response.success) {
                this.showStatus('Article extracted, generating summary...', 'info');
                
                // Send to background script for Gemini API processing
                const summaryResponse = await chrome.runtime.sendMessage({
                    action: 'summarizeArticle',
                    data: {
                        url: tab.url,
                        title: tab.title,
                        content: response.content,
                        email: await this.getStorageValue('userEmail')
                    }
                }).catch(error => {
                    console.error('Error sending message to background script:', error);
                    throw new Error('Failed to communicate with background script: ' + error.message);
                });

                if (summaryResponse && summaryResponse.success) {
                    this.showStatus('Summary sent to email successfully!', 'success');
                    this.loadRecentSummaries(); // Refresh recent summaries
                } else {
                    this.showStatus(summaryResponse?.error || 'Error generating summary', 'error');
                }
            } else {
                this.showStatus('Failed to extract article content', 'error');
            }

        } catch (error) {
            console.error('Error reading article:', error);
            
            // Check if it's a connection error
            if (error.message.includes('Receiving end does not exist') || 
                error.message.includes('Could not establish connection')) {
                this.showStatus('Extension background service not available. Please refresh the extension.', 'error');
            } else {
                this.showStatus('Error reading article: ' + error.message, 'error');
            }
        } finally {
            this.showProgress(false);
        }
    }

    async loadRecentSummaries() {
        try {
            const summaries = await this.getStorageValue('recentSummaries') || [];
            const container = document.getElementById('recentSummaries');
            
            if (summaries.length === 0) {
                container.innerHTML = '<p style="text-align: center; color: #999; font-style: italic;">No summaries yet</p>';
                return;
            }

            container.innerHTML = summaries
                .slice(0, 5) // Show only last 5
                .map(summary => `
                    <div class="summary-item">
                        <h4>${this.escapeHtml(summary.title)}</h4>
                        <p>${this.escapeHtml(summary.url)}</p>
                        <div class="timestamp">${new Date(summary.timestamp).toLocaleString()}</div>
                    </div>
                `)
                .join('');
        } catch (error) {
            console.error('Error loading recent summaries:', error);
        }
    }

    showStatus(message, type = 'info') {
        const statusEl = document.getElementById('status');
        statusEl.textContent = message;
        statusEl.className = `status ${type}`;
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            statusEl.className = 'status hidden';
        }, 5000);
    }

    showProgress(show) {
        const progressEl = document.getElementById('progress');
        progressEl.className = show ? 'progress' : 'progress hidden';
    }

    // Utility methods
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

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

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('Popup: Initializing Article Summarizer popup...');
    new PopupManager();
    console.log('Popup: Article Summarizer popup initialized successfully');
});

