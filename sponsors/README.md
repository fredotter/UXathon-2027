# Sponsors

A card with a wide mountain photo on top and a logo grid below: 4 columns by 2 rows on desktop and tablet, 2 columns on phones. As it scrolls in, the card rises, the photo widens across it, and the logos appear one by one.

Built from "Sponsors, desktop, image on top" in the "UXathon 2027 — Sponsors hi-fi" design. It doesn't change `index.html` or `web/`.

## Files

| Path | What it is |
| --- | --- |
| `sponsors/sponsors.html` | The markup. Paste it right after the judges markup. |
| `sponsors/sponsors.css` | The styles. Every class starts with `sp-`. Needs Geist and Geist Mono. |
| `sponsors/sponsors.js` | Plays the entrance once. Load it after the markup. |
| `sponsors/assets/` | The photo and the three confirmed logos, copied from the live site. |

## Add a logo

In `sponsors.html`, replace a `<span class="sp-slot">` with an `<img>` like the first three. Set `alt` to the sponsor's name, and `--h` to the logo's height in pixels so all logos look about the same size. Delete any slots you don't use.

## Before this goes live

- Sponsors 4 to 8 are placeholders. Don't launch with them showing.
- `snow-ridge.webp` is only 1,125 px wide and looks soft on large screens. Replace it with a larger version.
- Take the sponsor logos out of the About section, so they don't appear twice.
