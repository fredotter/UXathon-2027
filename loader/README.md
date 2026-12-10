# Loading animation

The UXathon 2027 loading screen: a port of the Framer XLoader. The UX Hub X fills with mist, then whips through four trail photos (Base, Trail, Ridge, Summit) while the stage, elevation and time labels count up. It lands on the four-quadrant X with "UXathon 2027" and the dates, then blurs out to reveal the page.

This branch contains only the loader. It doesn't change `index.html` or `web/`.

## Files

| Path | What it is |
| --- | --- |
| `loader/loader.html` | The loader markup. Paste it right after `<body>`. |
| `loader/loader.css` | Its styles. |
| `loader/loader.js` | Its script, with no dependencies. Load it after the markup. |
| `loader/assets/*.webp` | The four stage photos (`base`, `trail`, `ridge`, `summit`) and the four-quadrant final image (`final`). |
| `loader-demo.html` | A demo page that shows the loader over placeholder content. |

## Try it

```
python3 -m http.server 8000
```

Then open http://localhost:8000/loader-demo.html.

## Hook it into a page

1. Add Geist Mono (the labels use it) and `loader/loader.css` in `<head>`.
2. Paste `loader/loader.html` right after `<body>`.
3. Add `<script src="loader/loader.js"></script>` at the end of `<body>`.
4. Start the page's entrance when the loader says so:

```js
document.addEventListener('loader:reveal', () => { /* start the hero entrance */ });
document.addEventListener('loader:done', () => { /* the loader has been removed */ });
```

The loader locks page scroll while it runs and unlocks it when it finishes. It takes about 3 seconds before the page's hero card starts rising; the blur-out lasts about 0.6 s and overlaps that rise. With reduced motion turned on, it skips straight to the final frame and fades out after about 1 second.

## Settings

Change these at the top of `loader/loader.js`, in the `L` object:

- `perImage` (0.38 s): how long each photo shows.
- `mistHold` (0.45 s): how long the opening mist shows.
- `finalHold` (0.5 s): how long the final frame shows.
- `slides`: each photo's stage name, elevation, time label and whip angle.

## Note

The design rules in `CLAUDE.md` say "no preview/intro screens." This loader was requested separately, so check with Arthur before merging it into `main`.
