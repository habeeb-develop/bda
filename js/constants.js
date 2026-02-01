/* ============================================
   APPLICATION CONSTANTS
   ============================================ */

const APP_CONFIG = {
    // API Configuration
    API: {
        // Google Books API
        GOOGLE_BOOKS: {
            BASE_URL: 'https://www.googleapis.com/books/v1',
            // NOTE: Get your free API key at: https://console.cloud.google.com/
            API_KEY: 'AIzaSyA5dGTzFoFAU-ml-i7XXBvr-9GvHzzsfME', // Replace with your key
            MAX_RESULTS: 40,
            RATE_LIMIT: {
                requests_per_minute: 100, // Google Books API limit
            }
        },
        // OMDB API (alternative for movies)
        OMDB: {
            BASE_URL: 'https://www.omdbapi.com',
            API_KEY: 'YOUR_OMDB_API_KEY_HERE', // Replace with your key
        },
        // Timeout configuration
        TIMEOUT: 10000, // 10 seconds
        RETRY: {
            max_attempts: 3,
            delay: 1000, // ms between retries
        }
    },

    // Storage
    STORAGE: {
        prefix: 'bookvault_',
        version: '1.0',
        expiration: {
            search_cache: 60 * 60 * 1000, // 1 hour
            item_details: 24 * 60 * 60 * 1000, // 24 hours
        }
    },

    // UI Configuration
    UI: {
        items_per_page: 12,
        autocomplete_min_chars: 2,
        autocomplete_delay: 300, // debounce delay
        search_debounce: 300,
        load_more_threshold: 2, // for infinite scroll
        image_placeholder: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="150"%3E%3Crect fill="%23ddd" width="100" height="150"/%3E%3Ctext x="50" y="75" text-anchor="middle" dy=".3em" fill="%23999" font-size="12"%3ENo Image%3C/text%3E%3C/svg%3E'
    },

    // Features
    FEATURES: {
        dark_mode: true,
        autocomplete: true,
        search_history: true,
        favorites: true,
        watchlist: true,
        ratings: true,
        reviews: true,
        statistics: true,
        export_pdf: true,
        recommendations: true,
        offline_mode: true,
        shared_collections: true
    },

    // Validation
    VALIDATION: {
        search_min_length: 1,
        search_max_length: 100,
        rating_min: 0,
        rating_max: 5,
        review_max_length: 500,
        items_history_limit: 20
    },

    // Genres (for filtering)
    GENRES: [
        'Action',
        'Adventure',
        'Biography',
        'Comics',
        'Drama',
        'Fantasy',
        'Fiction',
        'History',
        'Horror',
        'Humor',
        'Mystery',
        'Non-Fiction',
        'Philosophy',
        'Poetry',
        'Religion',
        'Romance',
        'Science',
        'Science Fiction',
        'Self-Help',
        'Sports',
        'Technology',
        'Thriller',
        'Travel',
        'Young Adult'
    ],

    // Languages
    LANGUAGES: [
        { code: 'en', name: 'English' },
        { code: 'es', name: 'Spanish' },
        { code: 'fr', name: 'French' },
        { code: 'de', name: 'German' },
        { code: 'it', name: 'Italian' },
        { code: 'pt', name: 'Portuguese' },
        { code: 'ru', name: 'Russian' },
        { code: 'ja', name: 'Japanese' },
        { code: 'zh', name: 'Chinese' }
    ],

    // Sort Options
    SORT_OPTIONS: [
        { value: 'relevance', label: 'Relevance' },
        { value: 'title-asc', label: 'Title (A-Z)' },
        { value: 'title-desc', label: 'Title (Z-A)' },
        { value: 'date-newest', label: 'Newest First' },
        { value: 'date-oldest', label: 'Oldest First' },
        { value: 'rating-high', label: 'Rating (High to Low)' },
        { value: 'rating-low', label: 'Rating (Low to High)' }
    ],

    // Collection Types
    COLLECTIONS: {
        FAVORITES: 'favorites',
        WATCHLIST: 'watchlist',
        FINISHED: 'finished',
        CUSTOM: 'custom'
    },

    // Messages
    MESSAGES: {
        SEARCH_EMPTY: 'No books found. Try adjusting your search or filters.',
        SEARCH_ERROR: 'Error searching. Please try again.',
        API_ERROR: 'Unable to connect to the API. Please try again later.',
        LOAD_ERROR: 'Failed to load. Please refresh the page.',
        NETWORK_ERROR: 'Network error. Please check your internet connection.',
        NOT_FOUND: 'Item not found.',
        ADDED_TO_FAVORITES: 'Added to favorites! ❤️',
        REMOVED_FROM_FAVORITES: 'Removed from favorites.',
        ADDED_TO_WATCHLIST: 'Added to reading list! 📖',
        REMOVED_FROM_WATCHLIST: 'Removed from reading list.',
        RATING_SAVED: 'Rating saved!',
        REVIEW_SAVED: 'Review saved!',
        COLLECTION_CLEARED: 'Collection cleared.',
        EXPORT_SUCCESS: 'Collection exported successfully!',
        IMPORT_SUCCESS: 'Collection imported successfully!',
        COPY_SUCCESS: 'Link copied to clipboard!',
        COPY_ERROR: 'Failed to copy link.'
    },

    // Error Codes
    ERROR_CODES: {
        NETWORK: 'NETWORK_ERROR',
        TIMEOUT: 'TIMEOUT_ERROR',
        INVALID_API_KEY: 'INVALID_API_KEY',
        RATE_LIMITED: 'RATE_LIMITED',
        NOT_FOUND: 'NOT_FOUND',
        VALIDATION: 'VALIDATION_ERROR',
        STORAGE: 'STORAGE_ERROR',
        UNKNOWN: 'UNKNOWN_ERROR'
    },

    // Default Preferences
    DEFAULT_PREFERENCES: {
        theme: 'light', // light or dark
        items_per_page: 12,
        sort_by: 'relevance',
        sort_order: 'asc',
        view_type: 'grid', // grid or list
        language: 'en'
    }
};

