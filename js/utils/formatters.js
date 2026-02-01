/* ============================================
   FORMATTERS - Data Formatting Functions
   ============================================ */

/**
 * Format book item for card display
 * @param {Object} item - Raw book item from API
 * @returns {Object} Formatted item
 */
function formatBookCard(item) {
    const volumeInfo = item.volumeInfo || {};
    const saleInfo = item.saleInfo || {};
    
    return {
        id: item.id,
        title: volumeInfo.title || 'Unknown Title',
        authors: (volumeInfo.authors || ['Unknown Author']).join(', '),
        description: volumeInfo.description || '',
        image: volumeInfo.imageLinks?.thumbnail || 'https://via.placeholder.com/150x200?text=No+Cover',
        publishedDate: volumeInfo.publishedDate || 'Unknown',
        publisher: volumeInfo.publisher || 'Unknown',
        rating: volumeInfo.averageRating || 0,
        ratingCount: volumeInfo.ratingsCount || 0,
        pageCount: volumeInfo.pageCount || 0,
        categories: (volumeInfo.categories || ['Unknown']).join(', '),
        language: volumeInfo.language || 'en',
        previewLink: volumeInfo.previewLink || '',
        infoLink: volumeInfo.infoLink || '',
        buyLink: saleInfo.buyLink || '',
        price: saleInfo.listPrice?.amount || 'N/A',
        currency: saleInfo.listPrice?.currencyCode || 'USD',
        isbn: getISBN(volumeInfo.industryIdentifiers)
    };
}

/**
 * Extract ISBN from identifiers
 * @param {Array} identifiers - Industry identifiers
 * @returns {string} ISBN or empty string
 */
function getISBN(identifiers) {
    if (!identifiers || identifiers.length === 0) return '';
    
    const isbn13 = identifiers.find(id => id.type === 'ISBN_13');
    const isbn10 = identifiers.find(id => id.type === 'ISBN_10');
    
    return (isbn13 || isbn10)?.identifier || '';
}

/**
 * Format rating to star display
 * @param {number} rating - Rating (0-5)
 * @returns {Object} {stars: '★★★★☆', rating: 4}
 */
function formatRating(rating) {
    const rounded = Math.round(rating);
    let stars = '';
    
    for (let i = 0; i < 5; i++) {
        stars += i < rounded ? '★' : '☆';
    }
    
    return {
        stars: stars,
        rating: rounded,
        decimal: rating.toFixed(1)
    };
}

/**
 * Format book details for display in modal
 * @param {Object} item - Formatted book item
 * @returns {string} HTML string for detail display
 */
function formatBookDetail(item) {
    const rating = formatRating(item.rating);
    
    return `
        <h1>${item.title}</h1>
        <div class="detail-meta">
            <div class="detail-meta-label">Authors:</div>
            <div class="detail-meta-value">${item.authors}</div>
            
            <div class="detail-meta-label">Publisher:</div>
            <div class="detail-meta-value">${item.publisher}</div>
            
            <div class="detail-meta-label">Published:</div>
            <div class="detail-meta-value">${formatDate(item.publishedDate)}</div>
            
            <div class="detail-meta-label">Pages:</div>
            <div class="detail-meta-value">${formatNumber(item.pageCount)}</div>
            
            <div class="detail-meta-label">Language:</div>
            <div class="detail-meta-value">${item.language.toUpperCase()}</div>
            
            <div class="detail-meta-label">Categories:</div>
            <div class="detail-meta-value">${item.categories}</div>
            
            <div class="detail-meta-label">Rating:</div>
            <div class="detail-meta-value">
                ${rating.stars} (${rating.decimal}/5 - ${formatNumber(item.ratingCount)} ratings)
            </div>
            
            <div class="detail-meta-label">ISBN:</div>
            <div class="detail-meta-value">${item.isbn || 'N/A'}</div>
        </div>
        
        ${item.description ? `
            <div class="detail-description">
                <h3>Summary</h3>
                <p>${item.description}</p>
            </div>
        ` : ''}
        
        ${item.price !== 'N/A' ? `
            <div class="detail-meta">
                <div class="detail-meta-label">Price:</div>
                <div class="detail-meta-value">${item.currency} ${item.price}</div>
            </div>
        ` : ''}
    `;
}

/**
 * Format collection item for storage
 * @param {Object} item - Book item
 * @param {string} type - Collection type (favorite, watchlist, etc.)
 * @returns {Object} Collection item
 */
function formatCollectionItem(item, type = 'favorite') {
    return {
        ...item,
        dateAdded: new Date().toISOString(),
        collectionType: type,
        rating: 0,
        review: '',
        notes: '',
        progress: type === 'watchlist' ? 0 : null,
        isWatched: false
    };
}

/**
 * Format search history item
 * @param {string} query - Search query
 * @returns {Object} History item
 */
function formatSearchHistory(query) {
    return {
        query: query.trim(),
        timestamp: new Date().toISOString(),
        date: formatDate(new Date())
    };
}

/**
 * Format filter object for API request
 * @param {Object} filters - Filter object
 * @returns {string} Filter string for API
 */
