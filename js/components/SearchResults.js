/* ============================================
   SEARCH RESULTS - Display Book Results
   ============================================ */

class SearchResults {
    constructor(elementId = 'results-container', itemsPerPage = 12) {
        this.element = document.getElementById(elementId);
        this.itemsPerPage = itemsPerPage;
        this.currentPage = 0;
        this.totalResults = 0;
        this.currentResults = [];
        this.currentQuery = '';
        this.viewMode = 'grid';
        
        this.initContainer();
    }

    /**
     * Initialize results container
     */
    initContainer() {
        if (!this.element) {
            console.error('Results container not found');
            return;
        }
        
        // Create view controls
        this.createViewControls();
        console.log('✅ [BookVault] SearchResults initialized');
    }

    /**
     * Create view control buttons
     */
    createViewControls() {
        const container = this.element.parentElement;
        if (!container) return;
        
        const controlsHTML = `
            <div class="view-controls" id="view-controls">
                <button class="view-option active" data-view="grid">
                    ⊞ Grid
                </button>
                <button class="view-option" data-view="list">
                    ≡ List
                </button>
            </div>
        `;
        
        // Insert before results container if not already there
        const existing = container.querySelector('#view-controls');
        if (!existing) {
            this.element.insertAdjacentHTML('beforebegin', controlsHTML);
        }
        
        // Attach listeners
        const viewButtons = container.querySelectorAll('.view-option');
        viewButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleViewChange(e));
        });
    }

    /**
     * Handle view change
     */
    handleViewChange(event) {
        const button = event.target.closest('.view-option');
        if (!button) return;
        
        this.viewMode = button.dataset.view;
        
        // Update active state
        const controls = document.getElementById('view-controls');
        if (controls) {
            controls.querySelectorAll('.view-option').forEach(btn => {
                btn.classList.remove('active');
            });
            button.classList.add('active');
        }
        
        // Re-render
        this.render();
    }

    /**
     * Search books
     */
    async search(query, filters = {}, page = 0) {
        this.currentQuery = query;
        this.currentPage = page;
        
        this.showLoading();
        
        try {
            const response = await booksAPI.search(query, filters, page);
            
            this.totalResults = response.totalItems || 0;
            this.currentResults = (response.items || []).map(item => 
                formatBookCard(item)
            );
            
            this.render();
            
            // Emit search complete event
            const event = new CustomEvent('search-complete', {
                detail: {
                    query,
                    totalResults: this.totalResults,
                    resultsCount: this.currentResults.length
                }
            });
            this.element.dispatchEvent(event);
            
        } catch (error) {
            console.error('Search error:', error);
            this.showError(formatErrorMessage(error));
        }
    }

    /**
     * Render results
     */
    render() {
        if (this.currentResults.length === 0) {
            this.showEmpty();
            return;
        }
        
        this.element.innerHTML = '';
        
        if (this.viewMode === 'grid') {
            this.renderGrid();
        } else {
            this.renderList();
        }
        
        this.attachResultListeners();
        this.renderPagination();
    }

    /**
     * Render grid view
     */
    renderGrid() {
        const gridHTML = this.currentResults.map(item => 
            this.createCardHTML(item)
        ).join('');
        
        this.element.innerHTML = `
            <div class="items-grid">${gridHTML}</div>
        `;
    }

    /**
     * Render list view
     */
    renderList() {
        const listHTML = this.currentResults.map(item => 
            this.createListItemHTML(item)
        ).join('');
        
        this.element.innerHTML = `
            <div class="items-list">${listHTML}</div>
        `;
    }

    /**
     * Create card HTML
     */
    createCardHTML(item) {
        const rating = formatRating(item.rating);
        
        return `
            <div class="item-card" data-id="${item.id}">
                <img src="${item.image}" alt="${item.title}" class="item-card-image" loading="lazy">
                <div class="item-card-content">
                    <h3 class="item-card-title">${item.title}</h3>
                    <div class="item-card-meta">${item.authors}</div>
                    <div class="item-card-rating">
                        <span class="stars">${rating.stars}</span>
                        <span>${rating.decimal}/5</span>
                    </div>
                    <div class="item-card-actions">
                        <button class="btn-icon favorite-btn" title="Add to favorites" data-id="${item.id}">
                            🤍 Favorite
                        </button>
                        <button class="btn-icon list-btn" title="Add to list" data-id="${item.id}">
                            📝 List
                        </button>
                        <button class="btn-icon detail-btn" title="View details" data-id="${item.id}">
                            👁️ View
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Create list item HTML
     */
    createListItemHTML(item) {
        const rating = formatRating(item.rating);
        const desc = formatDescription(item.description, 200);
        
        return `
            <div class="item-list-row" data-id="${item.id}">
                <img src="${item.image}" alt="${item.title}" class="list-item-image" loading="lazy">
                <div class="list-item-content">
                    <h3>${item.title}</h3>
                    <p class="item-authors">${item.authors}</p>
                    <p class="item-meta">${item.publisher} • ${item.publishedDate} • ${item.pageCount} pages</p>
                    <p class="item-description">${desc.truncated}</p>
                    <div class="item-rating">
                        <span class="stars">${rating.stars}</span>
                        <span>${rating.decimal}/5 (${formatNumber(item.ratingCount)} ratings)</span>
                    </div>
                </div>
                <div class="list-item-actions">
                    <button class="btn-icon favorite-btn" data-id="${item.id}">🤍</button>
                    <button class="btn-icon list-btn" data-id="${item.id}">📝</button>
                    <button class="btn-icon detail-btn" data-id="${item.id}">👁️</button>
                </div>
            </div>
        `;
    }

    /**
     * Attach event listeners to results
     */
    attachResultListeners() {
        // Favorite buttons
        const favoriteButtons = this.element.querySelectorAll('.favorite-btn');
        favoriteButtons.forEach(btn => {
            const isFavorite = storage && storage.isFavorite(btn.dataset.id);
            if (isFavorite) {
                btn.classList.add('active');
                btn.textContent = '❤️ Favorite';
            }
            
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.handleFavorite(btn.dataset.id, btn);
            });
        });
        
        // List buttons
        const listButtons = this.element.querySelectorAll('.list-btn');
        listButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.handleAddToList(btn.dataset.id);
            });
        });
        
        // Detail buttons
        const detailButtons = this.element.querySelectorAll('.detail-btn');
        detailButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.handleShowDetail(btn.dataset.id);
            });
        });
    }

    /**
     * Handle favorite button click
     */
    handleFavorite(itemId, button) {
        if (!storage) return;
        
        const isFavorite = storage.isFavorite(itemId);
        const item = this.currentResults.find(r => r.id === itemId);
        
        if (!item) return;
        
        if (isFavorite) {
            storage.removeFromFavorites(itemId);
            button.classList.remove('active');
            button.textContent = '🤍 Favorite';
        } else {
            storage.addToFavorites(item);
            button.classList.add('active');
            button.textContent = '❤️ Favorite';
        }
        
        const event = new CustomEvent('favorite-toggled', {
            detail: { itemId, isFavorite: !isFavorite }
        });
        this.element.dispatchEvent(event);
    }

    /**
     * Handle add to list
     */
    handleAddToList(itemId) {
        const item = this.currentResults.find(r => r.id === itemId);
        if (!item) return;
        
        const event = new CustomEvent('add-to-list', {
            detail: { item }
        });
        this.element.dispatchEvent(event);
    }

    /**
     * Handle show detail
     */
    handleShowDetail(itemId) {
        const item = this.currentResults.find(r => r.id === itemId);
        if (!item) return;
        
        const event = new CustomEvent('show-detail', {
            detail: { item }
        });
        this.element.dispatchEvent(event);
    }

    /**
     * Render pagination
     */
    renderPagination() {
        const totalPages = Math.ceil(this.totalResults / this.itemsPerPage);
        if (totalPages <= 1) return;
        
        const paginationHTML = `
            <div class="pagination">
                <button class="btn btn-secondary" id="prev-page" ${this.currentPage === 0 ? 'disabled' : ''}>
                    ← Previous
                </button>
                <span id="page-info">
                    Page ${this.currentPage + 1} of ${totalPages}
                </span>
                <button class="btn btn-secondary" id="next-page" ${this.currentPage >= totalPages - 1 ? 'disabled' : ''}>
                    Next →
                </button>
            </div>
        `;
        
        this.element.insertAdjacentHTML('afterend', paginationHTML);
        
        // Attach pagination listeners
        const prevBtn = document.getElementById('prev-page');
        const nextBtn = document.getElementById('next-page');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (this.currentPage > 0) {
                    this.search(this.currentQuery, {}, this.currentPage - 1);
                }
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (this.currentPage < totalPages - 1) {
                    this.search(this.currentQuery, {}, this.currentPage + 1);
                }
            });
        }
    }

    /**
     * Show loading state
     */
    showLoading() {
        this.element.innerHTML = `
            <div class="loading-state">
                ${Array(this.itemsPerPage).fill(0).map(() => 
                    '<div class="skeleton-card"></div>'
                ).join('')}
            </div>
        `;
    }

    /**
     * Show empty state
     */
    showEmpty() {
        this.element.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📚</div>
                <h3>No Results Found</h3>
                <p>Try searching with different keywords or adjust your filters.</p>
            </div>
        `;
    }

    /**
     * Show error state
     */
    showError(message) {
        this.element.innerHTML = `
            <div class="error-state">
                <div class="error-icon">⚠️</div>
                <h3>Search Error</h3>
                <p id="error-message">${message}</p>
                <button class="btn btn-primary">Try Again</button>
            </div>
        `;
    }

    /**
     * Clear results
     */
    clear() {
        this.element.innerHTML = '';
        this.currentResults = [];
        this.currentPage = 0;
        this.totalResults = 0;
    }
}

console.log('✅ [Confide Academy] SearchResults class loaded');