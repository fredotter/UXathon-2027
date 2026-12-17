# Prizes

A pinned climb up a snowy peak. Scrolling tilts the view up, draws the trail as one smooth line, led by a blue dot, and shows one prize at a time. At the summit the flag opens, Hubbo appears, and "Best overall" and the prize pool land.

Design source: the "UXathon 2027 — Prizes hi-fi" canvas.

## Use it

1. Copy the markup from `prizes.html` into the page, after Awards.
2. Link `prizes.css`, and load `prizes.js` at the end of the body.
3. Image paths are relative to the page (`prizes/assets/...`). Change them if the folder moves.

`sections-demo.html` in the repo root shows it running. Every class starts with `pz-`, and the section links as `#prizes`. It needs the Geist font and no libraries.

## The photo

The mountain un-streaks as you climb. `stage-1` to `stage-3.webp` go from most streaked to nearly clear, then `peak.webp` (2061 px wide, with `peak-1200.webp` for smaller screens) fades in fully sharp. `sky.webp` and `cloud.webp` sit behind it, and the cloud blows off the summit at the end. All of them line up pixel for pixel, so replace them as a set. The timing is in `CLEAR`, `SHARP` and `GONE` in `prizes.js`.

In the original photo a cloud hides the right side of the tip. That small corner of `peak.webp` is retouched with rock from the same photo. Source file name: phillip-gow-Rawu5ijSBEk-unsplash.

## Still placeholder

- Four award names, every prize, and the total prize pool: edit `STOPS`, `TOP` and `POOL` at the top of `prizes.js`. Adding or removing stops re-spaces the trail.
- Hubbo: replace `.pz-hubbo` in the markup with the artwork.

## Behaviour

- The section holds still for a moment on the way in and at the summit: `HOLD_IN` and `HOLD_OUT` in `prizes.js`.
- Two layouts: prize tags point outwards on wide screens and inwards on phones and tablets.
- On phones and tablets, tags low on the screen clear at the summit to make room for the prize pool.
- With reduced motion on, scrolling still climbs, with no springs, drift or entrance.
