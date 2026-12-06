# NFO Maker v2

Static app for GitHub Pages. No build step.

- `index.html` page layout
- `style.css` styling
- `utils.js` shared helpers
- `api.js` TMDB, OMDb, TVmaze calls
- `nfo.js` NFO XML builders
- `export.js` image downloads, zip, saving
- `list.js` movie lists (match, review, zip per movie)
- `rename.js` builds rename.bat / undo.bat from pasted file names
- `watchlist.js` watchlist storage and "Add to watchlist" button (shared by both pages, localStorage `wl`)
- `watchlist.html` + `wlist.js` watchlist page: poster grid, checks TMDB and TVmaze for new episodes, backup/restore of the list (never API keys)
- `main.js` UI logic

After editing a file, bump its `?v=1` in `index.html` so browsers fetch the new copy.
