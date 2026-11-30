# Garden Chain — Rebuild

A browser-based recreation inspired by the live Garden Chain page at https://gardenchain.vercel.app.

## Run it
1. Extract the ZIP.
2. Open `index.html` in a modern browser.
3. For best results, use VS Code with the Live Server extension.

## Files
- `index.html` — page structure and interface
- `src/styles.css` — layout, colors, responsive styling
- `src/game.js` — canvas garden, movement, planting, watering, harvesting, tools
- `src/ui.js` — menus, bag, journal, settings, local save

## Controls
- WASD / arrow keys: move
- SPACE: use selected tool
- E: interact / harvest / refill at pond
- 1–5: choose tool
- I: bag
- J: journal
- ESC: close a menu

## Notes
This is a clean-room rebuild based on the visible live website and its publicly visible instructions. It is not the original source code, and the original site's private assets or backend were not recovered. Progress saves in browser local storage.
