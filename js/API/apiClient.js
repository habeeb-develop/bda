/* ============================================
   API CLIENT - Google Books Integration
   ============================================ */

class APIClient {
    constructor(apiType = 'google-books') {
        this.apiType = apiType;
        this.config = apiType === 'google-books' 
            ? APP_CONFIG.API.GOOGLE_BOOKS 
            : APP_CONFIG.API.OMDB;
        
        this.requestCount = 0;
        this.lastRequestTime = 0;
        this.requestQueue = [];
        this.isProcessingQueue = false;
        
        Logger.info('API Client initialized', { apiType });
    }

    /**
     * Search for books/movies
     * @param {string} query - Search query
     * @param {object} filters - Filter options
     * @param {number} pageIndex - Page number (0-indexed)
     * @returns {Promise<object>} Search results
     */
    async search(query, filters = {}, pageIndex = 0) {
        try {
            if (!query || query.trim().length === 0) {
                throw new Error('Search query cannot be empty');
            }

            query = query.trim();
            Logger.log('Searching', { query, filters, pageIndex });

            const params = this._buildSearchParams(query, filters, pageIndex);
            const url = `${this.config.BASE_URL}/volumes?${params}`;
            
            const data = await this._makeRequest(url);
            
            const formattedResults = this._formatSearchResults(data);
            Logger.log('Search completed', { resultsCount: formattedResults.items.length });
            
            return formattedResults;
        } catch (error) {
            Logger.error('Search failed', error);
            throw this._handleError(error);
        }
    }

    /**
     * Get detailed information about a specific book
     * @param {string} itemId - Google Books item ID
     * @returns {Promise<object>} Full item details
     */
    async getDetails(itemId) {
        try {
            if (!itemId) {
                throw new Error('Item ID is required');
            }

            Logger.log('Fetching details for', { itemId });

            const url = `${this.config.BASE_URL}/volumes/${itemId}?key=${this.config.API_KEY}`;
            const data = await this._makeRequest(url);
            
            const formatted = this._formatItemDetails(data);
            Logger.log('Details loaded', { itemId });
            
            return formatted;
        } catch (error) {
            Logger.error('Failed to get details', error);
            throw this._handleError(error);
        }
    }

    /**
     * Get related/recommended items
     * @param {string} itemId - Item ID
     * @param {string} category - Related category (e.g., subject, author)
     * @returns {Promise<array>} Related items
     */
    async getRelated(itemId, category = 'subject') {
        try {
            const item = await this.getDetails(itemId);
            
            let searchQuery = '';
            if (category === 'author' && item.authors && item.authors.length > 0) {
                searchQuery = `inauthor:"${item.authors[0]}"`;
            } else if (category === 'subject' && item.categories && item.categories.length > 0) {
                searchQuery = `subject:"${item.categories[0]}"`;
            } else {
                searchQuery = item.title;
            }

            if (!searchQuery) {
                return [];
            }

            const results = await this.search(searchQuery, {}, 0);
            
            // Filter out the original item
            return results.items.filter(book => book.id !== itemId).slice(0, 6);
        } catch (error) {
            Logger.warn('Failed to get related items', error);
            return [];
        }
    }

    /**
     * Get autocomplete suggestions
     * @param {string} query - Partial search query
     * @returns {Promise<array>} Suggestions
     */
    async getAutocompleteSuggestions(query) {
        try {
            if (!query || query.length < APP_CONFIG.UI.autocomplete_min_chars) {
                return [];
            }

            const results = await this.search(query, {}, 0);
            
            // Extract unique titles as suggestions
            const suggestions = [...new Set(
                results.items.map(item => item.title).filter(title => title)
            )].slice(0, 8);

            return suggestions;
        } catch (error) {
            Logger.warn('Autocomplete failed', error);
            return [];
        }
    }

    /**
     * Build URL parameters for search
     * @private
     */
    _buildSearchParams(query, filters = {}, pageIndex = 0) {
        const params = new URLSearchParams();
        
        // Basic search
        let searchQuery = query;
        
        // Add filters to query
        if (filters.author) {
            searchQuery += ` inauthor:"${filters.author}"`;
        }
        if (filters.subject) {
            searchQuery += ` subject:"${filters.subject}"`;
        }
        
        params.append('q', searchQuery);
        params.append('maxResults', APP_CONFIG.API.GOOGLE_BOOKS.MAX_RESULTS);
        params.append('startIndex', pageIndex * APP_CONFIG.API.GOOGLE_BOOKS.MAX_RESULTS);
        params.append('key', this.config.API_KEY);
        
        // Add language if specified
        if (filters.language) {
            params.append('langRestrict', filters.language);
        }
        
        // Add ordering
        if (filters.sortBy) {
            params.append('orderBy', filters.sortBy);
        } else {
            params.append('orderBy', 'relevance');
        }
        
        return params.toString();
    }

    /**
     * Make HTTP request with error handling and rate limiting
     * @private
     */
    async _makeRequest(url, retries = 0) {
        try {
            // Rate limiting
            await this._checkRateLimit();
            
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), APP_CONFIG.API.TIMEOUT);

