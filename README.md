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

## Online
Live at https://husseinbassiouni1.github.io (GitHub Pages, served from the `main` branch).
To update it, commit and push from this folder; the site rebuilds in about a minute:
```
git add -A
git commit -m "Update"
git push
```
A custom domain can be added later under the repo's Settings → Pages.
(Netlify was dropped: `*.netlify.app` doesn't open from Egypt.)
