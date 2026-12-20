# Awards

A pinned track of ten award cards. Scrolling glides them sideways, one award per screen, over a slow streaky sky. As a card lands, its line art draws itself in and starts to move. The lines smear sideways while you scroll fast.

Design source: the "UXathon 2027 — Awards hi-fi" canvas.

## Use it

1. Copy the markup from `awards.html` into the page, after Sponsors and before Prizes.
2. Link `awards.css`, and load `awards-art.js` then `awards.js` at the end of the body.

`sections-demo.html` in the repo root shows it running. Every class starts with `aw-`, and the section links as `#awards`. It needs the Geist font and no libraries.

## Change it

- Each award is one `<li>` in the markup: its name, colours, and `data-art`, which picks a drawing from `awards-art.js`. Add, remove or reorder them freely and the scroll length follows.
- `PER_CARD`, `HOLD_IN` and `HOLD_OUT` at the top of `awards.js` set how much scrolling each card takes and the pause at each end.

## Behaviour

- Only the card in focus moves, and everything stops when the section is off screen.
- With reduced motion on, cards follow the scroll directly, the art is fully drawn, and nothing loops.
