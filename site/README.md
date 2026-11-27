# Shift & Drift public site (shiftanddrift-eg.com)

Only the public website lives here: the same files visitors already download.

- `src/` source: `head.js` (data + UI + motion), `scene-pre.js` / `builders.js` / `scene-post.js` (Three.js showroom), `body-v4.html`, `add-v7.css` (appended to app-v6.css).
- `pub/` minified files published to the `sd-pub` bucket as `app-v7.js`, `app-v7.css`, `body-v4.html`.
- `shell.html` reference copy of the Vercel shell (reads the version from `public.site_cfg`).
- `test.js` Playwright check with mocked network (`node test.js desk|mob`).

Publish: upload new names only (`app-vN.*`), check md5, then `update public.site_cfg set v='vN' where k='ver'`. Roll back by setting the previous version.
