class CommandPalette {
    constructor() {
        this.modal = document.getElementById('commandPaletteModal');
        this.input = document.getElementById('commandInput');
        this.list = document.getElementById('commandList');
        this.selectedIndex = 0;
        this.commands = [];
        this.filteredCommands = [];
        this.init();
    }

    init() {
        document.addEventListener('keydown', (e) => this.handleKeydown(e));
        this.input?.addEventListener('input', (e) => this.handleInput(e));
        document.getElementById('commandPaletteBtn')?.addEventListener('click', () => this.open());

        this.registerCommands();
    }

    registerCommands() {
        this.commands = [
            {
                id: 'add-bookmark',
                title: 'Add Bookmark',
                description: 'Create a new bookmark',
                icon: '➕',
                action: () => UI.openBookmarkModal()
            },
            {
                id: 'toggle-theme',
                title: 'Toggle Theme',
                description: 'Switch between dark and light mode',
                icon: '🌙',
                action: () => theme.toggle()
            },
            {
                id: 'go-dashboard',
                title: 'Dashboard',
                description: 'Go to dashboard',
                icon: '📊',
                action: () => UI.navigateTo('dashboard')
            },
            {
                id: 'go-bookmarks',
                title: 'All Bookmarks',
                description: 'View all bookmarks',
                icon: '📑',
                action: () => UI.navigateTo('all-bookmarks')
            },
            {
                id: 'go-favorites',
                title: 'Favorites',
                description: 'View favorite bookmarks',
                icon: '⭐',
                action: () => UI.navigateTo('favorites')
            },
            {
                id: 'go-settings',
                title: 'Settings',
                description: 'Open settings page',
                icon: '⚙️',
                action: () => UI.navigateTo('settings')
            },
            {
                id: 'export-data',
                title: 'Export Data',
                description: 'Export all bookmarks as JSON',
                icon: '💾',
                action: () => ImportExport.export()
            },
            {
                id: 'import-data',
                title: 'Import Data',
                description: 'Import bookmarks from JSON',
                icon: '📂',
                action: () => ImportExport.import()
            }
        ];

        categories.getAll().forEach(cat => {
            this.commands.push({
                id: `category-${cat.id}`,
                title: cat.name,
                description: 'View category',
                icon: '📁',
                action: () => UI.navigateToCategory(cat.id)
            });
        });
    }

    handleKeydown(e) {
        if (e.ctrlKey && e.key === 'k') {
            e.preventDefault();
            this.open();
        }

        if (!this.modal.classList.contains('active')) return;

        switch (e.key) {
            case 'ArrowUp':
                e.preventDefault();
                this.selectPrevious();
                break;
            case 'ArrowDown':
                e.preventDefault();
                this.selectNext();
                break;
            case 'Enter':
                e.preventDefault();
                this.executeSelected();
                break;
            case 'Escape':
                e.preventDefault();
                this.close();
                break;
        }
    }

    handleInput(e) {
        const query = e.target.value.toLowerCase();
        this.filterCommands(query);
        this.selectedIndex = 0;
        this.render();
    }

    filterCommands(query) {
        if (!query) {
            this.filteredCommands = this.commands;
        } else {
            this.filteredCommands = this.commands.filter(cmd =>
                cmd.title.toLowerCase().includes(query) ||
                cmd.description.toLowerCase().includes(query)
            );
        }
    }

    selectNext() {
        this.selectedIndex = (this.selectedIndex + 1) % this.filteredCommands.length;
        this.scrollIntoView();
    }

    selectPrevious() {
        this.selectedIndex = (this.selectedIndex - 1 + this.filteredCommands.length) % this.filteredCommands.length;
        this.scrollIntoView();
    }

    scrollIntoView() {
        const items = this.list.querySelectorAll('.command-item');
        if (items[this.selectedIndex]) {
            items[this.selectedIndex].scrollIntoView({ block: 'nearest' });
        }
    }

    executeSelected() {
        if (this.filteredCommands[this.selectedIndex]) {
            this.filteredCommands[this.selectedIndex].action();
            this.close();
        }
    }

    render() {
        this.list.innerHTML = '';

        if (this.filteredCommands.length === 0) {
            this.list.innerHTML = '<div class="command-empty">No commands found</div>';
            return;
        }

        this.filteredCommands.forEach((cmd, index) => {
            const item = document.createElement('div');
            item.className = `command-item ${index === this.selectedIndex ? 'selected' : ''}`;
            item.innerHTML = `
                <div class="command-item-icon">${cmd.icon}</div>
                <div class="command-item-content">
                    <div class="command-item-title">${cmd.title}</div>
                    <div class="command-item-description">${cmd.description}</div>
                </div>
            `;
            item.addEventListener('click', () => {
                this.selectedIndex = index;
                this.executeSelected();
            });
            item.addEventListener('mouseenter', () => {
                this.selectedIndex = index;
                this.render();
            });
            this.list.appendChild(item);
        });
    }

    open() {
        this.modal.classList.add('active');
        this.input.focus();
        this.input.value = '';
        this.filterCommands('');
        this.selectedIndex = 0;
        this.render();
    }

    close() {
        this.modal.classList.remove('active');
        this.input.value = '';
    }
}

const commandPalette = new CommandPalette();
