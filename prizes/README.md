# Prizes

A pinned climb up a snowy peak. Scrolling tilts the view up, draws the trail and shows one prize at a time. At the summit the flag opens, Hubbo appears, and "Best overall" and the prize pool land.

Design source: the "UXathon 2027 — Prizes hi-fi" canvas.

## Use it

1. Copy the markup from `prizes.html` into the page, after Awards.
2. Link `prizes.css`, and load `prizes.js` at the end of the body.
3. Image paths are relative to the page (`prizes/assets/...`). Change them if the folder moves.

`sections-demo.html` in the repo root shows it running. Every class starts with `pz-`, and the section links as `#prizes`. It needs the Geist font and no libraries.

## Still placeholder

- Four award names, every prize, and the total prize pool: edit `STOPS`, `TOP` and `POOL` at the top of `prizes.js`. Adding or removing stops re-spaces the trail.
- Hubbo: replace `.pz-hubbo` in the markup with the artwork.

## Behaviour

- Two layouts: prize tags point outwards on wide screens and inwards on phones and tablets.
- On phones and tablets, tags low on the screen clear at the summit to make room for the prize pool.
- With reduced motion on, scrolling still climbs, with no springs, drift or entrance.
