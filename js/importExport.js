class ImportExport {
    static export() {
        const jsonData = bookmarks.exportJSON();
        const blob = new Blob([jsonData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `neovault-bookmarks-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        UI.showToast(`Exported ${bookmarks.getAll().length} bookmarks`, 'success');
    }

    static import() {
        const input = document.getElementById('importFile');
        input.click();
    }

    static handleImport(event) {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const jsonData = e.target.result;
                const data = JSON.parse(jsonData);

                if (!data.bookmarks || !Array.isArray(data.bookmarks)) {
                    throw new Error('Invalid file format');
                }

                if (bookmarks.getAll().length > 0) {
                    UI.showConfirmation(
                        'Import Bookmarks',
                        'Merge with existing bookmarks or replace them?',
                        {
                            ok: 'Replace All',
                            cancel: 'Merge',
                            onOk: () => {
                                bookmarks.bookmarks = [];
                                bookmarks.save();
                                this.performImport(jsonData);
                            },
                            onCancel: () => {
                                this.performImport(jsonData);
                            }
                        }
                    );
                } else {
                    this.performImport(jsonData);
                }
            } catch (error) {
                UI.showToast('Failed to import: ' + error.message, 'error');
            }
        };
        reader.readAsText(file);
        event.target.value = '';
    }

    static performImport(jsonData) {
        try {
            const data = JSON.parse(jsonData);

            const existingBookmarks = bookmarks.getAll();
            const newBookmarks = data.bookmarks.filter(b => {
                return !existingBookmarks.some(eb => eb.url === b.url);
            });

            newBookmarks.forEach(b => {
                bookmarks.bookmarks.push({
                    ...b,
                    id: bookmarks.generateId(),
                    createdAt: b.createdAt || new Date().toISOString(),
                    updatedAt: b.updatedAt || new Date().toISOString()
                });
            });

            if (data.categories) {
                data.categories.forEach(cat => {
                    if (cat.id !== 'default' && !categories.getById(cat.id)) {
                        categories.create(cat.name, cat.color);
                    }
                });
            }

            bookmarks.save();
            categories.save();
            bookmarks.loadAllFavicons();

            UI.renderDashboard();
            UI.showToast(`Imported ${newBookmarks.length} bookmarks`, 'success');
        } catch (error) {
            UI.showToast('Import failed: ' + error.message, 'error');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const importFile = document.getElementById('importFile');
    if (importFile) {
        importFile.addEventListener('change', (e) => ImportExport.handleImport(e));
    }
});
