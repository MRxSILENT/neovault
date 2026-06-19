# NeoVault D v3

A premium, production-ready bookmark manager web application built with pure HTML5, CSS3, and Vanilla JavaScript—no frameworks, no build process. Deploy directly to GitHub Pages.

## Features

### Core Functionality
- ⭐ **Bookmark Management** - Add, edit, delete, duplicate bookmarks with full CRUD operations
- 🎨 **Smart Organization** - Categories with custom colors, unlimited tags, full-text search
- ❤️ **Favorites** - Mark important bookmarks and access them instantly
- 🔄 **Drag & Drop** - Reorder bookmarks and move between categories
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile

### User Experience
- 🌓 **Dark/Light Mode** - Beautiful glassmorphism design with smooth theme switching
- 🎯 **Command Palette** - Keyboard-driven navigation (Ctrl+K)
- 🔍 **Instant Search** - Real-time search across titles, URLs, tags, and notes
- 📊 **Dashboard** - Overview with animated statistics and recent bookmarks
- 🚀 **Smooth Animations** - Polished transitions and micro-interactions

### Data Management
- 💾 **LocalStorage Persistence** - All data saved locally, no server required
- 📥 **Import/Export** - Full JSON backup and restore functionality
- 🔐 **Browser-Based** - Complete privacy, no data ever leaves your device
- ⚡ **No Dependencies** - Pure vanilla code, instant loading

### Design
- Modern glassmorphism with backdrop blur effects
- Neon accent colors with smooth gradients
- 16-24px rounded corners throughout
- Raindrop.io-inspired organization + Arc Browser aesthetics + Linear.app polish + Apple-level UI smoothness
- Professional SaaS appearance

## File Structure

```
LinkVault/
├── index.html                 # Main HTML file
├── css/
│   ├── main.css              # Core styles, layout, variables
│   ├── sidebar.css           # Sidebar and navigation styling
│   ├── cards.css             # Bookmark card styling
│   └── modal.css             # Modal and toast styling
├── js/
│   ├── storage.js            # LocalStorage management
│   ├── theme.js              # Dark/light mode handling
│   ├── bookmarks.js          # Bookmark CRUD operations
│   ├── categories.js         # Category management
│   ├── commandPalette.js     # Command palette logic
│   ├── dragdrop.js           # Drag and drop functionality
│   ├── importExport.js       # Import/export handling
│   └── app.js                # Main UI and event handling
└── README.md                 # This file
```

## Quick Start

### Local Development
1. Clone or download the repository
2. Open `index.html` in your web browser
3. Start managing bookmarks immediately

No build process, no dependencies, no configuration needed.

### Deploy to GitHub Pages
1. Create a repository named `username.github.io`
2. Copy all files to the repository root
3. Push to GitHub
4. Access at `https://username.github.io/`

Or create a `/docs` folder in any repo:
1. Copy all files to `/docs` folder
2. Go to Settings > Pages > Source > Deploy from branch
3. Select main branch, /docs folder
4. Access at `https://username.github.io/repo-name/`

## Usage

### Adding Bookmarks
- Click the **+** button in the top-right corner
- Or use Command Palette: `Ctrl+K` → "Add Bookmark"
- Fill in title, URL, category, tags, and optional notes
- URL normalization handles missing `https://` automatically

### Organizing
- **Categories**: Create custom categories with distinct colors
- **Tags**: Add multiple tags to bookmarks for flexible filtering
- **Drag & Drop**: Reorder bookmarks by dragging cards
- **Search**: Real-time search across all bookmark properties

### Command Palette
Press `Ctrl+K` to open the command palette:
- Navigate pages (Dashboard, All Bookmarks, Favorites, Settings)
- Add bookmarks
- Toggle theme
- Search bookmarks
- Switch categories
- Export/Import data

### Keyboard Shortcuts
- `Ctrl+K` - Open command palette
- `Arrow Up/Down` - Navigate in command palette
- `Enter` - Execute selected command
- `Escape` - Close modals