            const response = await fetch(url, {
                method: 'GET',
                signal: controller.signal,
                headers: {
                    'Accept': 'application/json'
                }
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                if (response.status === 403) {
                    throw {
                        code: APP_CONFIG.ERROR_CODES.INVALID_API_KEY,
                        message: 'Invalid API key. Please check your configuration.'
                    };
                }
                if (response.status === 429) {
                    throw {
                        code: APP_CONFIG.ERROR_CODES.RATE_LIMITED,
                        message: 'Rate limited. Please wait before trying again.'
                    };
                }
                throw {
                    code: APP_CONFIG.ERROR_CODES.UNKNOWN,
                    message: `HTTP Error: ${response.status}`
                };
            }

            const data = await response.json();
            this.requestCount++;
            
            return data;
        } catch (error) {
            if (error.name === 'AbortError') {
                throw {
                    code: APP_CONFIG.ERROR_CODES.TIMEOUT,
                    message: 'Request timeout. Please try again.'
                };
            }
            
            // Retry on network errors
            if (retries < APP_CONFIG.API.RETRY.max_attempts && !error.code) {
                Logger.warn(`Retry attempt ${retries + 1}/${APP_CONFIG.API.RETRY.max_attempts}`);
                await this._delay(APP_CONFIG.API.RETRY.delay);
                return this._makeRequest(url, retries + 1);
            }
            
            throw error;
        }
    }

    /**
     * Format search results to consistent structure
     * @private
     */
    _formatSearchResults(data) {
        const items = (data.items || []).map(item => this._formatItemDetails(item));
        
        return {
            items,
            totalResults: data.totalItems || 0,
            totalPages: Math.ceil((data.totalItems || 0) / APP_CONFIG.API.GOOGLE_BOOKS.MAX_RESULTS)
        };
    }

    /**
     * Format individual item to consistent structure
     * @private
     */
    _formatItemDetails(item) {
        if (!item || !item.volumeInfo) {
            return null;
        }

        const volumeInfo = item.volumeInfo;
        const saleInfo = item.saleInfo || {};
        const accessInfo = item.accessInfo || {};

        return {
            // Identifiers
            id: item.id,
            googleBooksId: item.id,
            
            // Basic Info
            title: volumeInfo.title || 'Unknown Title',
            subtitle: volumeInfo.subtitle || '',
            authors: volumeInfo.authors || [],
            publisher: volumeInfo.publisher || '',
            publishedDate: volumeInfo.publishedDate || '',
            description: volumeInfo.description || '',
            
            // Categories
            categories: volumeInfo.categories || [],
            
            // Physical Attributes
            pageCount: volumeInfo.pageCount || 0,
            language: volumeInfo.language || 'en',
            
            // Images
            imageLinks: {
                thumbnail: volumeInfo.imageLinks?.thumbnail || APP_CONFIG.UI.image_placeholder,
                small: volumeInfo.imageLinks?.small || '',
                medium: volumeInfo.imageLinks?.medium || '',
                large: volumeInfo.imageLinks?.large || ''
            },
            
            // Ratings
            averageRating: volumeInfo.averageRating || 0,
            ratingsCount: volumeInfo.ratingsCount || 0,
            
            // Links
            previewLink: volumeInfo.previewLink || '',
            infoLink: volumeInfo.infoLink || '',
            canonicalVolumeLink: volumeInfo.canonicalVolumeLink || '',
            
            // Metadata
            isbn: this._extractISBN(volumeInfo.industryIdentifiers),
            dimensions: volumeInfo.dimensions || {},
            printType: volumeInfo.printType || '',
            contentVersion: item.etag || ''
        };
    }

    /**
     * Extract ISBN from identifiers
     * @private
     */
    _extractISBN(identifiers = []) {
        if (!Array.isArray(identifiers)) return '';
        
        const isbn = identifiers.find(id => id.type === 'ISBN_13' || id.type === 'ISBN_10');
        return isbn ? isbn.identifier : '';
    }

    /**
     * Handle API errors
     * @private
     */
    _handleError(error) {
        const errorObj = {
            code: error.code || APP_CONFIG.ERROR_CODES.UNKNOWN,
            message: error.message || APP_CONFIG.MESSAGES.API_ERROR,
            originalError: error
        };

        // Check if it's a network error
        if (!navigator.onLine) {
            errorObj.code = APP_CONFIG.ERROR_CODES.NETWORK;
            errorObj.message = APP_CONFIG.MESSAGES.NETWORK_ERROR;
        }

        Logger.error('API Error', errorObj);
        return errorObj;
    }

    /**
     * Rate limiting check
     * @private
     */
    async _checkRateLimit() {
        const now = Date.now();
        const timeSinceLastRequest = now - this.lastRequestTime;
        const minInterval = (60 * 1000) / APP_CONFIG.API.GOOGLE_BOOKS.RATE_LIMIT.requests_per_minute;

        if (timeSinceLastRequest < minInterval) {
            await this._delay(minInterval - timeSinceLastRequest);
        }

        this.lastRequestTime = Date.now();
    }

    /**
     * Delay utility
     * @private
     */
    _delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Get request statistics
     */
    getStats() {
        return {
            totalRequests: this.requestCount,
            apiType: this.apiType,
            online: navigator.onLine
        };
    }

    /**
     * Reset request counter
     */
    resetStats() {
        this.requestCount = 0;
        Logger.log('API stats reset');
    }
}

// Initialize API Client
const apiClient = new APIClient('google-books');

// Check API key configuration
if (apiClient.config.API_KEY === 'AIzaSyA5dGTzFoFAU-ml-i7XXBvr-9GvHzzsfME') {
    Logger.warn('⚠️ API Key not configured! Search will not work.');
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = APIClient;
}