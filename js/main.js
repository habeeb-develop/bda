/* ============================================
   MAIN APP - Book Database Application
   ============================================ */

class BookApp {
    constructor() {
        // Initialize storage first
        window.storage = new StorageService();
        
        // Initialize API client
        window.booksAPI = new APIClient();
        
        // Initialize components
        this.header = new Header('header');
        this.searchResults = new SearchResults('results-container', 12);
        this.detailView = new DetailView('detail-modal');
        this.collections = new Collections('results-container');
        this.statistics = new Statistics('results-container');
        
        // State
        this.currentView = 'browse';
        this.isOnline = navigator.onLine;
        
        this.init();
    }

    /**
     * Initialize app
     */
    init() {
        console.log('🚀 [BookVault] Initializing Book Database Application');
        
        this.attachEventListeners();
        this.checkOnlineStatus();
        this.showWelcome();
        
        console.log('✅ [BookVault] Application ready');
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        // Header events
        const headerElement = document.getElementById('header');
        if (headerElement) {
            headerElement.addEventListener('search', (e) => {
                this.handleSearch(e.detail.query);
            });
            
            headerElement.addEventListener('search-cleared', () => {
                this.searchResults.clear();
                this.showWelcome();
            });
            
            headerElement.addEventListener('view-changed', (e) => {
                this.handleViewChange(e.detail.view);
            });
            
            headerElement.addEventListener('theme-changed', (e) => {
                console.log('Theme changed:', e.detail.isDark ? 'dark' : 'light');
            });
        }
        
        // Search results events
        const resultsElement = document.getElementById('results-container');
        if (resultsElement) {
            resultsElement.addEventListener('show-detail', (e) => {
                this.detailView.show(e.detail.item);
            });
            
            resultsElement.addEventListener('add-to-list', (e) => {
                this.handleAddToList(e.detail.item);
            });
            
            resultsElement.addEventListener('favorite-toggled', (e) => {
                console.log('Favorite toggled:', e.detail);
            });
        }
        
        // Detail view events
        const modalElement = document.getElementById('detail-modal');
        if (modalElement) {
            modalElement.addEventListener('favorite-changed', (e) => {
                console.log('Favorite changed in detail view:', e.detail);
                this.updateFavoritesUI();
            });
            
            modalElement.addEventListener('add-to-list', (e) => {
                this.handleAddToList(e.detail.item);
            });
            
            modalElement.addEventListener('details-saved', (e) => {
                console.log('Details saved:', e.detail);
            });
        }
        
        // Online/offline events
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.showNotification('success', '🟢 Back online');
            console.log('✅ Back online');
        });
        
        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.showNotification('warning', '🟡 You are offline');
            console.log('⚠️ Offline');
        });
    }

    /**
     * Handle search
     */
    async handleSearch(query) {
        if (!query || query.length < 2) {
            this.showNotification('warning', '⚠️ Please enter at least 2 characters');
            return;
        }
        
        if (!this.isOnline) {
            this.showNotification('error', '❌ You are offline. Please check your connection.');
            return;
        }
        
        console.log('🔍 Searching for:', query);
        this.currentView = 'browse';
        
        try {
            await this.searchResults.search(query, {}, 0);
        } catch (error) {
            console.error('Search error:', error);
            this.showNotification('error', '❌ ' + formatErrorMessage(error));
        }
    }

    /**
     * Handle view change
     */
    handleViewChange(view) {
        console.log('📄 Changing view to:', view);
        this.currentView = view;
        this.header.setActiveNav(view);
        
        // Clear pagination
        const pagination = document.querySelector('.pagination');
        if (pagination) pagination.remove();
        
        switch (view) {
            case 'browse':
                this.searchResults.clear();
                this.showWelcome();
                break;
            case 'favorites':
                this.collections.showFavorites();
                break;
            case 'watchlist':
                this.collections.showWatchlist();
                break;
            case 'statistics':
                this.statistics.show();
                break;
            default:
                this.showWelcome();
        }
    }

    /**
     * Handle add to list
     */
    handleAddToList(item) {
        if (!storage) return;
        
        // Show dialog for collection selection
        const options = ['Watchlist', 'Favorites', 'Cancel'];
        const choice = prompt(
            `Add "${item.title}" to:\n\nWatchlist - Books to read\nFavorites - Your favorites\n\nEnter your choice:`,
            'Watchlist'
        );
        
        if (choice === 'Watchlist') {
            storage.addToWatchlist(item);
            this.showNotification('success', '✅ Added to Watchlist');
        } else if (choice === 'Favorites') {
            storage.addToFavorites(item);
            this.showNotification('success', '✅ Added to Favorites');
        }
    }

    /**
     * Update favorites UI
     */
    updateFavoritesUI() {
        if (this.currentView === 'favorites') {
            this.collections.showFavorites();
        }
    }

    /**
     * Show welcome screen
     */
    showWelcome() {
        this.searchResults.element.innerHTML = `
            <div class="welcome-container">
                <div class="welcome-header">
                    <h1>📚 Welcome to Book Database</h1>
                    <p>Explore millions of books from around the world</p>
                </div>
                
                <div class="welcome-features">
                    <div class="feature-card">
                        <div class="feature-icon">🔍</div>
                        <h3>Search</h3>
                        <p>Find books by title, author, or keyword</p>
                    </div>
                    
                    <div class="feature-card">
                        <div class="feature-icon">❤️</div>
                        <h3>Favorites</h3>
                        <p>Save your favorite books for later</p>
                    </div>
                    
                    <div class="feature-card">
                        <div class="feature-icon">📖</div>
                        <h3>Reading List</h3>
                        <p>Track books you want to read</p>
                    </div>
                    
                    <div class="feature-card">
                        <div class="feature-icon">⭐</div>
                        <h3>Rate & Review</h3>
                        <p>Share your thoughts on books</p>
                    </div>
                    
                    <div class="feature-card">
                        <div class="feature-icon">📊</div>
                        <h3>Statistics</h3>
                        <p>View your reading statistics</p>
                    </div>
                    
                    <div class="feature-card">
                        <div class="feature-icon">🌙</div>
                        <h3>Dark Mode</h3>
                        <p>Easy on the eyes reading</p>
                    </div>
                </div>
                
                <div class="welcome-cta">
                    <h2>Get Started</h2>
                    <p>Use the search bar above to find your next great read!</p>
                    <div class="search-example">
                        <p>Try searching for:</p>
                        <button class="search-suggestion" data-query="JavaScript">JavaScript</button>
                        <button class="search-suggestion" data-query="Fantasy">Fantasy</button>
                        <button class="search-suggestion" data-query="Biography">Biography</button>
                    </div>
                </div>
            </div>
        `;
        
        // Attach suggestion listeners
        const suggestions = this.searchResults.element.querySelectorAll('.search-suggestion');
        suggestions.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.header.setSearchQuery(e.target.dataset.query);
                this.handleSearch(e.target.dataset.query);
            });
        });
    }

    /**
     * Check online status
     */
    checkOnlineStatus() {
        this.isOnline = navigator.onLine;
        console.log(this.isOnline ? '🟢 Online' : '🟡 Offline');
        
        if (!this.isOnline) {
            this.showNotification('warning', '🟡 You are currently offline');
        }
    }

    /**
     * Show notification (placeholder - implement with your notification system)
     */
    showNotification(type, message) {
        const notification = formatNotification(type, message);
        console.log(`[${type.toUpperCase()}] ${notification.message}`);
        
        // Visual notification could be added here
        // For now, just log it
    }

    /**
     * Get app statistics
     */
    getAppStats() {
        return {
            favorites: storage ? storage.getFavorites().length : 0,
            watchlist: storage ? storage.getWatchlist().length : 0,
            finished: storage ? storage.getFinished().length : 0,
            currentView: this.currentView,
            isOnline: this.isOnline
        };
    }

    /**
     * Reset app
     */
    resetApp() {
        if (confirm('Are you sure? This will clear all your data.')) {
            if (storage) {
                storage.clearCache();
            }
            this.searchResults.clear();
            this.showWelcome();
            this.showNotification('success', '✅ App reset');
        }
    }

    /**
     * Export all data
     */
    exportAllData() {
        if (!storage) return;
        const data = storage.exportCollections();
        const jsonString = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `book-database-backup-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new BookApp();
    console.log('✅ [Confide Academy] App instance created and ready');
});

console.log('✅ [Confide Academy] Main app class loaded');