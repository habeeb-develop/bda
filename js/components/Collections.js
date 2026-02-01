/* ============================================
   COLLECTIONS - Favorites & Reading Lists
   ============================================ */

class Collections {
    constructor(elementId = 'results-container') {
        this.element = document.getElementById(elementId);
        this.currentCollection = 'favorites';
        this.viewMode = 'grid';
        
        this.initCollections();
    }

    /**
     * Initialize collections
     */
    initCollections() {
        if (!this.element) {
            console.error('Collections container not found');
            return;
        }
        
        console.log('✅ [BookVault] Collections initialized');
    }

    /**
     * Show favorites collection
     */
    showFavorites() {
        if (!storage) {
            this.showEmpty('Favorites');
            return;
        }
        
        this.currentCollection = 'favorites';
        const favorites = storage.getFavorites();
        
        if (favorites.length === 0) {
            this.showEmpty('Favorites');
            return;
        }
        
        this.renderCollection(favorites, 'Favorites');
    }

    /**
     * Show watchlist/reading list
     */
    showWatchlist() {
        if (!storage) {
            this.showEmpty('Reading List');
            return;
        }
        
        this.currentCollection = 'watchlist';
        const watchlist = storage.getWatchlist();
        
        if (watchlist.length === 0) {
            this.showEmpty('Reading List');
            return;
        }
        
        this.renderCollection(watchlist, 'Reading List');
    }

    /**
     * Show finished books
     */
    showFinished() {
        if (!storage) {
            this.showEmpty('Finished Books');
            return;
        }
        
        this.currentCollection = 'finished';
        const finished = storage.getFinished();
        
        if (finished.length === 0) {
            this.showEmpty('Finished Books');
            return;
        }
        
        this.renderCollection(finished, 'Finished Books');
    }

    /**
     * Render collection
     */
    renderCollection(items, title) {
        if (this.element.previousElementSibling?.id !== 'collection-header') {
            const headerHTML = `
                <div id="collection-header">
                    <h2>${title}</h2>
                    <div class="collection-stats">
                        <span>${items.length} item${items.length !== 1 ? 's' : ''}</span>
                    </div>
                </div>
            `;
            this.element.insertAdjacentHTML('beforebegin', headerHTML);
        }
        
        this.element.innerHTML = this.createGridHTML(items);
        this.attachCollectionListeners(items);
    }

    /**
     * Create grid HTML
     */
    createGridHTML(items) {
        return `
            <div class="items-grid">
                ${items.map(item => `
                    <div class="item-card" data-id="${item.id}">
                        <img src="${item.image}" alt="${item.title}" class="item-card-image" loading="lazy">
                        <div class="item-card-content">
                            <h3 class="item-card-title">${item.title}</h3>
                            <div class="item-card-meta">${item.authors}</div>
                            
                            ${item.rating ? `
                                <div class="item-card-rating">
                                    <span class="stars">${formatRating(item.rating).stars}</span>
                                    <span>${formatRating(item.rating).decimal}/5</span>
                                </div>
                            ` : ''}
                            
                            ${this.currentCollection === 'watchlist' && item.progress ? `
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: ${item.progress}%"></div>
                                </div>
                                <small>${item.progress}% read</small>
                            ` : ''}
                            
                            <div class="item-card-actions">
                                <button class="btn-icon remove-btn" data-id="${item.id}">
                                    🗑️ Remove
                                </button>
                                <button class="btn-icon detail-btn" data-id="${item.id}">
                                    👁️ View
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    /**
     * Attach collection listeners
     */
    attachCollectionListeners(items) {
        // Remove buttons
        const removeButtons = this.element.querySelectorAll('.remove-btn');
        removeButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.handleRemoveFromCollection(btn.dataset.id);
            });
        });
        
        // Detail buttons
        const detailButtons = this.element.querySelectorAll('.detail-btn');
        detailButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const item = items.find(i => i.id === btn.dataset.id);
                if (item) {
                    const event = new CustomEvent('show-detail', {
                        detail: { item }
                    });
                    this.element.dispatchEvent(event);
                }
            });
        });
    }

    /**
     * Handle remove from collection
     */
    handleRemoveFromCollection(itemId) {
        if (!storage) return;
        
        if (this.currentCollection === 'favorites') {
            storage.removeFromFavorites(itemId);
        } else if (this.currentCollection === 'watchlist') {
            storage.removeFromWatchlist(itemId);
        }
        
        // Refresh view
        if (this.currentCollection === 'favorites') {
            this.showFavorites();
        } else if (this.currentCollection === 'watchlist') {
            this.showWatchlist();
        } else if (this.currentCollection === 'finished') {
            this.showFinished();
        }
        
        const event = new CustomEvent('item-removed', {
            detail: { itemId, collection: this.currentCollection }
        });
        this.element.dispatchEvent(event);
    }

    /**
     * Show empty state
     */
    showEmpty(collectionName = 'Collection') {
        const headerHTML = `
            <div id="collection-header">
                <h2>${collectionName}</h2>
            </div>
        `;
        
        if (this.element.previousElementSibling?.id !== 'collection-header') {
            this.element.insertAdjacentHTML('beforebegin', headerHTML);
        }
        
        this.element.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📚</div>
                <h3>${collectionName} is Empty</h3>
                <p>Start adding books to your ${collectionName.toLowerCase()}!</p>
            </div>
        `;
    }

    /**
     * Add item to favorites
     */
    addToFavorites(item) {
        if (!storage) return false;
        storage.addToFavorites(item);
        return true;
    }

    /**
     * Add item to watchlist
     */
    addToWatchlist(item) {
        if (!storage) return false;
        storage.addToWatchlist(item);
        return true;
    }

    /**
     * Clear all collections
     */
    clearAll() {
        if (!storage) return;
        if (confirm('Are you sure? This will clear all collections.')) {
            // Would need to implement clear method in storage
            this.showEmpty();
        }
    }

    /**
     * Export collection as JSON
     */
    exportCollection() {
        if (!storage) return;
        const data = storage.exportCollections();
        return JSON.stringify(data, null, 2);
    }

    /**
     * Import collection from JSON
     */
    importCollection(jsonData) {
        if (!storage) return false;
        try {
            storage.importCollections(JSON.parse(jsonData));
            return true;
        } catch (error) {
            console.error('Import error:', error);
            return false;
        }
    }
}

console.log('✅ [Confide Academy] Collections class loaded');