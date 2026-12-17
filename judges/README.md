# Judges

Names listed like the guest book in a mountain hut. One row is always open, showing that judge's portrait and description. Hover over a row with a mouse, or tap it, to open it. With a keyboard, use Tab and Enter. The section scrolls normally and never locks the screen.

Built from layout B, "Hut register", in the "UXathon 2027 — Judges layout ideas" design. It doesn't change `index.html` or `web/`.

## Files

| Path | What it is |
| --- | --- |
| `judges/judges.html` | The markup. Paste it right after the mentors and benefits markup. |
| `judges/judges.css` | The styles. Every class starts with `jd-`. |
| `judges/judges.js` | The script, with no dependencies. Load it after the markup. |
| `judges/assets/` | Sample portraits. |
| `sections-demo.html` | A demo page with mentors, benefits, and judges in order. |

Right after the benefits section (`.mb + .jd`), the card slides up while the last benefits photo closes. Anywhere else, it behaves like a normal section.

## Settings

- `JUDGES`, at the top of `judges.js`: each judge's name, role, description, and photo. Add or remove entries freely.
- `FIRST`: which row starts open.
- `--jd-closed` and `--jd-open`, at the top of `judges.css`: row heights.

## Before this goes live

Every judge is a sample. Replace all names, roles, descriptions, and photos. The portraits are also used for sample mentors.
