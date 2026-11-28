# Hussein Bassiouni — portfolio site

Plain HTML/CSS/JS. No build step.

## Edit content
Everything lives in `js/projects.js`:
- `SITE.showreelVimeo` — put your real showreel's Vimeo ID here (currently Poco Loco as a placeholder).
- ZAT's `vimeo` is a placeholder too (Moasher film) — replace with ZAT's own video ID.
- To add a project, copy a block and paste it at the top of `PROJECTS` (newest first).

## Preview locally
```
python -m http.server 5173 --directory Portfolio-Website
```
Then open http://localhost:5173

## Put it online (free)
Drag the `Portfolio-Website` folder onto https://app.netlify.com/drop — done.
Add your own domain later from the Netlify dashboard.