// Environment detection
const ENVIRONMENT = {
    isDevelopment: !window.location.hostname.includes('github.io'),
    isLocalhost: window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1',
    isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
    isOnline: navigator.onLine,
    supportsLocalStorage: (() => {
        try {
            const test = '__test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    })()
};

// Application State
const APP_STATE = {
    currentUser: null,
    currentView: 'browse',
    isLoading: false,
    isOnline: navigator.onLine,
    search: {
        query: '',
        results: [],
        filters: {},
        currentPage: 1,
        totalResults: 0,
        totalPages: 0,
        lastUpdated: null
    },
    collections: {
        favorites: [],
        watchlist: [],
        finished: [],
        ratings: {},
        reviews: {}
    },
    preferences: APP_CONFIG.DEFAULT_PREFERENCES,
    cache: {}
};

// Logging utility
const Logger = {
    log: (message, data = null) => {
        if (ENVIRONMENT.isDevelopment) {
            console.log(`[BookVault] ${message}`, data || '');
        }
    },
    error: (message, error = null) => {
        console.error(`[BookVault Error] ${message}`, error || '');
    },
    warn: (message, data = null) => {
        console.warn(`[BookVault Warning] ${message}`, data || '');
    },
    info: (message, data = null) => {
        if (ENVIRONMENT.isDevelopment) {
            console.info(`[BookVault Info] ${message}`, data || '');
        }
    }
};

// Notification system
const Notification = {
    queue: [],
    
    show: (message, type = 'info', duration = 3000) => {
        const notifElement = document.createElement('div');
        notifElement.className = `notification notification-${type}`;
        notifElement.textContent = message;
        document.body.appendChild(notifElement);
        
        setTimeout(() => notifElement.remove(), duration);
    },

    success: (message, duration = 3000) => {
        Notification.show(message, 'success', duration);
    },

    error: (message, duration = 5000) => {
        Notification.show(message, 'error', duration);
    },

    warning: (message, duration = 4000) => {
        Notification.show(message, 'warning', duration);
    },

    info: (message, duration = 3000) => {
        Notification.show(message, 'info', duration);
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { APP_CONFIG, ENVIRONMENT, APP_STATE, Logger, Notification };
}