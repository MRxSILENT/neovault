class Categories {
    constructor() {
        this.categories = Storage.getCategories();
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    create(name, color) {
        const category = {
            id: this.generateId(),
            name: name.trim(),
            color: color || '#4f46e5',
            createdAt: new Date().toISOString()
        };

        this.categories.push(category);
        this.save();
        return category;
    }

    update(id, name, color) {
        const category = this.categories.find(c => c.id === id);
        if (category) {
            category.name = name.trim();
            category.color = color || category.color;
            this.save();
        }
        return category;
    }

    delete(id) {
        if (id === 'default') return false;

        const index = this.categories.findIndex(c => c.id === id);
        if (index === -1) return false;

        this.categories.splice(index, 1);

        const affectedBookmarks = bookmarks.getByCategory(id);
        affectedBookmarks.forEach(b => {
            b.category = 'default';
        });
        bookmarks.save();

        this.save();
        return true;
    }

    getById(id) {
        return this.categories.find(c => c.id === id);
    }

    getAll() {
        return this.categories;
    }

    getCount() {
        return this.categories.length;
    }

    getBookmarkCounts() {
        const counts = {};
        this.categories.forEach(c => {
            counts[c.id] = bookmarks.getByCategory(c.id).length;
        });
        return counts;
    }

    save() {
        Storage.saveCategories(this.categories);
    }
}

const categories = new Categories();
