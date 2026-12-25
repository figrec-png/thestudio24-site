# Studio 24 site

Source for [thestudio24.com](https://thestudio24.com), a free, local-first browser video editor. Cut video to the beat on a 24 fps timeline, plan shots with AI Director, and export up to 1080p on your own device. No signup required.

This is a static site with no build step in this repo.

## Structure

| Path | Contents |
| --- | --- |
| `index.html`, `home.css`, `home.mjs` | Landing page and demo reel player |
| `editor/` | Browser editor (content-hashed JS and CSS) and `studio24-connector.zip` |
| `guides/` | Beat-sync and AI storyboard guides |
| `privacy/` | Privacy notice |
| `reel/`, `img/` | Demo clips, previews, posters and screenshots |
| `lib/` | Mediabunny and its license files |
| `docs.css` | Shared styles for guides and privacy pages |
| `CNAME`, `.nojekyll` | GitHub Pages configuration |

## Run locally

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. Serve from the repo root, since asset paths are absolute.

## Deploy

Pushes to `main` publish to thestudio24.com through GitHub Pages. Keep `CNAME` in place.

When shipping a new editor build, add the new hashed files and update the references in `editor/index.html`.

Everything in this repo is served publicly on the site, even when the repo is private. Do not commit secrets or private notes.

## Local connector

`editor/studio24-connector.zip` is optional. It links the editor to your own computer for ComfyUI or RunPod rendering. Requires Node.js 22+ and Python 3.10+. Extract it and run `node server.mjs`.

## Browser support

Desktop Chrome or Edge is recommended for 1080p MP4 export. Safari and Firefox export depends on platform codecs.

## Third-party

[Mediabunny](https://github.com/Vanilagy/mediabunny) v1.66.8, MPL-2.0. See `lib/NOTICE.txt` and `lib/MPL-2.0.txt`.
