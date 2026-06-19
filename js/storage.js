const STORAGE_KEYS = {
    bookmarks: 'neovault_bookmarks',
    categories: 'neovault_categories',
    settings: 'neovault_settings'
};

class Storage {
    static getBookmarks() {
        const data = localStorage.getItem(STORAGE_KEYS.bookmarks);
        return data ? JSON.parse(data) : [];
    }

    static saveBookmarks(bookmarks) {
        localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarks));
    }

    static getCategories() {
        const data = localStorage.getItem(STORAGE_KEYS.categories);
        if (!data) {
            const defaultCategories = [
                { id: 'default', name: 'General', color: '#4f46e5' }
            ];
            this.saveCategories(defaultCategories);
            return defaultCategories;
        }
        return JSON.parse(data);
    }

    static saveCategories(categories) {
        localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
    }

    static getSettings() {
        const data = localStorage.getItem(STORAGE_KEYS.settings);
        return data ? JSON.parse(data) : {
            theme: 'dark',
            sidebarCollapsed: false
        };
    }

    static saveSetting(key, value) {
        const settings = this.getSettings();
        settings[key] = value;
        localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    }

    static clearAll() {
        localStorage.removeItem(STORAGE_KEYS.bookmarks);
        localStorage.removeItem(STORAGE_KEYS.categories);
        localStorage.removeItem(STORAGE_KEYS.settings);
    }
}
