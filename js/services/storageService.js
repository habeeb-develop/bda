/* ============================================
   STORAGE SERVICE - Local Data Management
   ============================================ */

class StorageService {
    constructor() {
        this.prefix = APP_CONFIG.STORAGE.prefix;
        this.version = APP_CONFIG.STORAGE.version;
        this.isAvailable = ENVIRONMENT.supportsLocalStorage;

        if (!this.isAvailable) {
            Logger.warn('⚠️ localStorage not available. Using in-memory storage.');
            this.memoryStore = {};
        }

        Logger.info('Storage Service initialized', { 
            available: this.isAvailable,
            prefix: this.prefix
        });
    }

    /* ==================== USER DATA ==================== */

    /**
     * Get or create user ID
     */
    getUserId() {
        const key = this.prefix + 'user_id';
        let userId = this._get(key);

        if (!userId) {
            userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            this._set(key, userId);
            Logger.log('New user created', { userId });
        }

        return userId;
    }

    /**
     * Get user preferences
     */
    getUserPreferences() {
        const key = this.prefix + 'preferences';
        const saved = this._get(key);
        return saved || { ...APP_CONFIG.DEFAULT_PREFERENCES };
    }

    /**
     * Update user preferences
     */
    setUserPreferences(preferences) {
        const key = this.prefix + 'preferences';
        this._set(key, { ...this.getUserPreferences(), ...preferences });
        Logger.log('Preferences updated', preferences);
    }

    /* ==================== FAVORITES ==================== */

    /**
     * Add item to favorites
     */
    addToFavorites(item) {
        if (!item || !item.id) {
            throw new Error('Invalid item');
        }

        const favorites = this.getFavorites();
        
        // Check if already exists
        if (favorites.some(fav => fav.id === item.id)) {
            Logger.log('Item already in favorites', { itemId: item.id });
            return false;
        }

        const favorite = {
            ...item,
            dateAdded: new Date().toISOString(),
            userRating: 0,
            userReview: '',
            notes: ''
        };

        favorites.push(favorite);
        this._setCollection('favorites', favorites);
        Logger.log('Added to favorites', { itemId: item.id });
        
        return true;
    }

    /**
     * Remove item from favorites
     */
    removeFromFavorites(itemId) {
        const favorites = this.getFavorites();
        const filtered = favorites.filter(item => item.id !== itemId);
        
        if (filtered.length < favorites.length) {
            this._setCollection('favorites', filtered);
            Logger.log('Removed from favorites', { itemId });
            return true;
        }
        
        return false;
    }

    /**
     * Get all favorites
     */
    getFavorites() {
        return this._getCollection('favorites');
    }

    /**
     * Check if item is in favorites
     */
    isFavorite(itemId) {
        return this.getFavorites().some(item => item.id === itemId);
    }

    /* ==================== WATCHLIST/READING LIST ==================== */

    /**
     * Add to watchlist (reading list)
     */
    addToWatchlist(item) {
        if (!item || !item.id) {
            throw new Error('Invalid item');
        }

        const watchlist = this.getWatchlist();
        
        if (watchlist.some(w => w.id === item.id)) {
            Logger.log('Item already in watchlist', { itemId: item.id });
            return false;
        }

        const watchlistItem = {
            ...item,
            dateAdded: new Date().toISOString(),
            isWatched: false,
            dateWatched: null,
            progress: 0 // 0-100 for reading progress
        };

        watchlist.push(watchlistItem);
        this._setCollection('watchlist', watchlist);
        Logger.log('Added to watchlist', { itemId: item.id });
        
        return true;
    }

    /**
     * Remove from watchlist
     */
    removeFromWatchlist(itemId) {
        const watchlist = this.getWatchlist();
        const filtered = watchlist.filter(item => item.id !== itemId);
        
        if (filtered.length < watchlist.length) {
            this._setCollection('watchlist', filtered);
            Logger.log('Removed from watchlist', { itemId });
            return true;
        }
        
        return false;
    }

    /**
     * Mark as watched/read
     */
    markAsWatched(itemId) {
        const watchlist = this.getWatchlist();
        const item = watchlist.find(w => w.id === itemId);
        
        if (item) {
            item.isWatched = true;
            item.dateWatched = new Date().toISOString();
            item.progress = 100;
            this._setCollection('watchlist', watchlist);
            Logger.log('Marked as watched', { itemId });
            return true;
        }
        
        return false;
    }

