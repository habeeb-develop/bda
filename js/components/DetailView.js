/* ============================================
   DETAIL VIEW - Modal Book Details
   ============================================ */

class DetailView {
    constructor(elementId = 'detail-modal') {
        this.element = document.getElementById(elementId);
        this.currentItem = null;
        this.isOpen = false;
        
        if (!this.element) {
            this.createModal();
        }
        
        this.initModal();
    }

    /**
     * Create modal element if it doesn't exist
     */
    createModal() {
        const modalHTML = `
            <div id="detail-modal" class="modal" style="display: none;">
                <div class="modal-overlay"></div>
                <div class="modal-content">
                    <button class="modal-close" title="Close">✕</button>
                    <div class="detail-content"></div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.element = document.getElementById('detail-modal');
    }

    /**
     * Initialize modal
     */
    initModal() {
        if (!this.element) {
            console.error('Detail modal not found');
            return;
        }
        
        this.attachEventListeners();
        console.log('✅ [BookVault] DetailView initialized');
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        // Close button
        const closeBtn = this.element.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.close());
        }
        
        // Overlay click
        const overlay = this.element.querySelector('.modal-overlay');
        if (overlay) {
            overlay.addEventListener('click', () => this.close());
        }
        
        // Keyboard (ESC)
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });
    }

    /**
     * Show item details
     */
    show(item) {
        if (!item) return;
        
        this.currentItem = item;
        this.render();
        this.open();
    }

    /**
     * Render modal content
     */
    render() {
        if (!this.currentItem || !this.element) return;
        
        const item = this.currentItem;
        const rating = formatRating(item.rating);
        const isFavorite = storage && storage.isFavorite(item.id);
        const userRating = storage ? storage.getItemRating(item.id) : 0;
        const userReview = storage ? storage.getReview(item.id) : '';
        
        const contentDiv = this.element.querySelector('.detail-content');
        if (!contentDiv) return;
        
        contentDiv.innerHTML = `
            <div class="detail-header">
                <div class="detail-cover-container">
                    <img src="${item.image}" alt="${item.title}" class="detail-cover">
                </div>
                <div class="detail-info">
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
                            ${rating.stars} ${rating.decimal}/5 (${formatNumber(item.ratingCount)} ratings)
                        </div>
                        
                        ${item.isbn ? `
                            <div class="detail-meta-label">ISBN:</div>
                            <div class="detail-meta-value">${item.isbn}</div>
                        ` : ''}
                        
                        ${item.price !== 'N/A' ? `
                            <div class="detail-meta-label">Price:</div>
                            <div class="detail-meta-value">${item.currency} ${item.price}</div>
                        ` : ''}
                    </div>
                </div>
            </div>
            
            <div class="detail-actions">
                <button class="btn btn-primary favorite-detail" title="Add to favorites">
                    ${isFavorite ? '❤️ In Favorites' : '🤍 Add to Favorites'}
                </button>
                <button class="btn btn-secondary list-detail" title="Add to list">
                    📝 Add to List
                </button>
                ${item.previewLink ? `
                    <a href="${item.previewLink}" target="_blank" class="btn btn-secondary">
                        👁️ Preview
                    </a>
                ` : ''}
                ${item.buyLink ? `
                    <a href="${item.buyLink}" target="_blank" class="btn btn-secondary">
                        🛒 Buy
                    </a>
                ` : ''}
            </div>
            
            ${item.description ? `
                <div class="detail-description">
                    <h3>Description</h3>
                    <p>${item.description}</p>
                </div>
            ` : ''}
            
            <div class="detail-rating-section">
                <h3>Your Rating</h3>
                <div class="rating-input">
                    <input type="range" id="user-rating" min="0" max="5" value="${userRating}" step="1">
                    <span id="rating-display">${userRating}/5</span>
                </div>
            </div>
            
            <div class="review-section">
                <h3>Your Review</h3>
                <textarea id="user-review" class="review-textarea" placeholder="Write your review here..." maxlength="500">${userReview}</textarea>
                <small>${userReview.length}/500</small>
            </div>
            
            <button class="btn btn-primary save-details">💾 Save</button>
        `;
        
        this.attachDetailListeners();
    }

    /**
     * Attach detail listeners
     */
    attachDetailListeners() {
        if (!this.element || !this.currentItem) return;
        
        const contentDiv = this.element.querySelector('.detail-content');
        
        // Favorite button
        const favoriteBtn = contentDiv.querySelector('.favorite-detail');
        if (favoriteBtn) {
            favoriteBtn.addEventListener('click', () => this.handleFavorite());
        }
        
        // List button
        const listBtn = contentDiv.querySelector('.list-detail');
        if (listBtn) {
            listBtn.addEventListener('click', () => this.handleAddToList());
        }
        
        // Rating input
        const ratingInput = contentDiv.querySelector('#user-rating');
        const ratingDisplay = contentDiv.querySelector('#rating-display');
        if (ratingInput) {
            ratingInput.addEventListener('change', (e) => {
                const value = e.target.value;
                if (ratingDisplay) {
                    ratingDisplay.textContent = `${value}/5`;
                }
            });
        }
        
        // Review textarea
        const reviewTextarea = contentDiv.querySelector('#user-review');
        if (reviewTextarea) {
            reviewTextarea.addEventListener('input', (e) => {
                const small = contentDiv.querySelector('small');
                if (small) {
                    small.textContent = `${e.target.value.length}/500`;
                }
            });
        }
        
        // Save button
        const saveBtn = contentDiv.querySelector('.save-details');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.handleSave());
        }
    }

    /**
     * Handle favorite button click
     */
    handleFavorite() {
        if (!storage || !this.currentItem) return;
        
        const isFavorite = storage.isFavorite(this.currentItem.id);
        
        if (isFavorite) {
            storage.removeFromFavorites(this.currentItem.id);
        } else {
            storage.addToFavorites(this.currentItem);
        }
        
        // Update button
        const btn = this.element.querySelector('.favorite-detail');
        if (btn) {
            btn.textContent = !isFavorite ? '❤️ In Favorites' : '🤍 Add to Favorites';
        }
        
        const event = new CustomEvent('favorite-changed', {
            detail: { itemId: this.currentItem.id, isFavorite: !isFavorite }
        });
        this.element.dispatchEvent(event);
    }

    /**
     * Handle add to list
     */
    handleAddToList() {
        if (!this.currentItem) return;
        
        const event = new CustomEvent('add-to-list', {
            detail: { item: this.currentItem }
        });
        this.element.dispatchEvent(event);
    }

    /**
     * Handle save
     */
    handleSave() {
        if (!storage || !this.currentItem) return;
        
        const contentDiv = this.element.querySelector('.detail-content');
        const rating = parseInt(contentDiv.querySelector('#user-rating').value);
        const review = contentDiv.querySelector('#user-review').value;
        
        storage.rateItem(this.currentItem.id, rating);
        storage.saveReview(this.currentItem.id, review);
        
        // Show notification
        if (Notification) {
            Notification.success('✅ Saved successfully!');
        }
        
        const event = new CustomEvent('details-saved', {
            detail: { itemId: this.currentItem.id, rating, review }
        });
        this.element.dispatchEvent(event);
    }

    /**
     * Open modal
     */
    open() {
        if (!this.element) return;
        
        this.element.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        this.isOpen = true;
        
        const event = new CustomEvent('detail-opened');
        this.element.dispatchEvent(event);
    }

    /**
     * Close modal
     */
    close() {
        if (!this.element) return;
        
        this.element.style.display = 'none';
        document.body.style.overflow = 'auto';
        this.isOpen = false;
        this.currentItem = null;
        
        const event = new CustomEvent('detail-closed');
        this.element.dispatchEvent(event);
    }

    /**
     * Check if modal is open
     */
    isModalOpen() {
        return this.isOpen;
    }
}

console.log('✅ [Confide Academy] DetailView class loaded');