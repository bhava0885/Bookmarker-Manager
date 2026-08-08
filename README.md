# Bookmark Manager

A beginner-friendly bookmark manager web application built with HTML, CSS, and vanilla JavaScript.

## Project Structure

- `index.html` - Main dashboard with statistics, search, sorting, and navigation.
- `bookmarks.html` - Page to view all bookmarks with filters.
- `add-bookmark.html` - Form page to add or edit a bookmark.
- `css/style.css` - Main styles and responsive layout.
- `css/dashboard.css` - Placeholder for dashboard-specific styles.
- `css/responsive.css` - Placeholder for responsive styles.
- `js/storage.js` - LocalStorage functions and bookmark utilities.
- `js/bookmarks.js` - Rendering, filtering, sorting, and page logic.
- `js/app.js` - Application-level script stub.

## How It Works

1. When the site loads, sample bookmarks seed LocalStorage if no data exists.
2. Bookmarks are saved in LocalStorage using a JSON array.
3. Users can add, edit, delete, favorite, search, filter, and sort bookmarks.
4. Dark mode preference is saved in LocalStorage and restored on page load.

## LocalStorage

The application stores bookmarks using the key `bookmarkManagerData`.
Each bookmark contains:

- `id`
- `title`
- `url`
- `description`
- `category`
- `tags`
- `favorite`
- `createdAt`

Theme preference is saved using the key `bookmarkManagerTheme`.

## Run in VS Code

1. Open the `bookmark-manager` folder in VS Code.
2. Install the Live Server extension.
3. Open `index.html` and click `Go Live`.
4. The app runs entirely in the browser.

## Future Features

- Add bookmark grouping and drag-and-drop ordering.
- Export and import bookmarks as JSON.
- Add tag-based filtering chips.
- Add user accounts and sync bookmarks across devices.
