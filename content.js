// Content Script for Article Summarizer Chrome Extension
// Extracts article content from web pages using multiple extraction methods

class ArticleExtractor {
    constructor() {
        this.init();
    }

    init() {
        // Listen for messages from popup
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
            if (request.action === 'extractArticle') {
                this.extractArticle().then(sendResponse);
                return true; // Keep message channel open for async response
            }
        });
    }

    async extractArticle() {
        try {
            // Try multiple extraction methods in order of preference
            let content = null;
            let method = '';

            // Method 1: Try to find article content using common selectors
            content = this.extractUsingSelectors();
            if (content) method = 'CSS Selectors';

            // Method 2: Try to extract using Readability algorithm
            if (!content) {
                content = this.extractUsingReadability();
                if (content) method = 'Readability Algorithm';
            }

            // Method 3: Fallback to main content area
            if (!content) {
                content = this.extractMainContent();
                if (content) method = 'Main Content Fallback';
            }

            // Method 4: Last resort - body text
            if (!content) {
                content = this.extractBodyText();
                if (content) method = 'Body Text Fallback';
            }

            if (content) {
                // Clean and process the content
                const cleanedContent = this.cleanContent(content);
                
                console.log(`Article extracted using: ${method}`);
                return {
                    success: true,
                    content: cleanedContent,
                    method: method,
                    length: cleanedContent.length
                };
            } else {
                return {
                    success: false,
                    error: 'Could not extract article content using any method'
                };
            }

        } catch (error) {
            console.error('Error extracting article:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    extractUsingSelectors() {
        // Common selectors for article content
        const selectors = [
            'article',
            '[role="main"]',
            '.post-content',
            '.entry-content',
            '.article-content',
            '.story-content',
            '.content-body',
            '.post-body',
            '.entry-body',
            '.article-body',
            '.story-body',
            '.content-main',
            '.main-content',
            '.post-main',
            '.entry-main',
            '.article-main',
            '.story-main'
        ];

        for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element && this.isValidContent(element)) {
                return element.textContent;
            }
        }

        return null;
    }

    extractUsingReadability() {
        // Simple Readability-like algorithm
        try {
            // Remove unwanted elements
            const unwantedSelectors = [
                'nav', 'header', 'footer', 'aside', 'sidebar',
                '.nav', '.header', '.footer', '.aside', '.sidebar',
                '.navigation', '.menu', '.advertisement', '.ads',
                '.social', '.share', '.comments', '.related',
                'script', 'style', 'noscript', 'iframe'
            ];

            const clone = document.body.cloneNode(true);
            
            // Remove unwanted elements
            unwantedSelectors.forEach(selector => {
                const elements = clone.querySelectorAll(selector);
                elements.forEach(el => el.remove());
            });

            // Find the element with the most text content
            const textElements = clone.querySelectorAll('p, div, section, article');
            let bestElement = null;
            let maxScore = 0;

            textElements.forEach(element => {
                const text = element.textContent.trim();
                if (text.length > 100) { // Minimum content threshold
                    const score = this.calculateReadabilityScore(element);
                    if (score > maxScore) {
                        maxScore = score;
                        bestElement = element;
                    }
                }
            });

            return bestElement ? bestElement.textContent : null;

        } catch (error) {
            console.error('Error in Readability extraction:', error);
            return null;
        }
    }

    extractMainContent() {
        // Try to find main content area
        const mainSelectors = [
            'main',
            '#main',
            '.main',
            '#content',
            '.content',
            '#primary',
            '.primary'
        ];

        for (const selector of mainSelectors) {
            const element = document.querySelector(selector);
            if (element && this.isValidContent(element)) {
                return element.textContent;
            }
        }

        return null;
    }

    extractBodyText() {
        // Last resort: get all text from body, excluding navigation and ads
        const body = document.body;
        if (!body) return null;

        // Remove navigation and ad elements
        const unwantedElements = body.querySelectorAll('nav, header, footer, .nav, .header, .footer, .ad, .ads, .advertisement');
        unwantedElements.forEach(el => el.remove());

        return body.textContent;
    }

    calculateReadabilityScore(element) {
        // Simple scoring algorithm based on text density and structure
        const text = element.textContent.trim();
        const words = text.split(/\s+/).length;
        const sentences = text.split(/[.!?]+/).length;
        const paragraphs = element.querySelectorAll('p').length;
        
        // Score based on text length, sentence structure, and paragraph count
        let score = words * 0.1;
        score += sentences * 0.5;
        score += paragraphs * 0.2;
        
        // Bonus for good text density (not too sparse or dense)
        const textDensity = text.length / element.innerHTML.length;
        if (textDensity > 0.3 && textDensity < 0.8) {
            score += 10;
        }
        
        return score;
    }

    isValidContent(element) {
        if (!element) return false;
        
        const text = element.textContent.trim();
        const minLength = 200; // Minimum content length
        
        // Check if content is too short
        if (text.length < minLength) return false;
        
        // Check if content is mostly links or navigation
        const links = element.querySelectorAll('a');
        const linkTextLength = Array.from(links).reduce((total, link) => total + link.textContent.length, 0);
        const linkRatio = linkTextLength / text.length;
        
        if (linkRatio > 0.5) return false; // Too many links
        
        return true;
    }

    cleanContent(content) {
        if (!content) return '';
        
        // Remove extra whitespace and normalize
        let cleaned = content
            .replace(/\s+/g, ' ') // Replace multiple spaces with single space
            .replace(/\n+/g, '\n') // Replace multiple newlines with single newline
            .trim();
        
        // Remove common unwanted patterns
        cleaned = cleaned
            .replace(/Share this article/g, '')
            .replace(/Follow us on/g, '')
            .replace(/Subscribe to/g, '')
            .replace(/Related articles/g, '')
            .replace(/Read more/g, '')
            .replace(/Continue reading/g, '');
        
        // Limit content length to avoid API limits
        const maxLength = 8000; // Gemini API has token limits
        if (cleaned.length > maxLength) {
            cleaned = cleaned.substring(0, maxLength) + '...';
        }
        
        return cleaned;
    }
}

// Initialize the extractor when the page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new ArticleExtractor();
    });
} else {
    new ArticleExtractor();
}


