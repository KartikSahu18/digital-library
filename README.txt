DIGITAL LIBRARY - ASSET MANAGEMENT SYSTEM
=========================================

HOW TO OPEN
1. Unzip the folder.
2. Double-click "index.html" - it opens in your browser. No install or server needed.

FILES
- index.html : page structure
- style.css  : design and layout
- script.js  : features (add, edit, delete, search, filter)

FEATURES
- Add, edit, view and delete assets (books, journals, theses, documents, images, video, audio)
- Search by title, author or tag
- Filter by type and category, sort by date/title/year
- Grid and list view
- Dashboard stats
- Upload small files (under 1 MB) with preview and download, or add an external link
- Export / import data as a JSON backup

NOTE
Data is saved in your browser (localStorage). Clearing browser data will erase it,
so use "Export Data" to keep a backup.

SCALING UP LATER
To support many users and large files, connect script.js to a backend
(e.g. Node.js/Firebase/Supabase) and replace the localStorage functions
(loadAssets, saveToStorage) with API calls. The rest of the code can stay the same.
