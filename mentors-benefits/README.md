# Mentors and What UXathon gives you

Two sections joined into one pinned scroll scene:

1. **Mentors:** scrolling flies you through a 3D trail of mentor cards. Cards are small, grey and blurred far away, and sharpen into colour as they come close. Hover a card (or tap it) to see the mentor's role and description. On phones, cards show their details by themselves as they come close.
2. **The handoff:** the last mentor card glides to the centre, flips over into the forest photo and grows to fill the section.
3. **What UXathon gives you:** that photo becomes the first of four panels (mentors, team, feedback, takeaways). Each photo wipes up over the last, and its line graphic draws as you scroll. The last photo closes to a small card.

The judges section in `judges/` follows this one. Neither changes `index.html` or `web/`.

## Files

| Path | What it is |
| --- | --- |
| `mentors-benefits/mentors-benefits.html` | The markup. Paste it where the sections should go. |
| `mentors-benefits/mentors-benefits.css` | The styles. Every class starts with `mb-`. |
| `mentors-benefits/mentors-benefits.js` | The script, with no dependencies. Load it after the markup. |
| `mentors-benefits/assets/` | The four panel photos, plus sample mentor portraits in `people/`. |
| `sections-demo.html` | A demo page with these sections and the judges. |

## Try it

```
python3 -m http.server 8000
```

Then open http://localhost:8000/sections-demo.html.

## Add it to a page

1. Load Geist (400 and 500) and `mentors-benefits.css` in `<head>`.
2. Paste in `mentors-benefits.html`.
3. Add `<script src="mentors-benefits/mentors-benefits.js"></script>` at the end of `<body>`.

Menu links can point to `#mentors` and `#benefits`. The sticky stage needs its parents to have no `overflow: hidden` (use `overflow: clip`).

## Settings

At the top of `mentors-benefits.js`:

- `MENTORS`: each mentor's name, role, description, photo and place on the trail. The last one is the card that flips.
- `DESK.run` and `PHONE.run`: how many pixels of scroll the mentors take. Lower is faster.
- `PANEL`: how much scroll each benefit panel takes, in screen heights.

## Before this goes live

- **Mentors are samples.** Replace every name, role, description and photo.
- **Confirm two claims:** "Teams of 4", and that judges give teams feedback.
- The root `index.html` and `web/` already have their own Mentors sections. This one is meant to replace them, not sit beside them.
