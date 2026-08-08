// Shared bookmark rendering and interaction helpers
const categoryOptions = [
    'Development',
    'Education',
    'Social Media',
    'Entertainment',
    'Shopping',
    'News',
    'Productivity',
    'Other',
];

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

function createBookmarkCard(bookmark) {
    const card = document.createElement('article');
    card.className = 'bookmark-card';

    const head = document.createElement('div');
    head.className = 'bookmark-head';

    const details = document.createElement('div');
    details.className = 'bookmark-details';

    const title = document.createElement('h4');
    title.textContent = bookmark.title;

    const urlLink = document.createElement('a');
    urlLink.href = bookmark.url;
    urlLink.target = '_blank';
    urlLink.rel = 'noopener noreferrer';
    urlLink.textContent = bookmark.url.replace(/^https?:\/\//, '');

    const description = document.createElement('p');
    description.textContent = bookmark.description || 'No description available.';

    details.append(title, urlLink, description);

    const favoriteButton = document.createElement('button');
    favoriteButton.className = 'favorite-btn';
    favoriteButton.title = bookmark.favorite ? 'Remove from favorites' : 'Add to favorites';
    favoriteButton.innerHTML = bookmark.favorite ? '<i class="fa-solid fa-heart"></i>' : '<i class="fa-regular fa-heart"></i>';
    favoriteButton.addEventListener('click', () => {
        const updated = toggleFavorite(bookmark.id);
        if (updated) {
            showToast(updated.favorite ? '♥ Added to favorites' : '☆ Removed from favorites');
            refreshCurrentView();
        }
    });

    head.append(details, favoriteButton);

    const meta = document.createElement('div');
    meta.className = 'bookmark-meta';

    const categoryBadge = document.createElement('span');
    categoryBadge.className = 'badge';
    categoryBadge.textContent = bookmark.category;

    const createdAt = document.createElement('span');
    createdAt.textContent = formatDate(bookmark.createdAt);

    meta.append(categoryBadge, createdAt);

    const tagList = document.createElement('div');
    tagList.className = 'tag-list';
    bookmark.tags.forEach((tag) => {
        const tagBadge = document.createElement('span');
        tagBadge.className = 'tag-badge';
        tagBadge.textContent = `#${tag}`;
        tagList.appendChild(tagBadge);
    });

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'open-btn';
    openBtn.innerHTML = '<i class="fa-solid fa-arrow-up-right-from-square"></i> Open';
    openBtn.addEventListener('click', () => {
        window.open(bookmark.url, '_blank', 'noopener');
    });

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'edit-btn';
    editBtn.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Edit';
    editBtn.addEventListener('click', () => {
        window.location.href = `add-bookmark.html?edit=${bookmark.id}`;
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i> Delete';
    deleteBtn.addEventListener('click', () => {
        showConfirmDialog('Delete Bookmark?', 'Are you sure you want to delete this bookmark?', () => {
            deleteBookmark(bookmark.id);
            showToast('✓ Bookmark deleted successfully');
            refreshCurrentView();
        });
    });

    actions.append(openBtn, editBtn, deleteBtn);

    card.append(head, meta, tagList, actions);
    return card;
}

function renderBookmarkGrid(bookmarks, container, emptyMessage) {
    container.innerHTML = '';
    if (!bookmarks.length) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `<p class="large">🔖</p><h3>${emptyMessage.title}</h3><p>${emptyMessage.text}</p>`;
        if (emptyMessage.action) {
            const button = document.createElement('button');
            button.className = 'primary-btn';
            button.textContent = emptyMessage.action.label;
            button.addEventListener('click', emptyMessage.action.onClick);
            emptyState.appendChild(button);
        }
        container.appendChild(emptyState);
        return;
    }

    bookmarks.forEach((bookmark) => {
        container.appendChild(createBookmarkCard(bookmark));
    });
}

function renderCategoryList(categories, selectedCategory) {
    const container = document.querySelector('#categoryList');
    if (!container) return;
    container.innerHTML = '';

    const allCategories = [{ name: 'All', count: getBookmarks().length, value: 'all' }, ...Object.entries(categories).map(([name, count]) => ({ name, count, value: name }))];

    allCategories.forEach((category) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'secondary-btn';
        if (category.value === selectedCategory) {
            button.style.background = 'var(--primary)';
            button.style.color = '#fff';
        }
        button.textContent = `${category.name} (${category.count})`;
        button.addEventListener('click', () => {
            document.querySelectorAll('#categoryList button').forEach((btn) => btn.style.background = '');
            button.style.background = 'var(--primary)';
            button.style.color = '#fff';
            renderCategoryBookmarks(category.value);
        });
        container.appendChild(button);
    });
}

function populateCategoryFilter(selectElement, selectedValue = 'all') {
    if (!selectElement) return;
    selectElement.innerHTML = '<option value="all">All categories</option>';
    categoryOptions.forEach((category) => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        if (category === selectedValue) {
            option.selected = true;
        }
        selectElement.appendChild(option);
    });
    selectElement.value = selectedValue;
}

