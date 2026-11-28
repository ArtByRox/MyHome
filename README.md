# MyHome

CasaMea, a free interior-design web app that runs entirely in the browser.

1. **Floor plan**: upload a plan (image or PDF), set the scale, draw the walls, then add 🚪 doors and 🪟 windows on them. Furniture is placed at real size, seen from above.
2. **On your photo**: place furniture drawings on a photo of a room.
3. **3D view**: the house is built from the plan, with openings for doors and windows, real 3D furniture, shadows, three interior styles (Scandinavian, Modern luxury, Family), evening lighting and a first-person **Walk inside** mode (keyboard on a computer, on-screen stick on a phone).

## Files

- `index.html`, `app.js`, `style.css`: the app
- `assets/kenney-furniture/`: Kenney Furniture Kit (CC0)
  - `*.glb`: 140 3D models
  - `catalog.json`: categories, real sizes, wall heights
  - `top/`: top-view icons for the floor plan
  - `thumbs/`: catalogue thumbnails
- `demo-3d/`: standalone 3D demo of a furnished apartment

The app loads files with `fetch`, so open it through a web server (for example GitHub Pages), not as a local file.
