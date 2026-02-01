/* ============================================
   HEADER - Search, Navigation, Theme Toggle
   ============================================ */

class Header {
    constructor(elementId = 'header') {
        this.element = document.getElementById(elementId);
        this.searchInput = null;
        this.autocompleteList = null;
        this.navButtons = null;
        this.currentView = 'browse';
        
        this.initHeader();
    }

    /**
     * Initialize header elements
     */
    initHeader() {
        this.searchInput = document.getElementById('search-input');
        this.autocompleteList = document.getElementById('autocomplete-list');
        this.navButtons = document.querySelectorAll('.nav-button');
        
        if (!this.searchInput) {
            console.error('Search input not found');
            return;
        }

        this.attachEventListeners();
        this.loadPreferences();
        console.log('✅ [BookVault] Header initialized');
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        // Search input events
        this.searchInput.addEventListener(
            'input',
            debounce((e) => this.handleSearchInput(e), 300)
        );
        
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearch();
            }
        });
        
        this.searchInput.addEventListener('focus', () => {
            if (this.searchInput.value) {
                this.showAutocomplete();
            }
        });
        
        // Navigation buttons
        if (this.navButtons) {
            this.navButtons.forEach(btn => {
                btn.addEventListener('click', (e) => this.handleNavClick(e));
            });
        }
        
        // Dark mode toggle
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleDarkMode());
        }
        
        // Clear search button
        const clearBtn = document.getElementById('clear-search');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearSearch());
        }
        
        // Click outside autocomplete
        document.addEventListener('click', (e) => {
            if (e.target !== this.searchInput && e.target.closest('.autocomplete-item') === null) {
                this.hideAutocomplete();
            }
        });
    }

    /**
     * Handle search input
     */
    async handleSearchInput(event) {
        const query = event.target.value.trim();
        
        if (query.length === 0) {
            this.hideAutocomplete();
            return;
        }
        
        if (query.length < 2) return;
        
        try {
            // Get autocomplete suggestions
            const suggestions = await booksAPI.getAutocompleteSuggestions(query);
            this.displayAutocomplete(suggestions);
        } catch (error) {
            console.error('Autocomplete error:', error);
            this.hideAutocomplete();
        }
    }

    /**
     * Display autocomplete suggestions
     */
    displayAutocomplete(suggestions) {
        if (!this.autocompleteList) return;
        
        if (!suggestions || suggestions.length === 0) {
            this.hideAutocomplete();
            return;
        }
        
        this.autocompleteList.innerHTML = '';
        
        suggestions.slice(0, 8).forEach((suggestion, index) => {
            const item = document.createElement('div');
            item.className = 'autocomplete-item';
            item.textContent = suggestion;
            item.addEventListener('click', () => {
                this.searchInput.value = suggestion;
                this.handleSearch();
            });
            this.autocompleteList.appendChild(item);
        });
        
        this.showAutocomplete();
    }

    /**
     * Show autocomplete list
     */
    showAutocomplete() {
        if (this.autocompleteList) {
            this.autocompleteList.classList.add('active');
        }
    }

    /**
     * Hide autocomplete list
     */
    hideAutocomplete() {
        if (this.autocompleteList) {
            this.autocompleteList.classList.remove('active');
        }
    }

    /**
     * Perform search
     */
    handleSearch() {
        const query = this.searchInput.value.trim();
        
        if (query.length < 2) {
            alert('Please enter at least 2 characters');
            return;
        }
        
        this.hideAutocomplete();
        
        // Save to search history
        if (storage) {
            storage.addToSearchHistory(query);
        }
        
        // Emit search event
        const searchEvent = new CustomEvent('search', {
            detail: { query }
        });
        this.element.dispatchEvent(searchEvent);
    }

    /**
     * Clear search input
     */
    clearSearch() {
        this.searchInput.value = '';
        this.hideAutocomplete();
        this.searchInput.focus();
        
        const clearEvent = new CustomEvent('search-cleared');
        this.element.dispatchEvent(clearEvent);
    }

    /**
     * Handle navigation button click
     */
    handleNavClick(event) {
        const button = event.target.closest('.nav-button');
        if (!button) return;
        
        const view = button.dataset.view;
        
        // Update active state
        this.navButtons.forEach(btn => {
            btn.classList.remove('active');
        });
        button.classList.add('active');
        
        this.currentView = view;
        
        // Emit view change event
        const viewEvent = new CustomEvent('view-changed', {
            detail: { view }
        });
        this.element.dispatchEvent(viewEvent);
    }

    /**
     * Toggle dark mode
     */
    toggleDarkMode() {
        const isDark = document.body.classList.toggle('dark-mode');
        
        // Save preference
        if (storage) {
            const prefs = storage.getUserPreferences();
            prefs.darkMode = isDark;
            storage.setUserPreferences(prefs);
        }
        
        // Emit theme change event
        const themeEvent = new CustomEvent('theme-changed', {
            detail: { isDark }
        });
        this.element.dispatchEvent(themeEvent);
    }

    /**
     * Load user preferences
     */
    loadPreferences() {
        if (!storage) return;
        
        const prefs = storage.getUserPreferences();
        
        // Apply dark mode
        if (prefs.darkMode) {
            document.body.classList.add('dark-mode');
        }
    }

    /**
     * Get current search query
     */
    getSearchQuery() {
        return this.searchInput ? this.searchInput.value.trim() : '';
    }

    /**
     * Set search query
     */
    setSearchQuery(query) {
        if (this.searchInput) {
            this.searchInput.value = query;
        }
    }

    /**
     * Get current view
     */
    getCurrentView() {
        return this.currentView;
    }

    /**
     * Set active navigation button
     */
    setActiveNav(view) {
        if (this.navButtons) {
            this.navButtons.forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.view === view) {
                    btn.classList.add('active');
                }
            });
        }
        this.currentView = view;
    }

    /**
     * Enable/disable search input
     */
    setSearchEnabled(enabled) {
        if (this.searchInput) {
            this.searchInput.disabled = !enabled;
        }
    }

    /**
     * Focus search input
     */
    focusSearch() {
        if (this.searchInput) {
            this.searchInput.focus();
        }
    }

    /**
     * Show loading state
     */
    showLoading() {
        this.setSearchEnabled(false);
        // Can add visual indicator here
    }

    /**
     * Hide loading state
     */
    hideLoading() {
        this.setSearchEnabled(true);
    }
}

console.log('✅ [Confide Academy] Header class loaded');