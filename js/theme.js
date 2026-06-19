class Theme {
    constructor() {
        this.isDark = true;
        this.init();
    }

    init() {
        const settings = Storage.getSettings();
        this.isDark = settings.theme !== 'light';
        this.apply();
    }

    toggle() {
        this.isDark = !this.isDark;
        this.apply();
        Storage.saveSetting('theme', this.isDark ? 'dark' : 'light');
    }

    apply() {
        const body = document.body;
        const themeToggle = document.getElementById('themeToggle');
        const sunIcon = themeToggle?.querySelector('.sun-icon');
        const moonIcon = themeToggle?.querySelector('.moon-icon');
        const darkModeToggle = document.getElementById('darkModeToggle');

        if (this.isDark) {
            body.classList.remove('light-mode');
            if (sunIcon) sunIcon.style.display = 'block';
            if (moonIcon) moonIcon.style.display = 'none';
            if (darkModeToggle) darkModeToggle.checked = true;
        } else {
            body.classList.add('light-mode');
            if (sunIcon) sunIcon.style.display = 'none';
            if (moonIcon) moonIcon.style.display = 'block';
            if (darkModeToggle) darkModeToggle.checked = false;
        }
    }
}

const theme = new Theme();
