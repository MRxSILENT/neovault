class DragDrop {
    constructor() {
        this.draggedElement = null;
        this.draggedId = null;
        this.sourceContainer = null;
        this.init();
    }

    init() {
        document.addEventListener('dragstart', (e) => this.handleDragStart(e));
        document.addEventListener('dragover', (e) => this.handleDragOver(e));
        document.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        document.addEventListener('drop', (e) => this.handleDrop(e));
        document.addEventListener('dragend', (e) => this.handleDragEnd(e));
    }

    handleDragStart(e) {
        const card = e.target.closest('.bookmark-card');
        if (!card) return;

        this.draggedElement = card;
        this.draggedId = card.dataset.bookmarkId;
        this.sourceContainer = card.closest('.bookmarks-grid');

        card.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', this.draggedId);
    }

    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';

        const card = e.target.closest('.bookmark-card');
        const grid = e.target.closest('.bookmarks-grid');

        if (grid && this.draggedElement && this.draggedElement !== card) {
            grid.classList.add('drag-active');
        }

        if (card && this.draggedElement && this.draggedElement !== card) {
            const rect = card.getBoundingClientRect();
            const midpoint = rect.left + rect.width / 2;

            if (e.clientX < midpoint) {
                card.classList.add('drag-over');
            } else {
                card.classList.remove('drag-over');
            }
        }
    }

    handleDragLeave(e) {
        if (e.target === e.currentTarget) {
            e.currentTarget.classList.remove('drag-active');
        }

        const card = e.target.closest('.bookmark-card');
        if (card) {
            card.classList.remove('drag-over');
        }
    }

    handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();

        const targetCard = e.target.closest('.bookmark-card');
        const targetGrid = e.target.closest('.bookmarks-grid');

        if (!targetGrid || !this.draggedId) return;

        targetGrid.classList.remove('drag-active');

        if (targetCard && targetCard !== this.draggedElement) {
            const cards = Array.from(targetGrid.querySelectorAll('.bookmark-card'));
            const draggedIndex = cards.findIndex(c => c === this.draggedElement);
            const targetIndex = cards.findIndex(c => c === targetCard);

            if (draggedIndex !== -1 && targetIndex !== -1) {
                bookmarks.reorder(draggedIndex, targetIndex);
                UI.renderBookmarksGrid(UI.currentPage);
            }
        }

        if (targetCard) {
            targetCard.classList.remove('drag-over');
        }
    }

    handleDragEnd(e) {
        if (this.draggedElement) {
            this.draggedElement.classList.remove('dragging');
        }

        const grid = document.querySelector('.bookmarks-grid.drag-active');
        if (grid) {
            grid.classList.remove('drag-active');
        }

        document.querySelectorAll('.bookmark-card.drag-over').forEach(card => {
            card.classList.remove('drag-over');
        });

        this.draggedElement = null;
        this.draggedId = null;
        this.sourceContainer = null;
    }
}

const dragDrop = new DragDrop();
