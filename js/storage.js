// Utility functions to manage bookmarks in LocalStorage
const STORAGE_KEY = 'bookmarkManagerData';
const THEME_KEY = 'bookmarkManagerTheme';

function getBookmarks() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
        return [];
    }
    try {
        return JSON.parse(stored);
    } catch (error) {
        console.error('Unable to parse stored bookmarks:', error);
        return [];
    }
}

function saveBookmarks(bookmarks) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
}

function addBookmark(bookmark) {
    const allBookmarks = getBookmarks();
    allBookmarks.push(bookmark);
    saveBookmarks(allBookmarks);
    return bookmark;
}

function updateBookmark(updatedBookmark) {
    const bookmarks = getBookmarks();
    const index = bookmarks.findIndex((item) => item.id === updatedBookmark.id);
    if (index !== -1) {
        bookmarks[index] = updatedBookmark;
        saveBookmarks(bookmarks);
    }
}

function deleteBookmark(id) {
    const bookmarks = getBookmarks();
    const filtered = bookmarks.filter((item) => item.id !== id);
    saveBookmarks(filtered);
}

function toggleFavorite(id) {
    const bookmarks = getBookmarks();
    const updated = bookmarks.map((item) => {
        if (item.id === id) {
            return { ...item, favorite: !item.favorite };
        }
        return item;
    });
    saveBookmarks(updated);
    return updated.find((item) => item.id === id);
}

function getFavorites() {
    return getBookmarks().filter((bookmark) => bookmark.favorite);
}

function searchBookmarks(query) {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
        return getBookmarks();
    }
    return getBookmarks().filter((bookmark) => {
        const tagsText = bookmark.tags.join(' ').toLowerCase();
        return (
            bookmark.title.toLowerCase().includes(normalizedQuery) ||
            bookmark.url.toLowerCase().includes(normalizedQuery) ||
            bookmark.description.toLowerCase().includes(normalizedQuery) ||
            bookmark.category.toLowerCase().includes(normalizedQuery) ||
            tagsText.includes(normalizedQuery)
        );
    });
}

function getCategories() {
    return getBookmarks().reduce((categories, bookmark) => {
        categories[bookmark.category] = (categories[bookmark.category] || 0) + 1;
        return categories;
    }, {});
}

function getRecentBookmarks(limit = 5) {
    return getBookmarks()
        .slice()
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, limit);
}

function seedSampleBookmarks() {
    const currentBookmarks = getBookmarks();
    if (currentBookmarks.length > 0) {
        return;
    }

    const sampleBookmarks = [
        {
            id: generateId(),
            title: 'GitHub',
            url: 'https://github.com',
            description: 'Code hosting and collaboration platform.',
            category: 'Development',
            tags: ['coding', 'github', 'code'],
            favorite: true,
            createdAt: new Date().toISOString(),
        },
        {
            id: generateId(),
            title: 'Google',
            url: 'https://google.com',
            description: 'Search the web, find answers, and explore.',
            category: 'Productivity',
            tags: ['search', 'productivity'],
            favorite: false,
            createdAt: new Date().toISOString(),
        },
        {
            id: generateId(),
            title: 'YouTube',
            url: 'https://youtube.com',
            description: 'Watch videos, learn new skills, and stay entertained.',
            category: 'Entertainment',
            tags: ['video', 'media', 'entertainment'],
            favorite: false,
            createdAt: new Date().toISOString(),
        },
        {
            id: generateId(),
            title: 'Stack Overflow',
            url: 'https://stackoverflow.com',
            description: 'Get help from developers and share knowledge.',
            category: 'Development',
            tags: ['questions', 'development', 'help'],
            favorite: true,
            createdAt: new Date().toISOString(),
        },
        {
            id: generateId(),
            title: 'MDN Web Docs',
            url: 'https://developer.mozilla.org',
            description: 'Web documentation for HTML, CSS, and JavaScript.',
            category: 'Education',
            tags: ['documentation', 'web', 'mdn'],
            favorite: false,
            createdAt: new Date().toISOString(),
        },
        {
            id: generateId(),
            title: 'ChatGPT',
            url: 'https://chat.openai.com',
            description: 'AI assistant for conversation, coding, and learning.',
            category: 'Productivity',
            tags: ['ai', 'chatgpt', 'assistant'],
            favorite: true,
            createdAt: new Date().toISOString(),
        },
    ];

    saveBookmarks(sampleBookmarks);
}

function getTheme() {
    return localStorage.getItem(THEME_KEY) || 'light';
}

function saveTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
}

function generateId() {
    return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function isValidUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (error) {
        return false;
    }
}
