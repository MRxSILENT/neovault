class Bookmarks {
    constructor() {
        this.bookmarks = Storage.getBookmarks();
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    normalizeUrl(url) {
        if (!url.match(/^https?:\/\//i)) {
            return 'https://' + url;
        }
        return url;
    }

    create(data) {
        const bookmark = {
            id: this.generateId(),
            title: data.title.trim(),
            url: this.normalizeUrl(data.url.trim()),
            favicon: '',
            category: data.category || 'default',
            tags: data.tags.filter(t => t.trim()).map(t => t.trim().toLowerCase()),
            favorite: data.favorite || false,
            notes: data.notes || '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.bookmarks.unshift(bookmark);
        this.save();
        this.loadFavicon(bookmark);
        return bookmark;
    }

    update(id, data) {
        const index = this.bookmarks.findIndex(b => b.id === id);
        if (index === -1) return null;

        const bookmark = this.bookmarks[index];
        bookmark.title = data.title?.trim() || bookmark.title;
        bookmark.url = this.normalizeUrl(data.url?.trim() || bookmark.url);
        bookmark.category = data.category || bookmark.category;
        bookmark.tags = data.tags ? data.tags.filter(t => t.trim()).map(t => t.trim().toLowerCase()) : bookmark.tags;
        bookmark.notes = data.notes || bookmark.notes;
        bookmark.favorite = data.favorite !== undefined ? data.favorite : bookmark.favorite;
        bookmark.updatedAt = new Date().toISOString();

        this.save();
        return bookmark;
    }

    delete(id) {
        const index = this.bookmarks.findIndex(b => b.id === id);
        if (index === -1) return false;
        this.bookmarks.splice(index, 1);
        this.save();
        return true;
    }

    toggleFavorite(id) {
        const bookmark = this.bookmarks.find(b => b.id === id);
        if (bookmark) {
            bookmark.favorite = !bookmark.favorite;
            bookmark.updatedAt = new Date().toISOString();
            this.save();
        }
        return bookmark;
    }

    getById(id) {
        return this.bookmarks.find(b => b.id === id);
    }

    getAll() {
        return this.bookmarks;
    }

    getFavorites() {
        return this.bookmarks.filter(b => b.favorite);
    }

    getByCategory(categoryId) {
        return this.bookmarks.filter(b => b.category === categoryId);
    }

    getByTag(tag) {
        return this.bookmarks.filter(b => b.tags.includes(tag.toLowerCase()));
    }

    search(query) {
        const q = query.toLowerCase();
        return this.bookmarks.filter(b =>
            b.title.toLowerCase().includes(q) ||
            b.url.toLowerCase().includes(q) ||
            b.notes.toLowerCase().includes(q) ||
            b.tags.some(t => t.includes(q)) ||
            b.category.toLowerCase().includes(q)
        );
    }

    reorder(fromIndex, toIndex) {
        if (fromIndex === toIndex) return;
        const [item] = this.bookmarks.splice(fromIndex, 1);
        this.bookmarks.splice(toIndex, 0, item);
        this.save();
    }

    moveToCategory(id, categoryId) {
        const bookmark = this.bookmarks.find(b => b.id === id);
        if (bookmark) {
            bookmark.category = categoryId;
            bookmark.updatedAt = new Date().toISOString();
            this.save();
        }
        return bookmark;
    }

    duplicate(id) {
        const original = this.getById(id);
        if (!original) return null;

        return this.create({
            title: original.title + ' (copy)',
            url: original.url,
            category: original.category,
            tags: original.tags,
            favorite: false,
            notes: original.notes
        });
    }

    getRecentBookmarks(limit = 6) {
        return this.bookmarks.slice(0, limit);
    }

    getTags() {
        const tags = new Set();
        this.bookmarks.forEach(b => {
            b.tags.forEach(t => tags.add(t));
        });
        return Array.from(tags).sort();
    }

    removeTagFromAll(tag) {
        const tagLower = tag.toLowerCase();
        this.bookmarks.forEach(b => {
            b.tags = b.tags.filter(t => t !== tagLower);
            b.updatedAt = new Date().toISOString();
        });
        this.save();
    }

    removeTagFromBookmark(bookmarkId, tag) {
        const bookmark = this.bookmarks.find(b => b.id === bookmarkId);
        if (bookmark) {
            bookmark.tags = bookmark.tags.filter(t => t !== tag.toLowerCase());
            bookmark.updatedAt = new Date().toISOString();
            this.save();
        }
        return bookmark;
    }

    loadFavicon(bookmark) {
        try {
            const url = new URL(bookmark.url);
            const domain = url.hostname;
            bookmark.favicon = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
        } catch (e) {
            bookmark.favicon = '';
        }
    }

    loadAllFavicons() {
        this.bookmarks.forEach(b => {
            if (!b.favicon) {
                this.loadFavicon(b);
            }
        });
        this.save();
    }

    save() {
        Storage.saveBookmarks(this.bookmarks);
    }

    exportJSON() {
        return JSON.stringify({
            version: '3.0.0',
            exportedAt: new Date().toISOString(),
            bookmarks: this.bookmarks,
            categories: Storage.getCategories()
        }, null, 2);
    }

    importJSON(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            if (!data.bookmarks || !Array.isArray(data.bookmarks)) {
                throw new Error('Invalid bookmark data');
            }

            this.bookmarks = data.bookmarks;
            this.save();
            this.loadAllFavicons();
            return true;
        } catch (e) {
            console.error('Import error:', e);
            return false;
        }
    }
}

const bookmarks = new Bookmarks();
