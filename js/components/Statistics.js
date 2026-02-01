/* ============================================
   STATISTICS - Reading Stats & Analytics
   ============================================ */

class Statistics {
    constructor(elementId = 'results-container') {
        this.element = document.getElementById(elementId);
        this.stats = {};
        
        this.initStatistics();
    }

    /**
     * Initialize statistics
     */
    initStatistics() {
        if (!this.element) {
            console.error('Statistics container not found');
            return;
        }
        
        console.log('✅ [BookVault] Statistics initialized');
    }

    /**
     * Calculate statistics
     */
    calculateStats() {
        if (!storage) {
            return {
                totalBooks: 0,
                totalFavorites: 0,
                totalWatchlist: 0,
                totalRead: 0,
                avgRating: 0,
                totalPages: 0,
                topAuthor: 'N/A',
                topCategory: 'N/A'
            };
        }
        
        const favorites = storage.getFavorites();
        const watchlist = storage.getWatchlist();
        const finished = storage.getFinished();
        
        const allBooks = [...favorites, ...watchlist, ...finished];
        const uniqueBooks = removeDuplicates(allBooks, 'id');
        
        // Calculate averages and totals
        let totalRating = 0;
        let ratingCount = 0;
        let totalPages = 0;
        const authorCounts = {};
        const categoryCounts = {};
        
        uniqueBooks.forEach(book => {
            if (book.rating && book.rating > 0) {
                totalRating += book.rating;
                ratingCount++;
            }
            
            totalPages += book.pageCount || 0;
            
            // Count authors
            const authors = (book.authors || '').split(',').map(a => a.trim());
            authors.forEach(author => {
                authorCounts[author] = (authorCounts[author] || 0) + 1;
            });
            
            // Count categories
            const categories = (book.categories || '').split(',').map(c => c.trim());
            categories.forEach(category => {
                categoryCounts[category] = (categoryCounts[category] || 0) + 1;
            });
        });
        
        // Find most common author and category
        const topAuthor = Object.entries(authorCounts).sort((a, b) => b[1] - a[1])[0];
        const topCategory = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0];
        
        this.stats = {
            totalBooks: uniqueBooks.length,
            totalFavorites: favorites.length,
            totalWatchlist: watchlist.length,
            totalRead: finished.length,
            avgRating: ratingCount > 0 ? (totalRating / ratingCount).toFixed(1) : 0,
            totalPages: totalPages,
            topAuthor: topAuthor ? topAuthor[0] : 'N/A',
            topCategory: topCategory ? topCategory[0] : 'N/A'
        };
        
        return this.stats;
    }

    /**
     * Show statistics
     */
    show() {
        this.calculateStats();
        this.render();
    }

    /**
     * Render statistics
     */
    render() {
        const stats = this.stats;
        
        this.element.innerHTML = `
            <div class="statistics-container">
                <div class="stats-header">
                    <h2>📊 Your Reading Statistics</h2>
                    <p>Track your reading progress and favorites</p>
                </div>
                
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-value">${stats.totalBooks}</div>
                        <div class="stat-label">Total Books</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${stats.totalFavorites}</div>
                        <div class="stat-label">Favorites</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${stats.totalWatchlist}</div>
                        <div class="stat-label">Want to Read</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${stats.totalRead}</div>
                        <div class="stat-label">Finished</div>
                    </div>
                </div>
                
                <div class="stats-row">
                    <div class="stat-card-large">
                        <h3>Average Rating</h3>
                        <div class="stat-display">
                            <span class="rating-large">
                                ${formatRating(parseFloat(stats.avgRating)).stars}
                            </span>
                            <span class="rating-number">${stats.avgRating}/5</span>
                        </div>
                    </div>
                    
                    <div class="stat-card-large">
                        <h3>Total Pages Read</h3>
                        <div class="stat-display">
                            <span class="pages-large">${formatNumber(stats.totalPages)}</span>
                            <span class="pages-label">pages</span>
                        </div>
                    </div>
                </div>
                
                <div class="stats-row">
                    <div class="stat-card-large">
                        <h3>Favorite Author</h3>
                        <div class="stat-display">
                            <span class="author-name">${stats.topAuthor}</span>
                        </div>
                    </div>
                    
                    <div class="stat-card-large">
                        <h3>Favorite Category</h3>
                        <div class="stat-display">
                            <span class="category-name">${stats.topCategory}</span>
                        </div>
                    </div>
                </div>
                
                <div class="stats-actions">
                    <button class="btn btn-primary" id="export-stats">📥 Export Stats</button>
                    <button class="btn btn-secondary" id="refresh-stats">🔄 Refresh</button>
                </div>
            </div>
        `;
        
        this.attachStatisticsListeners();
    }

    /**
     * Attach statistics listeners
     */
    attachStatisticsListeners() {
        const exportBtn = this.element.querySelector('#export-stats');
        const refreshBtn = this.element.querySelector('#refresh-stats');
        
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportStats());
        }
        
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.show());
        }
    }

    /**
     * Export statistics as JSON
     */
    exportStats() {
        const data = {
            exportDate: new Date().toISOString(),
            statistics: this.stats,
            collections: storage ? {
                favorites: storage.getFavorites().length,
                watchlist: storage.getWatchlist().length,
                finished: storage.getFinished().length
            } : {}
        };
        
        const jsonString = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `book-stats-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
        
        if (Notification) {
            Notification.success('✅ Statistics exported successfully!');
        }
    }

    /**
     * Get reading level
     */
    getReadingLevel() {
        const totalBooks = this.stats.totalBooks;
        if (totalBooks >= 100) return 'Avid Reader';
        if (totalBooks >= 50) return 'Passionate Reader';
        if (totalBooks >= 25) return 'Regular Reader';
        if (totalBooks >= 10) return 'Casual Reader';
        return 'Beginner';
    }

    /**
     * Get achievement badges
     */
    getAchievements() {
        const achievements = [];
        const stats = this.stats;
        
        if (stats.totalBooks >= 10) achievements.push('📚 Bookworm (10+ books)');
        if (stats.totalBooks >= 50) achievements.push('🏆 Library Master (50+ books)');
        if (stats.totalFavorites >= 20) achievements.push('❤️ Love Letter (20+ favorites)');
        if (parseFloat(stats.avgRating) >= 4.5) achievements.push('⭐ Stellar Taste (4.5+ avg rating)');
        if (stats.totalPages >= 10000) achievements.push('🚀 Marathon Reader (10k+ pages)');
        
        return achievements;
    }

    /**
     * Create detailed report
     */
    createReport() {
        const level = this.getReadingLevel();
        const achievements = this.getAchievements();
        
        return `
            <div class="reading-report">
                <h3>Your Reading Profile</h3>
                <p>Level: <strong>${level}</strong></p>
                
                ${achievements.length > 0 ? `
                    <h4>Achievements</h4>
                    <ul>
                        ${achievements.map(a => `<li>✓ ${a}</li>`).join('')}
                    </ul>
                ` : '<p>Keep reading to unlock achievements!</p>'}
            </div>
        `;
    }

    /**
     * Compare with global averages
     */
    compareWithAverage() {
        const stats = this.stats;
        const globalAvgPages = 250;
        const globalAvgBooks = 5;
        
        return {
            pagesAboveAverage: stats.totalPages > globalAvgPages * stats.totalBooks,
            booksAboveAverage: stats.totalBooks > globalAvgBooks,
            ratingAboveAverage: parseFloat(stats.avgRating) >= 3.8
        };
    }
}

console.log('✅ [Confide Academy] Statistics class loaded');