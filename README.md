# UXathon 2027 landing page

The landing page for UXathon 2027, UBC UX Hub's 24-hour design competition. This folder is a working prototype: one `index.html` with all CSS and JS inline, plus images. No build step and no dependencies except Google Fonts (Geist and Geist Mono).

## Run it

```
cd uxathon-2027
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` straight from disk also works.

## What's in here

| Path | What it is |
| --- | --- |
| `index.html` | The whole page: markup, styles and scripts |
| `img/sky.jpg` | Hero background (Arthur's film photo, 2400px wide) |
| `img/forest.jpg`, `ridge.jpg`, `glacier.jpg`, `summit.jpg`, `trail.jpg` | Section photos (about 1125px wide, so they soften on big screens) |
| `img/people/p1-9.jpg` | Placeholder headshots (4:5) for judges and mentors |
| `img/logos/c1-3.png` | Placeholder judge-company logos (Google, Anthropic, Meta) |
| `tools/award-cards-gen.py` | Python script that generated the engraved SVG art for the Best research and People's choice cards |
| `tools/award-cards.css` | The award card styles and their motion keyframes |
| `tools/award-art-live.js` | The live-drawn art for Best overall (turning mesh mountain) and Best visual design (rising sun lines). Already inlined in `index.html` |
| `CLAUDE.md` | Design rules and a build brief for Claude Code |

## The page, top to bottom

The page is a hike from a meadow to a snowy summit. The altitude rail on the right counts up as you scroll.

1. **Hero (Trailhead, 0 m):** "UBC UX Hub presents", huge "UXathon 2027", the line "Solve a real design brief and pitch it to industry judges in 24 hours" with judge-company logo circles, Apply now and See what you get, then the deadline.
2. **What the day gives you (Meadow, 300 m):** glass cards over a forest photo.
3. **Judges (Forest, 800 m):** four portrait cards.
4. **Mentors (Treeline, 1,400 m):** a pinned scene where portraits fly toward you in 3D as you scroll, with a caption and progress bar.
5. **Partners (Glacier, 2,200 m):** a lead-partner photo tile and a grid of logos.
6. **Awards (Summit, 3,000 m):** pinned. Four printed-paper award cards slide sideways one at a time, swing with scroll speed, and each has slow motion inside.
7. **Apply:** a card slides up over the summit, which steps back and darkens.
8. **Footer:** section links and a placeholder note.

## Still placeholder

- The Apply link. Every Apply button points to `#apply` for now.
- Judges, mentors, partners, their photos and their company logos.
- Prizes (the copy says "prizes announced soon").
- Event date and venue (not announced; don't invent them).
- Higher-resolution versions of the section photos.

The only confirmed fact on the page: applications close Dec 26, 2026 at 11:59 PM PT.