### Data Management
- **Export**: Settings → Export Bookmarks (downloads JSON file)
- **Import**: Settings → Import Bookmarks (merges or replaces)
- **Clear**: Settings → Clear All Data (permanent deletion)

## Bookmark Schema

Each bookmark stores:
```javascript
{
  id: "unique-id",
  title: "Bookmark Title",
  url: "https://example.com",
  favicon: "favicon-url",
  category: "category-id",
  tags: ["tag1", "tag2"],
  favorite: false,
  notes: "Optional notes",
  createdAt: "2024-01-01T12:00:00Z",
  updatedAt: "2024-01-01T12:00:00Z"
}
```

## Storage Structure

All data stored in browser LocalStorage:
- `neovault_bookmarks` - Array of bookmark objects
- `neovault_categories` - Array of category objects
- `neovault_settings` - User preferences (theme, sidebar state)

## Browser Support

Works on all modern browsers:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance

- **Zero Dependencies**: No external libraries
- **Instant Loading**: Pure static files
- **Efficient Rendering**: DOM-based updates
- **Lazy Favicon Loading**: Google's favicon service
- **Smooth Animations**: CSS transitions and requestAnimationFrame
- **LocalStorage Optimization**: Efficient JSON serialization

## Accessibility

- Full keyboard navigation
- ARIA labels on interactive elements
- Semantic HTML structure
- Focus states on all buttons
- Screen reader compatible

## Customization

### Colors
Edit CSS variables in `css/main.css`:
```css
:root {
    --primary: #4f46e5;
    --secondary: #ec4899;
    --accent: #06b6d4;
    /* ... more colors */
}
```

### Theme
Modify dark/light mode colors in CSS variables:
```css
body.light-mode {
    --bg-primary: var(--bg-primary-light);
    /* ... light mode colors */
}
```

### Spacing & Radius
Adjust spacing scale and border radius:
```css
:root {
    --spacing-lg: 1.5rem;
    --radius-lg: 16px;
}
```

## Tips & Tricks

### Bulk Import
Export from another tool and convert to NeoVault format, then import.

### URL Shortcuts
Bookmarks intelligently handle URLs:
- `google.com` → `https://google.com`
- `https://example.com` → stored as-is

### Tag-Based Organization
Use tags creatively for flexible filtering without category limits.

### Favorites for Quick Access
Star your most-used bookmarks for instant dashboard access.

### Drag Reordering
Change bookmark order by dragging—persists automatically.

### Mobile Optimization
On mobile, the sidebar becomes a slide-out drawer for better screen space.

## Privacy

- 🔒 **100% Local**: All data stays on your device
- 🌐 **Works Offline**: No internet required after loading
- 📊 **No Analytics**: No tracking or telemetry
- 🔐 **No Servers**: No backups, no cloud sync (use export for backups)

## Limitations

- Single device/browser (no sync across devices)
- LocalStorage size limit (~5-10MB depending on browser)
- No collaboration features
- No cloud backup (manual export recommended)

## FAQ

**Q: Is my data safe?**
A: Yes. All data is stored locally in your browser using LocalStorage. No data ever leaves your device.

**Q: Can I export my bookmarks?**
A: Yes. Use Settings → Export Bookmarks to download a JSON file that you can back up or import later.

**Q: Can I use this on multiple devices?**
A: Each device has its own LocalStorage. Use export/import to transfer bookmarks between devices.

**Q: What happens if I clear my browser data?**
A: Your bookmarks will be deleted. Always keep a backup export file.

**Q: Can I contribute improvements?**
A: This is a complete standalone application. Feel free to fork and customize for your needs.

## Version

**NeoVault D v3.0.0** - Production Ready

Built with pure HTML5, CSS3, and Vanilla JavaScript.
No frameworks. No build process. No external dependencies.

---

**Ready to use. Deploy anywhere. Zero compromises.**