    /**
     * Get all watchlist items
     */
    getWatchlist() {
        return this._getCollection('watchlist');
    }

    /**
     * Get unfinished items
     */
    getUnfinished() {
        return this.getWatchlist().filter(item => !item.isWatched);
    }

    /**
     * Get finished/read items
     */
    getFinished() {
        return this.getWatchlist().filter(item => item.isWatched);
    }

    /**
     * Update reading progress
     */
    updateProgress(itemId, progress) {
        const watchlist = this.getWatchlist();
        const item = watchlist.find(w => w.id === itemId);
        
        if (item) {
            item.progress = Math.min(100, Math.max(0, progress));
            this._setCollection('watchlist', watchlist);
            Logger.log('Progress updated', { itemId, progress: item.progress });
            return true;
        }
        
        return false;
    }

    /* ==================== RATINGS & REVIEWS ==================== */

    /**
     * Save user rating
     */
    rateItem(itemId, rating) {
        if (rating < 0 || rating > 5) {
            throw new Error('Rating must be between 0 and 5');
        }

        const ratings = this._getCollection('ratings');
        
        // Update or add rating
        const existing = ratings.find(r => r.itemId === itemId);
        if (existing) {
            existing.rating = rating;
            existing.updatedAt = new Date().toISOString();
        } else {
            ratings.push({
                itemId,
                rating,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
        }

        this._setCollection('ratings', ratings);
        Logger.log('Item rated', { itemId, rating });
        
        return true;
    }

    /**
     * Get item rating
     */
    getItemRating(itemId) {
        const ratings = this._getCollection('ratings');
        const rating = ratings.find(r => r.itemId === itemId);
        return rating?.rating || 0;
    }

    /**
     * Save review
     */
    saveReview(itemId, reviewText) {
        if (reviewText.length > APP_CONFIG.VALIDATION.review_max_length) {
            throw new Error('Review exceeds maximum length');
        }

        const reviews = this._getCollection('reviews');
        
        const existing = reviews.find(r => r.itemId === itemId);
        if (existing) {
            existing.text = reviewText;
            existing.updatedAt = new Date().toISOString();
        } else {
            reviews.push({
                itemId,
                text: reviewText,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
        }

        this._setCollection('reviews', reviews);
        Logger.log('Review saved', { itemId });
        
        return true;
    }

    /**
     * Get review
     */
    getReview(itemId) {
        const reviews = this._getCollection('reviews');
        const review = reviews.find(r => r.itemId === itemId);
        return review?.text || '';
    }

    /* ==================== SEARCH HISTORY ==================== */

    /**
     * Add to search history
     */
    addToSearchHistory(query) {
        const history = this.getSearchHistory();
        
        // Remove if already exists (to move to top)
        const filtered = history.filter(h => h.toLowerCase() !== query.toLowerCase());
        
        // Add to beginning
        filtered.unshift(query);
        
        // Keep only last 20 searches
        filtered.splice(APP_CONFIG.VALIDATION.items_history_limit);
        
        this._set(this.prefix + 'search_history', filtered);
    }

    /**
     * Get search history
     */
    getSearchHistory() {
        return this._get(this.prefix + 'search_history') || [];
    }

    /**
     * Clear search history
     */
    clearSearchHistory() {
        this._remove(this.prefix + 'search_history');
        Logger.log('Search history cleared');
    }

    /* ==================== CACHE MANAGEMENT ==================== */

    /**
     * Cache search results
     */
    cacheSearchResults(query, results) {
        const cacheKey = this.prefix + 'cache_search_' + this._hashQuery(query);
        const cacheData = {
            results,
            timestamp: Date.now(),
            expiresAt: Date.now() + APP_CONFIG.STORAGE.expiration.search_cache
        };

        this._set(cacheKey, cacheData);
        Logger.log('Search cached', { query });
    }

    /**
     * Get cached search results
     */
    getCachedSearchResults(query) {
        const cacheKey = this.prefix + 'cache_search_' + this._hashQuery(query);
        const cached = this._get(cacheKey);

        if (cached && cached.expiresAt > Date.now()) {
            Logger.log('Using cached results', { query });
            return cached.results;
        }

        // Expired cache
        if (cached) {
            this._remove(cacheKey);
        }

        return null;
    }

    /**
     * Get cache statistics
     */
    getCacheStats() {
        const keys = this._getAllKeys();
        const cacheKeys = keys.filter(k => k.includes('cache_'));
        
        return {
            totalCached: cacheKeys.length,
            storageUsed: this._getStorageSize(),
            items: cacheKeys.map(k => ({
                key: k,
                size: JSON.stringify(this._get(k)).length
            }))
        };
    }

    /**
     * Clear all cache
     */
    clearCache() {
        const keys = this._getAllKeys();
        const cacheKeys = keys.filter(k => k.includes('cache_'));
        
        cacheKeys.forEach(key => this._remove(key));
        Logger.log('Cache cleared', { itemsCleared: cacheKeys.length });
    }

    /**
     * Clear all data
     */
    clearAll() {
        if (this.isAvailable) {
            localStorage.clear();
        } else {
            this.memoryStore = {};
        }
        Logger.log('All data cleared');
    }

    /* ==================== EXPORT/IMPORT ==================== */

    /**
     * Export collections as JSON
     */
    exportCollections() {
        return {
            version: this.version,
            exportedAt: new Date().toISOString(),
            data: {
                favorites: this.getFavorites(),
                watchlist: this.getWatchlist(),
                ratings: this._getCollection('ratings'),
                reviews: this._getCollection('reviews')
            }
        };
    }

    /**
     * Import collections from JSON
     */
    importCollections(jsonData) {
        try {
            const parsed = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
            
            if (parsed.data.favorites) {
                this._setCollection('favorites', parsed.data.favorites);
            }
            if (parsed.data.watchlist) {
                this._setCollection('watchlist', parsed.data.watchlist);
            }
            if (parsed.data.ratings) {
                this._setCollection('ratings', parsed.data.ratings);
            }
            if (parsed.data.reviews) {
                this._setCollection('reviews', parsed.data.reviews);
            }

            Logger.log('Collections imported successfully');
            return true;
        } catch (error) {
            Logger.error('Import failed', error);
            return false;
        }
    }

    /* ==================== PRIVATE HELPERS ==================== */

    /**
     * Get collection with default empty array
     * @private
     */
    _getCollection(name) {
        const key = this.prefix + name;
        return this._get(key) || [];
    }

    /**
     * Set collection
     * @private
     */
    _setCollection(name, data) {
        const key = this.prefix + name;
        this._set(key, data);
    }

    /**
     * Low-level get from storage
     * @private
     */
    _get(key) {
        try {
            if (this.isAvailable) {
                const data = localStorage.getItem(key);
                return data ? JSON.parse(data) : null;
            } else {
                return this.memoryStore[key];
            }
        } catch (error) {
            Logger.error('Storage get failed', error);
            return null;
        }
    }

    /**
     * Low-level set to storage
     * @private
     */
    _set(key, value) {
        try {
            const data = JSON.stringify(value);
            
            if (this.isAvailable) {
                localStorage.setItem(key, data);
            } else {
                this.memoryStore[key] = value;
            }
        } catch (error) {
            if (error.name === 'QuotaExceededError') {
                Logger.error('Storage quota exceeded');
            } else {
                Logger.error('Storage set failed', error);
            }
        }
    }

    /**
     * Remove from storage
     * @private
     */
    _remove(key) {
        if (this.isAvailable) {
            localStorage.removeItem(key);
        } else {
            delete this.memoryStore[key];
        }
    }

    /**
     * Get all storage keys
     * @private
     */
    _getAllKeys() {
        if (this.isAvailable) {
            return Object.keys(localStorage);
        } else {
            return Object.keys(this.memoryStore);
        }
    }

    /**
     * Calculate storage size in MB
     * @private
     */
    _getStorageSize() {
        let size = 0;
        const keys = this._getAllKeys();
        
        keys.forEach(key => {
            const data = this._get(key);
            size += JSON.stringify(data).length;
        });

        return (size / 1024 / 1024).toFixed(2); // Convert to MB
    }

    /**
     * Hash a query for cache key
     * @private
     */
    _hashQuery(query) {
        let hash = 0;
        for (let i = 0; i < query.length; i++) {
            const char = query.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return hash.toString(36);
    }
}

// Initialize storage service
const storageService = new StorageService();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageService;
}