function renderStats() {
    const bookmarks = getBookmarks();
    document.getElementById('statTotal').textContent = bookmarks.length;
    document.getElementById('statFavorites').textContent = getFavorites().length;
    document.getElementById('statCategories').textContent = Object.keys(getCategories()).length;
    document.getElementById('statRecent').textContent = getRecentBookmarks(5).length;
}

function renderAllBookmarksView() {
    const allBookmarksGrid = document.getElementById('allBookmarksGrid');
    if (!allBookmarksGrid) return;
    const searchInput = document.getElementById('searchAll');
    const sortSelect = document.getElementById('sortAll');
    const categoryAll = document.getElementById('categoryAll');
    const selectedCategory = categoryAll?.value || 'all';

    populateCategoryFilter(categoryAll, selectedCategory);
    const bookmarks = getBookmarks();
    const filtered = applyFilters(bookmarks, searchInput?.value || '', selectedCategory);
    const sorted = applySort(filtered, sortSelect?.value || 'newest');

    renderBookmarkGrid(sorted, allBookmarksGrid, {
        title: 'No bookmarks found.',
        text: 'Try a different search term or add a new bookmark.',
        action: {
            label: '+ Add Bookmark',
            onClick: () => { window.location.href = 'add-bookmark.html'; },
        },
    });
}

function renderCategoryBookmarks(categoryValue) {
    const container = document.getElementById('categoryBookmarkGrid');
    if (!container) return;
    const bookmarks = getBookmarks();
    const filtered = categoryValue === 'all' ? bookmarks : bookmarks.filter((bookmark) => bookmark.category === categoryValue);
    renderBookmarkGrid(filtered, container, {
        title: 'No bookmarks in this category yet.',
        text: 'Select another category or add new bookmarks to this category.',
        action: {
            label: '+ Add Bookmark',
            onClick: () => { window.location.href = 'add-bookmark.html'; },
        },
    });
}

function applyFilters(bookmarks, query, category) {
    let results = bookmarks;
    if (query) {
        results = searchBookmarks(query);
    }
    if (category && category !== 'all') {
        results = results.filter((bookmark) => bookmark.category === category);
    }
    return results;
}

