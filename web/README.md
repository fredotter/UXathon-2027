# UXathon 2027 site (Next.js)

Production build of the approved prototype (`../index.html`). Next.js App Router, React, TypeScript, static export. The look, copy and motion match the prototype; see `../CLAUDE.md` for the design rules.

Live: https://uxathon-2027.vercel.app

## Run

```
npm install
npm run images     # generates responsive photos for local development
npm run dev        # http://localhost:3000
npm run build      # makes image variants, then a static site in out/
npx vercel --prod  # deploy (project: uxathon-2027)
```

## Where things are

| Path | What it is |
| --- | --- |
| `app/globals.css` | The prototype's CSS, nearly verbatim. Write `-webkit-backdrop-filter` before `backdrop-filter` (see the note at the top) |
| `app/layout.tsx` | Fonts (self-hosted Geist via next/font) and the pre-paint entrance script |
| `components/sections/*` | One component per section, top to bottom |
| `components/` | Shared parts: `Nav`, `ApplyButton`, `GlassCard`, `PhotoCard`, `Photo`, `awards/AwardCard`, `AltitudeRail`, `ProgressiveBlur`, `PageTransition` |
| `lib/spring.ts` | The `spring()` helper (damped spring) and easing maths |
| `lib/frame.ts` | One shared rAF loop with the smoothed scroll position; hooks subscribe with `onFrame` |
| `hooks/*` | One small hand-written hook per motion (entrance, parallax, day scale, mentor trail, awards scene, award art, reveal, spring-up) |
| `lib/content.ts` | **All placeholders**: Apply URL, judges, mentors, logos, deadline |
| `assets/photos/` | Source photos; `npm run images` writes AVIF/WebP/JPEG variants to `public/img/opt/` |

## Swapping in real content

- Apply link: `APPLY_URL` in `lib/content.ts`.
- Judges, mentors: `lib/content.ts`; portraits go in `assets/photos/people/` (add new names to `scripts/optimize-images.mjs` and `lib/images.ts`).
- Partners: `components/sections/Partners.tsx`.
- Higher-resolution photos: replace the file in `assets/photos/` and add wider widths in both `scripts/optimize-images.mjs` and `lib/images.ts`.