function formatFilterForAPI(filters) {
    let filterString = '';
    
    if (filters.year) {
        filterString += `inpublisheddate:${filters.year}`;
    }
    
    if (filters.minRating) {
        filterString += filterString ? '+' : '';
        filterString += `minrating:${filters.minRating}`;
    }
    
    if (filters.language && filters.language !== 'all') {
        filterString += filterString ? '+' : '';
        filterString += `lang:${filters.language}`;
    }
    
    return filterString;
}

/**
 * Format sorting parameters
 * @param {string} sortBy - Sort key
 * @returns {Object} Sorting parameters
 */
function formatSortParams(sortBy) {
    const sortMap = {
        'relevance': { order: 'relevance', direction: 'desc' },
        'newest': { order: 'publishedDate', direction: 'desc' },
        'oldest': { order: 'publishedDate', direction: 'asc' },
        'title-asc': { order: 'title', direction: 'asc' },
        'title-desc': { order: 'title', direction: 'desc' },
        'rating': { order: 'averageRating', direction: 'desc' },
        'popularity': { order: 'ratingsCount', direction: 'desc' }
    };
    
    return sortMap[sortBy] || sortMap['relevance'];
}

/**
 * Format book list for export
 * @param {Array} books - Book array
 * @param {string} format - Export format (json, csv, etc.)
 * @returns {string} Formatted data
 */
function formatBooksForExport(books, format = 'json') {
    if (format === 'json') {
        return JSON.stringify(books, null, 2);
    }
    
    if (format === 'csv') {
        const headers = ['Title', 'Authors', 'Publisher', 'Published', 'Rating'];
        const rows = books.map(book => [
            `"${book.title}"`,
            `"${book.authors}"`,
            `"${book.publisher}"`,
            book.publishedDate,
            book.rating
        ]);
        
        return [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');
    }
    
    return JSON.stringify(books);
}

/**
 * Format statistics for display
 * @param {Object} stats - Statistics object
 * @returns {Object} Formatted stats
 */
function formatStatistics(stats) {
    return {
        totalBooks: stats.total || 0,
        totalFavorites: stats.favorites || 0,
        totalWatchlist: stats.watchlist || 0,
        totalRead: stats.read || 0,
        averageRating: (stats.avgRating || 0).toFixed(1),
        totalPages: formatNumber(stats.totalPages || 0),
        mostReadAuthor: stats.topAuthor || 'N/A',
        favoriteCategory: stats.topCategory || 'N/A'
    };
}

/**
 * Format time ago string
 * @param {string|Date} date - Date to format
 * @returns {string} Time ago (e.g., "2 hours ago")
 */
function formatTimeAgo(date) {
    const now = new Date();
    const then = new Date(date);
    const seconds = Math.floor((now - then) / 1000);
    
    if (seconds < 60) return 'just now';
    
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    
    const months = Math.floor(days / 30);
    if (months < 12) return `${months}mo ago`;
    
    const years = Math.floor(months / 12);
    return `${years}y ago`;
}

/**
 * Format URL parameters
 * @param {Object} params - Parameters object
 * @returns {string} URL query string
 */
function formatUrlParams(params) {
    const queryParts = [];
    
    for (let [key, value] of Object.entries(params)) {
        if (value !== null && value !== undefined && value !== '') {
            queryParts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
        }
    }
    
    return queryParts.length > 0 ? '?' + queryParts.join('&') : '';
}

/**
 * Format error message for display
 * @param {Error|string} error - Error object or message
 * @returns {string} User-friendly error message
 */
function formatErrorMessage(error) {
    const errorMap = {
        'Failed to fetch': 'Unable to connect. Check your internet connection.',
        'API Key not valid': 'API configuration error. Please check settings.',
        '404': 'Resource not found.',
        '403': 'Access denied. Check API permissions.',
        '500': 'Server error. Please try again later.',
        'timeout': 'Request timed out. Please try again.',
        'offline': 'You appear to be offline.'
    };
    
    const errorStr = error instanceof Error ? error.message : String(error);
    
    for (let [key, message] of Object.entries(errorMap)) {
        if (errorStr.includes(key)) return message;
    }
    
    return errorStr || 'An unexpected error occurred. Please try again.';
}

/**
 * Format notification message
 * @param {string} type - Notification type (success, error, info, warning)
 * @param {string} message - Message text
 * @returns {Object} Formatted notification
 */
function formatNotification(type, message) {
    const icons = {
        success: '✅',
        error: '❌',
        info: 'ℹ️',
        warning: '⚠️'
    };
    
    return {
        type,
        message,
        icon: icons[type] || '📢',
        timestamp: new Date().toISOString()
    };
}

/**
 * Format truncated description
 * @param {string} description - Full description
 * @param {number} length - Max length
 * @returns {Object} {full, truncated}
 */
function formatDescription(description, length = 150) {
    if (!description) return { full: '', truncated: '' };
    
    const truncated = description.length > length 
        ? description.substring(0, length) + '...' 
        : description;
    
    return {
        full: description,
        truncated: truncated,
        isTruncated: description.length > length
    };
}

console.log('✅ [Confide Academy] Formatters loaded');