# Building the UXathon 2027 site

`index.html` is the approved prototype. Treat it as the spec: the production build should look, move and read the same on phone and desktop. Read `README.md` first for the section list and what is still placeholder.

## How to build it

- If the stack isn't named in the request, ask before choosing one. A static site (plain HTML/CSS/JS or a static framework such as Astro) fits best: the page has no data, no login and no server logic.
- Split the single file into sections and shared parts (nav, button, glass card, photo card, award card, spring helper) without changing how they look or move.
- Keep the motion code as small hand-written JS. Don't swap in a heavy animation library unless asked.
- Self-host the Geist and Geist Mono fonts if the target allows it.
- Serve responsive images (`srcset`, AVIF/WebP) and lazy-load everything below the hero.
- Compare the build against the prototype with screenshots at 390×844 (phone first) and 1440×900 before calling it done.

## Design rules (from Arthur; don't break these)

- **Phone first.** Most visitors are on phones.
- **Swiss grid.** Base unit L = 24px. Columns 4 / 6 / 12 at <720 / 720 / 1100px. Vertical spacing in whole multiples of L.
- **Shape.** Everything is rounded: cards 16px, inner elements and buttons 12px. No pill shapes anywhere.
- **One style per component.** Every Apply button is identical: blue glass `rgba(50,93,196,.82)` + backdrop blur + 1px white border, white Geist 500 16px, 44px tall, 12px radius, label "Apply now →". The nav has no Apply button; Apply lives in the hero and on the Apply card. One glass style for cards.
- **Type.** Geist only (Geist Mono for small figures). Sentence case. No all-caps letter-spaced labels, except the small Geist Mono labels in About (What is UXathon?, Sponsors, What to expect) and on the Apply card (Mountains, Elev, Conditions, Trail 001 and the countdown), whose values roll through random characters before settling. Never separate their parts with dots. No number tags like 01/04.
- **Copy.** One direct sentence per idea, and the reader always knows the next step. No "x. y. z." fragments. Fewer words, more visual. Never invent facts (dates, venue, team size, pitch length, audience).
- **No** dot separators, striped dividers, click or hover pop-ups, or preview/intro screens.
- **Motion** uses real spring physics (the `spring()` helper: a damped spring that overshoots slightly and settles). The reference is a portfolio where the next card pushes up from below, blurred, then settles, and nav labels roll letter by letter.
- **Accessibility.** Text keeps at least 4.5:1 contrast over photos (the hero statement is #23271f and the deadline #2f342b for that reason). Every motion has a `prefers-reduced-motion` path. Decorative art is `aria-hidden`; photos have alt text.

## Motion inventory (keep all of it)

- **Hero entrance:** the card slides up blurred and settles, words come into focus one by one, the judge logo circles start stacked and spring apart, then the nav rolls in.
- **Nav:** logo + breadcrumb of the current section (letters roll when it changes) + dropdown menu (no Apply button). The pill springs to its new width.
- **In-page links:** a page-change transition. The old page and the nav cut to one solid page colour (no blur, no tint). The target card (hero, About or Apply) then rises exactly like the hero card on first load: from 70vh down, blurred 10px, settling on the same spring (`RISE` / `paintRise` in `lib/spring.ts`, shared by both). Its photo is never hidden or faded. As it lands the cover lifts. The nav re-forms last: the bar opens out of a thin strip, then the logo and crumb drop in from above.
- **Cards entering view** spring up into place.
- **Day card** scales from .86 to 1 as it scrolls in.
- **Altitude rail** (right edge) shows only while scrolling and hides 450ms after scrolling stops.
- **Mentors:** pinned 3D trail of portraits. Caption ("3 of 12", role) and a progress bar update as you scroll.
- **Awards:** pinned; cards step sideways one per screen with a spring, tilt with scroll velocity, and have progress ticks at the bottom. Card art moves only while the section is on screen:
  - Best overall: engraved mesh mountain that turns slowly (80s per turn), drawn live in JS.
  - Best research: contour lines breathe; a dot walks one contour.
  - Best visual design: sun of horizontal lines that rise and thin out continuously. No horizon line.
  - People's choice: three engraved ropes that sway.
- **About** (pinned card, content from the UXathon 2027 posters): only what the hero and Apply card don't already say: "What is UXathon?" (one heading) and the sponsors (Lovable, UBC Student Alumni Council, ElevenLabs; logos sized to equal visual weight, one row on phones) top right; "What to expect" (Teams, Mentorship, What you gain) bottom left. No dates, deadline or "24 hours" here. Its two photos grow out of their corner cells and drift slowly; thin clouds drift across the second photo's sky, masked off above the ridge (`scripts/sky-mask.mjs`, `scripts/clouds.mjs`). The mono labels decode in.
- **Apply card** slides over About. One block at the bottom: "Your climb starts January 9.", the deadline, then Apply with a live countdown beside it. A thin strip of trail readouts runs along the top.
- **Footer:** the UX Hub logo links to the club site, https://www.ubcuxhub.ca/.
- **Bottom progressive blur:** a fixed 4-layer blur strip at the bottom edge. It fades out whenever a pinned scene's caption or progress bar, or the footer, reaches the bottom edge, so text and status bars are never blurred.

## Content still to come from Arthur

The Apply URL, real judges, mentors and partners with photos and logos, prizes, and higher-resolution photos. Leave clear placeholders until then.
