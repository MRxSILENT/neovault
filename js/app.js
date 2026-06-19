class UI {
    static currentPage = 'dashboard';
    static currentCategory = null;

    static init() {
        this.setupEventListeners();
        this.renderDashboard();
        this.updateStats();
        bookmarks.loadAllFavicons();
    }

    static setupEventListeners() {
        // Navigation
        document.querySelectorAll('[data-page]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const page = e.currentTarget.dataset.page;
                if (page === 'category') return;
                this.navigateTo(page);
            });
        });

        // Sidebar Toggle
        document.querySelector('.sidebar-toggle')?.addEventListener('click', () => {
            this.toggleSidebar();
        });

        // Search
        document.getElementById('searchInput')?.addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });

        // Add Bookmark
        document.getElementById('addBookmarkBtn')?.addEventListener('click', () => {
            this.openBookmarkModal();
        });

        // Theme Toggle
        document.getElementById('themeToggle')?.addEventListener('click', () => {
            theme.toggle();
        });

        document.getElementById('darkModeToggle')?.addEventListener('change', () => {
            theme.toggle();
        });

        // Settings
        document.getElementById('exportBtn')?.addEventListener('click', () => {
            ImportExport.export();
        });

        document.getElementById('importBtn')?.addEventListener('click', () => {
            ImportExport.import();
        });

        document.getElementById('clearDataBtn')?.addEventListener('click', () => {
            this.showConfirmation(
                'Clear All Data',
                'This will permanently delete all bookmarks and categories. This action cannot be undone.',
                {
                    ok: 'Clear All',
                    cancel: 'Cancel',
                    onOk: () => {
                        Storage.clearAll();
                        location.reload();
                    }
                }
            );
        });

        // Add Category
        document.getElementById('addCategoryBtn')?.addEventListener('click', () => {
            this.openCategoryModal();
        });

        // Bookmark Form
        document.getElementById('bookmarkForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleBookmarkSubmit();
        });

        // Category Form
        document.getElementById('categoryForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleCategorySubmit();
        });

        // Modal Close Buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                this.closeModal(modal);
            });
        });

        // Modal Overlays
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                this.closeModal(modal);
            });
        });

        // Modal Cancel Buttons
        document.getElementById('bookmarkModalCancel')?.addEventListener('click', () => {
            this.closeModal(document.getElementById('bookmarkModal'));
        });

        document.getElementById('categoryModalCancel')?.addEventListener('click', () => {
            this.closeModal(document.getElementById('categoryModal'));
        });
    }

    static navigateTo(page) {
        if (page === this.currentPage) return;

        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));

        this.currentPage = page;

        const pagElement = document.getElementById(`${page}-page`);
        if (pagElement) {
            pagElement.classList.add('active');
        }

        const navBtn = document.querySelector(`[data-page="${page}"]`);
        if (navBtn) {
            navBtn.classList.add('active');
        }

        switch (page) {
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'all-bookmarks':
                this.renderBookmarksGrid('all-bookmarks');
                break;
            case 'favorites':
                this.renderBookmarksGrid('favorites');
                break;
        }
    }

    static navigateToCategory(categoryId) {
        this.currentCategory = categoryId;
        const category = categories.getById(categoryId);
        if (!category) return;

        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));

        document.getElementById('category-page').classList.add('active');
        document.getElementById('categoryTitle').textContent = category.name;

        this.renderBookmarksGrid('category', categoryId);
    }

    static toggleSidebar() {
        const sidebar = document.querySelector('.sidebar');
        const mainContent = document.querySelector('.main-content');

        sidebar?.classList.toggle('collapsed');
        mainContent?.classList.toggle('sidebar-collapsed');

        const isCollapsed = sidebar?.classList.contains('collapsed');
        Storage.saveSetting('sidebarCollapsed', isCollapsed);
    }

    static renderDashboard() {
        this.updateStats();

        const recentGrid = document.getElementById('recentBookmarksGrid');
        if (!recentGrid) return;

        const recent = bookmarks.getRecentBookmarks(6);
        this.renderBookmarks(recentGrid, recent);
    }

    static renderBookmarksGrid(page, categoryId = null) {
        let bms = [];
        let gridId = '';

        switch (page) {
            case 'all-bookmarks':
                bms = bookmarks.getAll();
                gridId = 'allBookmarksGrid';
                break;
            case 'favorites':
                bms = bookmarks.getFavorites();
                gridId = 'favoritesGrid';
                break;
            case 'category':
                bms = bookmarks.getByCategory(categoryId);
                gridId = 'categoryBookmarksGrid';
                break;
        }

        const grid = document.getElementById(gridId);
        if (grid) {
            this.renderBookmarks(grid, bms);
        }
    }

    static renderBookmarks(container, bms) {
        if (!container) return;

        container.innerHTML = '';

        if (bms.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"/>
                        </svg>
                    </div>
                    <h3 class="empty-state-title">No bookmarks found</h3>
                    <p class="empty-state-text">Start by adding your first bookmark</p>
                </div>
            `;
            return;
        }

        bms.forEach((bm, index) => {
            const card = this.createBookmarkCard(bm, index);
            container.appendChild(card);
        });
    }

    static createBookmarkCard(bm, index) {
        const card = document.createElement('div');
        card.className = 'bookmark-card';
        card.dataset.bookmarkId = bm.id;
        card.draggable = true;

        const category = categories.getById(bm.category);
        const categoryColor = category?.color || '#4f46e5';

        let tagsHtml = '';
        if (bm.tags.length > 0) {
            tagsHtml = bm.tags.map(t => `<div class="card-tag-wrapper"><span class="card-tag" data-tag="${t}">#${t}</span></div>`).join('');
        }

        let notesHtml = '';
        if (bm.notes) {
            notesHtml = `<div class="card-notes">${this.escapeHtml(bm.notes)}</div>`;
        }

        const domain = new URL(bm.url).hostname.replace('www.', '');
        const title = this.escapeHtml(bm.title || domain);

        card.innerHTML = `
            <div class="card-header">
                <div class="card-favicon">
                    ${bm.favicon ? `<img src="${bm.favicon}" alt="${title}" onerror="this.parentElement.innerHTML='<div class=card-favicon-placeholder>${title.charAt(0).toUpperCase()}</div>'">` : `<div class="card-favicon-placeholder">${title.charAt(0).toUpperCase()}</div>`}
                </div>
                <div class="card-title-section">
                    <div class="card-title" title="${title}">${title}</div>
                    <div class="card-url" title="${bm.url}">${domain}</div>
                </div>
                <button class="card-favorite-btn ${bm.favorite ? 'favorited' : ''}" data-bookmark-id="${bm.id}" title="Toggle favorite">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                </button>
            </div>

            <div class="card-meta">
                <span class="card-category">
                    <span class="card-category-dot" style="background-color: ${categoryColor};"></span>
                    ${this.escapeHtml(category?.name || 'Uncategorized')}
                </span>
                <div class="card-tags">${tagsHtml}</div>
            </div>

            <div class="card-actions">
                <button class="card-action open-btn" data-bookmark-id="${bm.id}" title="Open">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                        <polyline points="15 3 21 3 21 9"/>
                        <line x1="10" y1="14" x2="21" y2="3"/>
                    </svg>
                    Open
                </button>
                <button class="card-action edit-btn" data-bookmark-id="${bm.id}" title="Edit">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                    Edit
                </button>
                <button class="card-action copy-btn" data-bookmark-id="${bm.id}" title="Copy URL">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
                        <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
                    </svg>
                    Copy
                </button>
                <button class="card-action delete-btn" data-bookmark-id="${bm.id}" title="Delete">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                    Delete
                </button>
            </div>

            ${notesHtml}
        `;

        // Event listeners for favorite
        card.querySelector('.card-favorite-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            bookmarks.toggleFavorite(bm.id);
            e.target.closest('.card-favorite-btn').classList.toggle('favorited');
            this.updateStats();
        });

        // Event listeners for tag deletion
        card.querySelectorAll('.card-tag-wrapper').forEach(wrapper => {
            const tag = wrapper.querySelector('.card-tag').dataset.tag;
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'card-tag-delete';
            deleteBtn.title = `Remove tag "${tag}"`;
            deleteBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>`;
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                bookmarks.removeTagFromBookmark(bm.id, tag);
                wrapper.style.animation = 'slideDown 150ms ease-out forwards';
                setTimeout(() => {
                    this.renderBookmarksGrid(this.currentPage, this.currentCategory);
                    this.renderTags();
                    this.showToast(`Tag removed from bookmark`, 'success');
                }, 150);
            });
            wrapper.appendChild(deleteBtn);
        });

        // Open bookmark
        card.querySelector('.open-btn').addEventListener('click', () => {
            window.open(bm.url, '_blank');
        });

        // Edit bookmark
        card.querySelector('.edit-btn').addEventListener('click', () => {
            this.openBookmarkModal(bm.id);
        });

        // Copy URL
        card.querySelector('.copy-btn').addEventListener('click', () => {
            navigator.clipboard.writeText(bm.url).then(() => {
                this.showToast('URL copied to clipboard', 'success');
            });
        });

        // Delete bookmark
        card.querySelector('.delete-btn').addEventListener('click', () => {
            this.showConfirmation(
                'Delete Bookmark',
                `Are you sure you want to delete "${title}"?`,
                {
                    ok: 'Delete',
                    cancel: 'Cancel',
                    onOk: () => {
                        bookmarks.delete(bm.id);
                        card.style.animation = 'slideDown 150ms ease-out forwards';
                        setTimeout(() => {
                            this.renderBookmarksGrid(this.currentPage, this.currentCategory);
                            this.updateStats();
                        }, 150);
                    }
                }
            );
        });

        return card;
    }

    static openBookmarkModal(id = null) {
        const modal = document.getElementById('bookmarkModal');
        const form = document.getElementById('bookmarkForm');
        const title = document.getElementById('bookmarkModalTitle');
        const titleInput = document.getElementById('bookmarkTitle');
        const urlInput = document.getElementById('bookmarkUrl');
        const categorySelect = document.getElementById('bookmarkCategory');
        const tagsInput = document.getElementById('bookmarkTags');
        const notesInput = document.getElementById('bookmarkNotes');
        const favoriteCheckbox = document.getElementById('bookmarkFavorite');

        // Reset form
        form.reset();
        favoriteCheckbox.checked = false;

        // Populate categories
        categorySelect.innerHTML = '<option value="">Select Category</option>';
        categories.getAll().forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.name;
            categorySelect.appendChild(option);
        });

        if (id) {
            const bm = bookmarks.getById(id);
            if (bm) {
                title.textContent = 'Edit Bookmark';
                titleInput.value = bm.title;
                urlInput.value = bm.url;
                categorySelect.value = bm.category;
                tagsInput.value = bm.tags.join(', ');
                notesInput.value = bm.notes;
                favoriteCheckbox.checked = bm.favorite;

                form.dataset.editId = id;
            }
        } else {
            title.textContent = 'Add Bookmark';
            form.dataset.editId = '';
        }

        // Real-time URL normalization and preview
        const urlHelper = document.getElementById('urlHelper');
        const updateUrlPreview = () => {
            if (urlInput.value.trim()) {
                const normalized = bookmarks.normalizeUrl(urlInput.value);
                if (normalized !== urlInput.value) {
                    urlHelper.textContent = `📎 Will be saved as: ${normalized}`;
                    urlHelper.style.display = 'block';
                } else {
                    urlHelper.style.display = 'none';
                }
            } else {
                urlHelper.style.display = 'none';
            }
        };

        // Remove old listeners before adding new ones
        const newUrlInput = urlInput.cloneNode(true);
        urlInput.parentNode.replaceChild(newUrlInput, urlInput);
        const urlInputNew = document.getElementById('bookmarkUrl');

        urlInputNew.addEventListener('input', updateUrlPreview);
        urlInputNew.addEventListener('blur', () => {
            if (urlInputNew.value.trim()) {
                urlInputNew.value = bookmarks.normalizeUrl(urlInputNew.value);
                updateUrlPreview();
            }
        });

        // Initial preview
        updateUrlPreview();

        this.openModal(modal);
        titleInput.focus();
    }

    static handleBookmarkSubmit() {
        const form = document.getElementById('bookmarkForm');
        const titleInput = document.getElementById('bookmarkTitle');
        const urlInput = document.getElementById('bookmarkUrl');
        const categorySelect = document.getElementById('bookmarkCategory');
        const tagsInput = document.getElementById('bookmarkTags');
        const notesInput = document.getElementById('bookmarkNotes');
        const favoriteCheckbox = document.getElementById('bookmarkFavorite');
        const editId = form.dataset.editId;

        // Normalize URL before validation
        let normalizedUrl = bookmarks.normalizeUrl(urlInput.value);

        try {
            new URL(normalizedUrl);
        } catch {
            this.showToast('Please enter a valid URL', 'error');
            return;
        }

        const data = {
            title: titleInput.value,
            url: normalizedUrl,
            category: categorySelect.value || 'default',
            tags: tagsInput.value.split(','),
            notes: notesInput.value,
            favorite: favoriteCheckbox.checked
        };

        if (editId) {
            bookmarks.update(editId, data);
            this.showToast('Bookmark updated', 'success');
        } else {
            bookmarks.create(data);
            this.showToast('Bookmark added', 'success');
        }

        this.closeModal(document.getElementById('bookmarkModal'));
        this.renderDashboard();
        this.updateStats();
    }

    static openCategoryModal(id = null) {
        const modal = document.getElementById('categoryModal');
        const form = document.getElementById('categoryForm');
        const title = document.getElementById('categoryModalTitle');
        const nameInput = document.getElementById('categoryName');
        const colorInput = document.getElementById('categoryColor');

        form.reset();

        if (id && id !== 'default') {
            const cat = categories.getById(id);
            if (cat) {
                title.textContent = 'Edit Category';
                nameInput.value = cat.name;
                colorInput.value = cat.color;
                form.dataset.editId = id;
            }
        } else {
            title.textContent = 'Add Category';
            nameInput.value = '';
            colorInput.value = '#4f46e5';
            form.dataset.editId = '';
        }

        this.openModal(modal);
        nameInput.focus();
    }

    static handleCategorySubmit() {
        const form = document.getElementById('categoryForm');
        const nameInput = document.getElementById('categoryName');
        const colorInput = document.getElementById('categoryColor');
        const editId = form.dataset.editId;

        if (!nameInput.value.trim()) {
            this.showToast('Category name is required', 'error');
            return;
        }

        if (editId) {
            categories.update(editId, nameInput.value, colorInput.value);
            this.showToast('Category updated', 'success');
        } else {
            categories.create(nameInput.value, colorInput.value);
            this.showToast('Category created', 'success');
        }

        this.closeModal(document.getElementById('categoryModal'));
        this.renderSidebar();
    }

    static renderSidebar() {
        this.renderCategories();
        this.renderTags();
    }

    static renderCategories() {
        const list = document.getElementById('categoriesList');
        if (!list) return;

        list.innerHTML = '';
        const counts = categories.getBookmarkCounts();

        categories.getAll().forEach(cat => {
            const item = document.createElement('button');
            item.className = 'category-item';
            if (this.currentCategory === cat.id) {
                item.classList.add('active');
            }

            const count = counts[cat.id] || 0;

            item.innerHTML = `
                <span class="category-dot" style="background-color: ${cat.color};"></span>
                <span class="category-name">${this.escapeHtml(cat.name)}</span>
                <span class="category-count">${count}</span>
                <div class="category-actions">
                    <button class="category-action-btn edit-cat" data-category-id="${cat.id}" title="Edit" ${cat.id === 'default' ? 'disabled' : ''}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                    <button class="category-action-btn delete-cat" data-category-id="${cat.id}" title="Delete" ${cat.id === 'default' ? 'disabled' : ''}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                    </button>
                </div>
            `;

            item.addEventListener('click', (e) => {
                if (e.target.closest('.category-action-btn')) return;
                this.navigateToCategory(cat.id);
            });

            const editBtn = item.querySelector('.edit-cat');
            if (editBtn && !editBtn.disabled) {
                editBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.openCategoryModal(cat.id);
                });
            }

            const deleteBtn = item.querySelector('.delete-cat');
            if (deleteBtn && !deleteBtn.disabled) {
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.showConfirmation(
                        'Delete Category',
                        `Are you sure you want to delete "${cat.name}"? Bookmarks will be moved to General.`,
                        {
                            ok: 'Delete',
                            cancel: 'Cancel',
                            onOk: () => {
                                categories.delete(cat.id);
                                this.renderSidebar();
                                this.renderDashboard();
                            }
                        }
                    );
                });
            }

            list.appendChild(item);
        });
    }

    static renderTags() {
        const list = document.getElementById('tagsList');
        if (!list) return;

        list.innerHTML = '';
        const tags = bookmarks.getTags();

        tags.forEach(tag => {
            const item = document.createElement('div');
            item.className = 'tag-item-wrapper';

            const tagBtn = document.createElement('button');
            tagBtn.className = 'tag-item';
            tagBtn.textContent = `#${tag}`;
            tagBtn.addEventListener('click', () => {
                const filtered = bookmarks.getByTag(tag);
                const grid = document.getElementById('allBookmarksGrid');
                if (grid) {
                    this.renderBookmarks(grid, filtered);
                }
            });

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'tag-delete-btn';
            deleteBtn.title = `Delete tag "${tag}" from all bookmarks`;
            deleteBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>`;
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.showConfirmation(
                    'Delete Tag',
                    `Remove tag "${tag}" from all bookmarks using it?`,
                    {
                        ok: 'Delete',
                        cancel: 'Cancel',
                        onOk: () => {
                            bookmarks.removeTagFromAll(tag);
                            this.renderTags();
                            this.renderBookmarksGrid(this.currentPage, this.currentCategory);
                            this.showToast(`Tag "${tag}" deleted`, 'success');
                        }
                    }
                );
            });

            item.appendChild(tagBtn);
            item.appendChild(deleteBtn);
            list.appendChild(item);
        });
    }

    static handleSearch(query) {
        if (!query.trim()) {
            this.renderBookmarksGrid(this.currentPage, this.currentCategory);
            return;
        }

        const results = bookmarks.search(query);
        const grid = document.getElementById('allBookmarksGrid');
        if (grid) {
            this.renderBookmarks(grid, results);
        }
    }

    static updateStats() {
        const totalCount = bookmarks.getAll().length;
        const favCount = bookmarks.getFavorites().length;
        const catCount = categories.getCount();
        const tagCount = bookmarks.getTags().length;

        this.animateCounter('totalBookmarksCount', totalCount);
        this.animateCounter('favoritesCount', favCount);
        this.animateCounter('categoriesCount', catCount);
        this.animateCounter('tagsCount', tagCount);
    }

    static animateCounter(elementId, target) {
        const element = document.getElementById(elementId);
        if (!element) return;

        const current = parseInt(element.textContent) || 0;
        if (current === target) return;

        const increment = target > current ? 1 : -1;
        const steps = Math.abs(target - current);
        const stepDuration = 300 / steps;

        let current_value = current;
        const interval = setInterval(() => {
            current_value += increment;
            element.textContent = current_value;

            if (current_value === target) {
                clearInterval(interval);
            }
        }, stepDuration);
    }

    static openModal(modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    static closeModal(modal) {
        if (!modal) return;
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    static showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        const messageEl = document.getElementById('toastMessage');

        messageEl.textContent = message;
        toast.className = `toast show ${type}`;

        setTimeout(() => {
            toast.classList.add('hide');
            setTimeout(() => {
                toast.classList.remove('show', 'hide');
            }, 250);
        }, 3000);
    }

    static showConfirmation(title, message, options = {}) {
        const modal = document.getElementById('confirmModal');
        const titleEl = document.getElementById('confirmTitle');
        const messageEl = document.getElementById('confirmMessage');
        const okBtn = document.getElementById('confirmOk');
        const cancelBtn = document.getElementById('confirmCancel');

        titleEl.textContent = title;
        messageEl.textContent = message;
        okBtn.textContent = options.ok || 'Confirm';
        cancelBtn.textContent = options.cancel || 'Cancel';

        const handleOk = () => {
            options.onOk?.();
            this.closeModal(modal);
            cleanup();
        };

        const handleCancel = () => {
            options.onCancel?.();
            this.closeModal(modal);
            cleanup();
        };

        const cleanup = () => {
            okBtn.removeEventListener('click', handleOk);
            cancelBtn.removeEventListener('click', handleCancel);
        };

        okBtn.addEventListener('click', handleOk);
        cancelBtn.addEventListener('click', handleCancel);

        this.openModal(modal);
    }

    static escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    UI.init();
    UI.renderSidebar();

    // Load sidebar state
    const settings = Storage.getSettings();
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');
    if (settings.sidebarCollapsed) {
        sidebar?.classList.add('collapsed');
        mainContent?.classList.add('sidebar-collapsed');
    }
});