function applySort(bookmarks, sortKey) {
    const sorted = [...bookmarks];
    switch (sortKey) {
        case 'oldest':
            return sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        case 'az':
            return sorted.sort((a, b) => a.title.localeCompare(b.title));
        case 'za':
            return sorted.sort((a, b) => b.title.localeCompare(a.title));
        case 'favorites':
            return sorted.sort((a, b) => (a.favorite === b.favorite ? 0 : a.favorite ? -1 : 1));
        default:
            return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
}

function showConfirmDialog(title, message, onConfirm) {
    const overlay = document.createElement('div');
    overlay.className = 'confirm-overlay';
    overlay.innerHTML = `
        <div class="confirm-dialog" role="alertdialog" aria-modal="true">
            <h3>${title}</h3>
            <p>${message}</p>
            <div class="confirm-actions">
                <button class="secondary-btn" type="button" id="confirmCancel">Cancel</button>
                <button class="delete-btn" type="button" id="confirmDelete">Delete</button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
    document.getElementById('confirmCancel').addEventListener('click', () => overlay.remove());
    document.getElementById('confirmDelete').addEventListener('click', () => {
        onConfirm();
        overlay.remove();
    });
}

function showToast(message) {
    const container = document.querySelector('.toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, 3200);
}

function setActiveNav(view) {
    document.querySelectorAll('.nav-item').forEach((button) => {
        button.classList.toggle('active', button.dataset.view === view);
    });
}

function showView(viewId) {
    document.querySelectorAll('section').forEach((section) => {
        section.classList.toggle('hidden', section.id !== viewId);
    });
}

function refreshCurrentView() {
    const activeNav = document.querySelector('.nav-item.active');
    if (!activeNav) return;
    const view = activeNav.dataset.view;
    switch (view) {
        case 'dashboard':
            initDashboard();
            break;
        case 'favorites':
            initFavorites();
            break;
        case 'recent':
            initRecent();
            break;
        case 'categories':
            initCategories();
            break;
        default:
            initDashboard();
    }
}

function initDashboard() {
    showView('dashboardView');
    renderStats();
    const categoryFilter = document.getElementById('categoryFilter');
    const selectedCategory = categoryFilter?.value || 'all';
    populateCategoryFilter(categoryFilter, selectedCategory);
    const sortSelect = document.getElementById('sortSelect');
    const searchInput = document.getElementById('searchInput');
    const bookmarks = applySort(getBookmarks(), sortSelect?.value || 'newest');
    const filtered = applyFilters(bookmarks, searchInput?.value || '', selectedCategory);
    renderBookmarkGrid(filtered, document.getElementById('bookmarkGrid'), {
        title: 'No bookmarks yet',
        text: 'Start building your personal collection by adding your first bookmark.',
        action: {
            label: '+ Add Bookmark',
            onClick: () => { window.location.href = 'add-bookmark.html'; },
        },
    });
}

function initFavorites() {
    setActiveNav('favorites');
    showView('favoritesView');
    const favorites = getFavorites();
    renderBookmarkGrid(favorites, document.getElementById('favoriteGrid'), {
        title: 'No favorites yet',
        text: 'Mark bookmarks as favorite to find them quickly.',
        action: {
            label: '+ Add Bookmark',
            onClick: () => { window.location.href = 'add-bookmark.html'; },
        },
    });
}

function initRecent() {
    setActiveNav('recent');
    showView('recentView');
    const recent = getRecentBookmarks(10);
    renderBookmarkGrid(recent, document.getElementById('recentGrid'), {
        title: 'No recent bookmarks',
        text: 'Your newest bookmarks will appear here.',
        action: {
            label: '+ Add Bookmark',
            onClick: () => { window.location.href = 'add-bookmark.html'; },
        },
    });
}

function initCategories() {
    setActiveNav('categories');
    showView('categoriesView');
    populateCategoryFilter(document.getElementById('categoryFilter'));
    const categories = getCategories();
    renderCategoryList(categories, 'all');
    renderCategoryBookmarks('all');
}

function initSettings() {
    setActiveNav('settings');
    showView('settingsView');
}

function attachMainListeners() {
    const searchInput = document.getElementById('searchInput');
    const sortSelect = document.getElementById('sortSelect');
    const categoryFilter = document.getElementById('categoryFilter');
    const addBookmarkBtn = document.getElementById('addBookmarkBtn');
    const themeToggle = document.getElementById('themeToggle');
    const settingsThemeToggle = document.getElementById('settingsThemeToggle');
    const clearStorageBtn = document.getElementById('clearStorageBtn');
    const mobileMenu = document.getElementById('mobileMenu');

    document.querySelectorAll('.nav-item').forEach((button) => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.nav-item').forEach((item) => item.classList.remove('active'));
            button.classList.add('active');
            switch (button.dataset.view) {
                case 'dashboard':
                    initDashboard();
                    break;
                case 'all':
                    window.location.href = 'bookmarks.html';
                    break;
                case 'favorites':
                    initFavorites();
                    break;
                case 'recent':
                    initRecent();
                    break;
                case 'categories':
                    initCategories();
                    break;
                case 'settings':
                    initSettings();
                    break;
                default:
                    initDashboard();
            }
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', initDashboard);
    }
    if (sortSelect) {
        sortSelect.addEventListener('change', initDashboard);
    }
    if (categoryFilter) {
        categoryFilter.addEventListener('change', initDashboard);
    }
    if (addBookmarkBtn) {
        addBookmarkBtn.addEventListener('click', () => {
            window.location.href = 'add-bookmark.html';
        });
    }
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    if (settingsThemeToggle) {
        settingsThemeToggle.addEventListener('click', toggleTheme);
    }
    if (clearStorageBtn) {
        clearStorageBtn.addEventListener('click', () => {
            showConfirmDialog('Clear bookmarks?', 'This will remove all saved bookmarks and cannot be undone.', () => {
                localStorage.removeItem(STORAGE_KEY);
                showToast('✓ All bookmarks cleared');
                initDashboard();
            });
        });
    }
    if (mobileMenu) {
        mobileMenu.addEventListener('click', () => {
            document.querySelector('.sidebar').classList.toggle('visible');
        });
    }
}

function initPage() {
    if (window.location.pathname.endsWith('bookmarks.html')) {
        renderAllBookmarksView();
        document.getElementById('searchAll')?.addEventListener('input', renderAllBookmarksView);
        document.getElementById('sortAll')?.addEventListener('change', renderAllBookmarksView);
        document.getElementById('categoryAll')?.addEventListener('change', renderAllBookmarksView);
    }

    if (window.location.pathname.endsWith('add-bookmark.html')) {
        const form = document.getElementById('bookmarkForm');
        const pageTitle = document.getElementById('pageTitle');
        const urlInput = document.getElementById('websiteUrl');
        const tagsInput = document.getElementById('websiteTags');
        const favoriteInput = document.getElementById('websiteFavorite');
        const titleInput = document.getElementById('websiteName');
        const descInput = document.getElementById('websiteDescription');
        const categoryInput = document.getElementById('websiteCategory');
        const params = new URLSearchParams(window.location.search);
        const editId = params.get('edit');

        let existingBookmark = null;
        if (editId) {
            pageTitle.textContent = 'Edit Bookmark';
            existingBookmark = getBookmarks().find((item) => item.id === editId);
            if (existingBookmark) {
                titleInput.value = existingBookmark.title;
                urlInput.value = existingBookmark.url;
                descInput.value = existingBookmark.description;
                categoryInput.value = existingBookmark.category;
                tagsInput.value = existingBookmark.tags.join(', ');
                favoriteInput.checked = existingBookmark.favorite;
            }
        }

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const title = titleInput.value.trim();
            const url = urlInput.value.trim();
            const description = descInput.value.trim();
            const category = categoryInput.value;
            const tags = tagsInput.value
                .split(',')
                .map((tag) => tag.trim())
                .filter(Boolean);
            const favorite = favoriteInput.checked;

            if (!title || !url || !category) {
                showToast('Please fill in the required fields.');
                return;
            }
            if (!isValidUrl(url)) {
                showToast('Please enter a valid URL.');
                return;
            }

            const existingBookmark = editId ? getBookmarks().find((item) => item.id === editId) : null;
            const shouldUpdate = Boolean(existingBookmark);
            const bookmarkData = {
                id: shouldUpdate ? existingBookmark.id : generateId(),
                title,
                url,
                description,
                category,
                tags,
                favorite,
                createdAt: shouldUpdate ? existingBookmark.createdAt : new Date().toISOString(),
            };

            if (shouldUpdate) {
                updateBookmark(bookmarkData);
                showToast('✓ Bookmark updated successfully');
            } else {
                addBookmark(bookmarkData);
                showToast('✓ Bookmark added successfully');
            }

            setTimeout(() => {
                window.location.href = 'index.html';
            }, 900);
        });
    }

    setupTheme();
}

function toggleTheme() {
    const currentTheme = document.body.classList.contains('dark') ? 'dark' : 'light';
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.body.classList.toggle('dark', nextTheme === 'dark');
    saveTheme(nextTheme);
}

function setupTheme() {
    const savedTheme = getTheme();
    document.body.classList.toggle('dark', savedTheme === 'dark');
}

function handleInitialState() {
    seedSampleBookmarks();
    if (window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/')) {
        initDashboard();
        attachMainListeners();
    }
    if (window.location.pathname.endsWith('bookmarks.html')) {
        initPage();
    }
    if (window.location.pathname.endsWith('add-bookmark.html')) {
        initPage();
    }
}

handleInitialState();
