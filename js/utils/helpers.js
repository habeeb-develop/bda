/* ============================================
   HELPERS - Utility Functions
   ============================================ */

/**
 * Generate a unique ID
 * @returns {string} Unique ID
 */
function generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Debounce function to limit function calls
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle function to limit function calls
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} Throttled function
 */
function throttle(func, limit = 300) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => (inThrottle = false), limit);
        }
    };
}

/**
 * Format date to readable string
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted date (e.g., "Jan 15, 2024")
 */
function formatDate(date) {
    if (!date) return 'Unknown';
    const d = new Date(date);
    if (isNaN(d.getTime())) return 'Unknown';
    return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

/**
 * Truncate text to specified length
 * @param {string} text - Text to truncate
 * @param {number} length - Max length
 * @returns {string} Truncated text with ellipsis
 */
function truncateText(text, length = 100) {
    if (!text) return '';
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
}

/**
 * Capitalize first letter of string
 * @param {string} str - String to capitalize
 * @returns {string} Capitalized string
 */
function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Check if online
 * @returns {boolean} True if online
 */
function isOnline() {
    return navigator.onLine;
}

/**
 * Copy text to clipboard
 * @param {string} text - Text to copy
 * @returns {Promise<void>}
 */
async function copyToClipboard(text) {
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            return true;
        } else {
            // Fallback for older browsers
            const textarea = document.createElement('textarea');
            textarea.value = text;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            return true;
        }
    } catch (err) {
        console.error('Failed to copy:', err);
        return false;
    }
}

/**
 * Sleep for specified milliseconds
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise<void>}
 */
function sleep(ms = 1000) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Parse URL parameters
 * @returns {Object} URL parameters
 */
function getUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const obj = {};
    for (let [key, value] of params) {
        obj[key] = value;
    }
    return obj;
}

/**
 * Scroll to element smoothly
 * @param {HTMLElement} element - Element to scroll to
 */
function scrollToElement(element) {
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

/**
 * Get random item from array
 * @param {Array} arr - Array to pick from
 * @returns {*} Random item
 */
function getRandomItem(arr) {
    if (!arr || arr.length === 0) return null;
    return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Shuffle array
 * @param {Array} arr - Array to shuffle
 * @returns {Array} Shuffled array
 */
function shuffleArray(arr) {
    const newArr = [...arr];
    for (let i = newArr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
}

/**
 * Remove duplicates from array
 * @param {Array} arr - Array with possible duplicates
 * @param {string} key - Key to check for duplicates (optional, for objects)
 * @returns {Array} Array without duplicates
 */
function removeDuplicates(arr, key = null) {
    if (key) {
        return [...new Map(arr.map(item => [item[key], item])).values()];
    }
    return [...new Set(arr)];
}

/**
 * Group array by property
 * @param {Array} arr - Array to group
 * @param {string} key - Property key to group by
 * @returns {Object} Grouped object
 */
function groupBy(arr, key) {
    return arr.reduce((acc, item) => {
        const group = item[key];
        if (!acc[group]) acc[group] = [];
        acc[group].push(item);
        return acc;
    }, {});
}

/**
 * Sort array by property
 * @param {Array} arr - Array to sort
 * @param {string} key - Property key to sort by
 * @param {string} order - 'asc' or 'desc'
 * @returns {Array} Sorted array
 */
function sortByProperty(arr, key, order = 'asc') {
    return [...arr].sort((a, b) => {
        const aVal = a[key];
        const bVal = b[key];
        
        if (aVal < bVal) return order === 'asc' ? -1 : 1;
        if (aVal > bVal) return order === 'asc' ? 1 : -1;
        return 0;
    });
}

/**
 * Filter array by multiple criteria
 * @param {Array} arr - Array to filter
 * @param {Object} criteria - Filter criteria {key: value}
 * @returns {Array} Filtered array
 */
function filterByCriteria(arr, criteria) {
    return arr.filter(item => {
        for (let [key, value] of Object.entries(criteria)) {
            if (item[key] !== value) return false;
        }
        return true;
    });
}

/**
 * Create a deep copy of object
 * @param {Object} obj - Object to copy
 * @returns {Object} Deep copy
 */
function deepCopy(obj) {
    return JSON.parse(JSON.stringify(obj));
}

/**
 * Merge objects
 * @param {Object} target - Target object
 * @param {Object} source - Source object
 * @returns {Object} Merged object
 */
function mergeObjects(target, source) {
    return { ...target, ...source };
}

/**
 * Validate email
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid
 */
function isValidEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

/**
 * Validate URL
 * @param {string} url - URL to validate
 * @returns {boolean} True if valid
 */
function isValidUrl(url) {
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
}

/**
 * Format number with commas
 * @param {number} num - Number to format
 * @returns {string} Formatted number
 */
function formatNumber(num) {
    if (typeof num !== 'number') return num;
    return num.toLocaleString('en-US');
}

/**
 * Get query string parameter
 * @param {string} param - Parameter name
 * @returns {string|null} Parameter value
 */
function getQueryParam(param) {
    const params = new URLSearchParams(window.location.search);
    return params.get(param);
}

/**
 * Create element with attributes
 * @param {string} tag - Tag name
 * @param {Object} attributes - Element attributes
 * @param {string} content - Element content (optional)
 * @returns {HTMLElement} Created element
 */
function createElement(tag, attributes = {}, content = '') {
    const element = document.createElement(tag);
    
    for (let [key, value] of Object.entries(attributes)) {
        if (key === 'class') {
            element.className = value;
        } else if (key === 'style') {
            Object.assign(element.style, value);
        } else if (key.startsWith('data-')) {
            element.setAttribute(key, value);
        } else {
            element[key] = value;
        }
    }
    
    if (content) {
        element.innerHTML = content;
    }
    
    return element;
}

/**
 * Add event listeners to multiple elements
 * @param {NodeList|Array} elements - Elements
 * @param {string} event - Event type
 * @param {Function} handler - Event handler
 */
function addEventListeners(elements, event, handler) {
    if (elements && elements.length) {
        Array.from(elements).forEach(el => {
            el.addEventListener(event, handler);
        });
    }
}

/**
 * Remove event listeners from multiple elements
 * @param {NodeList|Array} elements - Elements
 * @param {string} event - Event type
 * @param {Function} handler - Event handler
 */
function removeEventListeners(elements, event, handler) {
    if (elements && elements.length) {
        Array.from(elements).forEach(el => {
            el.removeEventListener(event, handler);
        });
    }
}

/**
 * Toggle class on element
 * @param {HTMLElement} element - Element
 * @param {string} className - Class name
 */
function toggleClass(element, className) {
    if (element) {
        element.classList.toggle(className);
    }
}

/**
 * Add class to element
 * @param {HTMLElement} element - Element
 * @param {string} className - Class name
 */
function addClass(element, className) {
    if (element) {
        element.classList.add(className);
    }
}

/**
 * Remove class from element
 * @param {HTMLElement} element - Element
 * @param {string} className - Class name
 */
function removeClass(element, className) {
    if (element) {
        element.classList.remove(className);
    }
}

/**
 * Check if element has class
 * @param {HTMLElement} element - Element
 * @param {string} className - Class name
 * @returns {boolean} True if has class
 */
function hasClass(element, className) {
    return element ? element.classList.contains(className) : false;
}

console.log('✅ [Confide Academy] Helpers loaded');