# Grand Theft Developer: a GTA VI-style developer portfolio

A developer portfolio built on the layout and motion of the GTA VI website (https://www.rockstargames.com/VI). Fan-made, not affiliated with Rockstar Games.

- **Layout and motion** match the live site exactly: layout, type scale, colours, timing and easing.
- **Content and artwork** are ours: the text in `CONTENT.md`, and the illustrations, logo and videos in `src/assets/`.

## Inputs

1. The user's prompts.
2. This file, and `CONTENT.md` for every word on the page.
3. `src/assets/` (artwork, logo, fonts, `hosted-media.json`) and the screen recordings in `src/references/`.
4. The live site: the source for layout, sizes, timing and motion only.

There is no earlier code, notes or known values. Never assume a value from memory or from how similar sites usually work; find it on the live site.

## Stack

React + Vite, Tailwind CSS, GSAP (ScrollTrigger), Lenis for smooth scrolling. Plain JavaScript, no TypeScript.

## Method: Record → Measure → Extract → Rebuild → Diff

1. **Record:** `src/references/` holds one screen recording per section of the live site. They are the reference for motion and never ship.
2. **Measure:** with playwright-core and headless Chrome, dump computed styles and bounding boxes from the live site, sampling every 50px of scroll at 375, 768, 1024, 1440, 1920 and 2560px wide, plus phone landscape.
3. **Extract:** read the live site's front-end code for exact triggers, durations, eases and values. Prefer these to values fitted from recordings.
4. **Rebuild:** build from the numbers.
5. **Diff:** run the same measurement on localhost and compare.

Rules:
- Measure before building. When something looks off, measure both sites; never adjust by eye.
- Before trusting live-site numbers, check that headless Chrome received the same page a real browser does (compare with the recordings).
- When a value breaks the pattern found so far, measure it at every width instead of forcing it into the pattern.

## Definition of done

A section is done only when:
- its diff is within 1px / 1% at every width above. Mobile is part of the section, never a follow-up;
- its motion matches its recording, checked frame by frame;
- its handoffs work: what happens to the previous section as it arrives, pins, navbar changes, and the cursor glow (a soft light behind the page that follows the pointer: match its size, colour, blur, layering, and when it fades or returns);
- its text fits its artwork;
- `prefers-reduced-motion: reduce` gives a readable, static version, and everything clickable works by keyboard with a visible focus outline;
- nothing earlier broke: re-run earlier sections' checks after changing shared code.

Report what was checked and what still doesn't match.

## Tools

- Measuring and diff scripts live in `tools/` and stay reusable: they take a URL, a viewport width and selectors.
- Measurement output and temporary files go in `.measure/`, which is git-ignored.

## Assets

```
src/assets/
  brand/              the logo poster (VI + wordmark) and the loader logo
  fonts/              Outfit and Barlow Condensed (free, Google Fonts)
  site/               every image the page loads, already cut to size
    hero/             collage pieces + logo layers, desktop + mobile
    meet-the-developer/  services/  highlights/  clients/  blog/  footer/
  source/             the original artwork, grouped by shape, and the hero piece outlines
  hosted-media.json   Cloudinary links to the two scroll-scrubbed videos
```

- Use `site/` as delivered and never edit it by hand. If a slot needs a different crop, re-cut it from `source/` with a script in `tools/`.
- On the first pass through the assets, record which file belongs to which section under Findings, and keep that map current.

## Artwork

Our own artwork only. Never download, hotlink or trace Rockstar's images, video, logos or fonts.

- Measure each artwork slot on the live site (box size, aspect ratio, crop, focal point) at every width and fit our art to it. Never upscale past the original size. When square art fills a wide or tall slot, place it whole and fill the rest with a blurred extension, so text baked into the art stays readable.
- Check every crop at desktop and phone widths: the subject stays in view and clear of the text over it. Put a card's text on the side where the art leaves room.
- **Hero:** match the live site's layer count, canvas size and positions so the intro lines up; measure them first. The poster shown after the intro must match the intro's last frame pixel for pixel, or the logo flickers at the swap. All logo layers come from the same source, so they stack exactly.
- If no asset fits a slot, use a plain placeholder of the right size and list it under Open differences.

## Scroll-scrubbed videos

- Import their links from `src/assets/hosted-media.json`; never copy URLs into components.
- Build renditions with Cloudinary URL transformations: keep every frame, add a keyframe every few frames, drop the audio, and give portrait phones a 9:16 crop that follows the subject. The poster is the first frame of the same crop, so nothing jumps when the video takes over.
- Check each video's real length and frame count before mapping it to scroll, and how many pixels of scroll each frame gets. If a short clip would step, play it over part of the scroll range and hold the first and last frames either side.

## Page map

| Live section | Our section |
|---|---|
| Loader | Loader, with our loader logo as the shape |
| Navbar | GTD monogram, menu icon, and a "Hire Me" pill that appears as the hero scrolls away |
| Hero (layered intro) | Our collage and logo, tagline, "Hire Me" button, tech tags, fan-made line |
| Launch Trailer | Meet the Developer: pinned scene, a wide featured card, and three project cards |
| Ultimate Edition | Services: scroll-scrubbed video backdrop and two service cards |
| Vice City, USA. | Miami, USA.: bio over the scroll-scrubbed city video |
| Feature cards | Four wide cards: Open to Work, After Hours, Case Study, Off the Clock |
| Shop | Clients: two cards |
| Featured News | Blog: three posts |
| Footer | Logo, "Build Your Own" pill, socials, links, disclaimer, "Rated D for Developer" badge |

Keep our own titles whatever the live site's headings say, and don't build promo strips or banners above the page. When the live page has something this page map doesn't, ask the user before building it.

## Content

Use the content from `CONTENT.md`, next to this file: it holds every word on the page, section by section. Put it in one content file, `src/content.js`, with one object per section, and have components read from it. `CONTENT.md` is the source of truth: when it changes, update `src/content.js` to match. A viewer makes the site theirs by editing `CONTENT.md` and swapping the artwork. Several images have titles painted into them; the copy in `CONTENT.md` matches them, so if you change one, change the other.

- **Voice:** first person ("I build…"). The developer's name appears only in the page title, the meta description and the bio.
- **Samples:** the name, projects, clients, numbers and links are samples for viewers to replace. Keep every link in one `LINKS` object, all set to `#`. Never present samples as real: where artwork shows real company logos or badges, label it "Sample".
- **Disclaimer:** "Fan-made GTA VI-style portfolio. Not affiliated with Rockstar Games." appears in the hero, the footer and the meta description. Never remove it.

## Project memory

This file is the only context that carries between prompts and sessions. Keep it current so a new session can pick up exactly where the last one stopped.

- **Progress:** update it at the end of every task, before replying: done, in progress, next, and open differences from the live site. Write it for someone with no other context.
- **Findings:** add facts as they're established (asset map, how sizes scale, breakpoints, colours, fonts, code layout, non-obvious problems) with where each was measured.
- Keep both short. Delete anything proven wrong, and collapse finished work into one line.

## Git

- Commits are authored by the user. **Never add an AI co-author or attribution line** to commits or PRs.
- Commit only when asked. Never force-push.

## Progress

**Done:**
- Scaffold + favicon + fonts + asset map (`vite.config.js`, `eslint.config.js`, `tools/page-basics.mjs`, `tools/make-favicon.sh`).
- Measurement & verification suite in `tools/`: `inspect-dom.mjs`, `extract-styles.mjs`, `extract-intro.mjs`, `extract-sections.mjs`, `measure.mjs`, `measure-sections.mjs`, `diff.mjs`, `diff-sections.mjs`, `check-video-scrub.mjs`, `check-a11y.mjs`, `record-intro.mjs`.
- `src/content.js` updated from `CONTENT.md` (all sections + `LINKS` + `DISCLAIMER`; location updated to Dhaka, Bangladesh.; `App.jsx` syncs `document.title` and meta description).
- **Loader** (`src/components/Loader.jsx`) and **Hero intro** (`src/components/Hero.jsx`, `src/heroIntro.js`) verified frame-by-frame against `01-hero-intro.mp4` and diffed within `1px / 1%` across all 7 widths.
- **Lenis smooth scroll, Cursor Glow, Hero scroll-exit & Navbar "Hire Me" pill** (`src/App.jsx`, `src/components/CursorGlow.jsx`, `src/components/Hero.jsx`, `src/components/Navbar.jsx`): Lenis synced with GSAP ScrollTrigger (disabled during intro & reduced motion); `150vmax` pointer-tracking radial `#1f1f38` glow (`0.4s` linear `quickTo`, `0.5→1` hover brighten, hidden on coarse pointers, faded out on full-bleed scenes); Hero pins without `pinSpacing` while shrinking (`1→0.9` desktop / `0.85` mobile) and fading chevron (`0..40`), poster+UI (`50..120`), and logo (`50..180`); Navbar "Hire Me" pill reveals at `heroInner` `top-=40%` (`0.3s power2.inOut`, updating `aria-hidden` & `tabIndex`).
- **Shared primitives** (`src/components/PromoCard.jsx`, `src/components/CardCarousel.jsx`, `src/components/Icons.jsx`): reusable wide/tall/portrait `PromoCard` and responsive grid + snap `CardCarousel` with pagination dots pill, shared across Meet the Developer, Services, Highlights, Clients, and Blog.
- **Meet the Developer** (`src/components/MeetTheDeveloper.jsx`) & **Services** (`src/components/Services.jsx`): pinned full-viewport scene + featured/project cards; Cloudinary scroll-scrubbed video backdrop (`services`, 34 frames) + "Code Rescue" & "Full-Stack Builds" cards.
- **Dhaka, Bangladesh.** (`src/components/CitySection.jsx`): Cloudinary scroll-scrubbed city video (`hosted-media.json → city`, 149 frames, 6.2s, 16:9 desktop + 9:16 `g_auto` mobile + `so_0` posters), pinned 1→1.1 zoom, radial mask exit, cursor glow return, and scroll-driven 3-stop gradient text reveal (`#99743d/#ad4556` → `#FEC497/#E9639B` → `#99C7FE/#D263E9`, static poster + sunset gradient under reduced motion).
- **Full-page desktop + phone audit & polish** (`src/components/CursorGlow.jsx`, `src/lib/sectionThemes.js`, `src/lib/cloudinaryVideo.js`, `src/lib/useScrubVideo.js`, `src/components/{Hero,MeetTheDeveloper,Services,CitySection,PromoCard,Highlights,Clients,Blog,Footer}.jsx`, `src/index.css`): matched live's `BackgroundProvider` (solid dark `backgroundFill` `#0c0d1b` on fine pointers so the `150vmax` spotlight glow is clearly visible, gradient on coarse pointers, and scroll-scrubbed `[data-theme]` backdrop + `--bg-glow` color transitions across Services, each Highlight card, Clients, Blog, and Footer; split outer ScrollTrigger fade from inner `0.5→1` hover core so hover never fights full-bleed scene fades); matched live's exact hifi pinned overlaps & travel (`meet-root` `-65lvh` / `135lvh` scene / `135lvh` cards margin, `services` `-65lvh` / `135lvh` wrap / `135lvh` cards margin, `city` `-150lvh` root / `250lvh` content margin); hid scroll-entered scenes (`.meet-scene-bg-wrap`, `.meet-scene-text`, `.meet-scene-play`, `.services-video-wrap`, `.city-video-wrap`) by default in CSS (restored under `prefers-reduced-motion: reduce`) and switched `meet-scene-play` GSAP tweens to `autoAlpha` so `MeetTheDeveloper` never bleeds behind the Hero during the intro; upgraded both scroll-scrubbed videos to dense keyframes (`ki_0.04` every frame for Services, `ki_0.08` every 2 frames for City) fetched into in-memory `Blob` URLs (`useScrubVideo.js`) with `seeked`-chained seeking for zero-stall scrubbing; added live's PromoCard `0.985→1` scroll-entrance scale and pointer-tracking radial mask (`--mask-x`/`--mask-y`). Verified across desktop (`1440×900`, `1920×1080`), phone (`375×812`), and all 7 widths (`tools/audit-compare.mjs`, `tools/check-video-scrub.mjs`, `tools/check-a11y.mjs`, `tools/diff.mjs`, `tools/diff-rest.mjs`).

**In progress:** none.

**Next:** Navbar menu drawer (when requested).

**Open differences:**
- Navbar menu drawer is not built yet.
- Promo strip (`data-banner="true"`) intentionally omitted per rules.
- Loader fadeout intentionally overlaps the start of the hero intro (`850ms` logo + `1150ms` overlay starting at `250ms`) instead of live's sequential fadeout.
- Phone portrait (`max-aspect-ratio: 0.6/1`): `mobile/poster.avif` is 1:1 (`640×640`) inside a `160/177` box with `#1c002d` matte and `object-fit: contain`.
- Meet the Developer project cards omit the center circular play button (portfolio project links, not trailers); card heights differ slightly from live on portrait mobile (`375x812`) where our copy wraps to a different line count than Rockstar's.
- Live headless Chrome defaults to `lofi` on some runs (unpinned `100lvh` scenes); our implementation matches live `hifi` (pinned overlaps `-65lvh`/`135lvh`/`-150lvh`/`250lvh` and `0.985→1` card entrance scale, `1440×900` diff passes 100%) and falls back to static `100lvh` under `prefers-reduced-motion: reduce`.

## Findings

- **Page basics** (live, 1440px, `tools/page-basics.mjs`): body background `rgb(17,17,23)` = `#111117` (html transparent), text white. Favicon is a 48×48 `.ico`; no theme-color/manifest. Ours: `public/favicon.ico` (16/32/48) + apple-touch-icon, cut from `brand/logo-poster.png`.
- **Fonts** (live): ArtDecoRegular 400 / Medium 500 / Bold 700, ArtDecoCondensedBold 700 / CondensedHeavy 900 (Rockstar's, not usable). Mapped to Outfit variable (`font-sans`) and Barlow Condensed 700/900 (`font-condensed`) in `src/index.css`. Tailwind colour token: `bg-page`.
- **Fluid scale & breakpoints** (extracted from live Vanilla Extract CSS via `tools/extract-styles.mjs`):
  - Base unit `--u = min(calc(1vw / --scale-divisor), calc(25.6px / --scale-divisor))` (caps at `2560px`).
  - `--scale-divisor`: `1` (`<768px` portrait), `3` (`768–1023.98px`), `3.5` (`1024–1439.98px`), `4` (`>=1440px`), `4.5` (`min-aspect-ratio: 2.25/1`), `2` (`<768px` landscape, overrides aspect rule).
  - Page grid (`.page-grid` / live `._1uw8doi6`): 4 cols `<768px`, 12 cols `>=768px`; horizontal padding `7.5vw` (`<768px` & `768–1023px`), `15vw` (`<768px` landscape), `10vw` (`1024–1439px`), `13vw` (`1440–1919px`), `64u` (`>=1920px`).
  - Fixed backdrop (`.page-backdrop` / live `._1637kzg5`, `z-index: -4`): `linear-gradient(189deg, #1f1f38 0.55%, #18182d 30.38%, #111222 65.19%, #0c0d1b 100%)`.
  - Indigo hero palette: accent `#ffb2c6` (hover `#fc97b1`, active `#f77e9c`, ink `#0c0d1b`; hero CTA hover `#fdfbff` / `#9c4958`), muted lavender `#ccc2f5`, hover cream `#fff9cb`, poster frame `#1c002d`.
  - Navbar: padding `6u` (`<768px`), `7u` (`768–1023.98px`), `10u` (`>=1024px`); icon button boxes `12u × 12u`; logo width `7u` (`<768px`) / `9u` (`>=768px`, 46:35 box); menu bars `5u × round(1u, 0.5px)` (`<768px`) / `7u × round(1.5u, 0.5px)` (`>=768px`); pill CTA min `24u × 10u`, `3.5u` text.
  - Hero: `100svh` centered; `.hero-inner` width `min(100%, 120svh)` default, `min(80%, 60svh)` at `0.6..1` aspect (`min(100%, 40svh)` if `<768px`), `min(100%, 150svh)` at ultrawide (`>=2.25` or `<768px` & `>=2`). Poster aspect `16/9` default, `1/1` at `0.6..1`, `160/177` at `<=0.6`, `64/27` ultrawide. `<768px` portrait moves tagline above poster and stacks tags + CTA below; `<768px` landscape keeps 3-col bar with smaller CTA (`10u` tall) and hides chevron.
- **Asset map** (`src/assets/`, checked by eye from contact sheets + ffprobe sizes; all `site/` AVIFs have alpha except `hero/mobile/poster`):
  - Loader: `brand/loader-logo.svg` (one-colour wordmark shape). `brand/logo-poster.png` 1448×1086 is the master logo (favicon is cut from it).
  - Hero (`site/hero/desktop/` 2560×1440, `mobile/` 1366×1366): `shard-01…10` = one collage piece each, placed on a full-size transparent canvas (stack them, no positioning needed). Desktop: 01 Off the Clock poster, 02 classic car, 03 supercar + laptop, 04 The Heist poster, 05 + 08 Full-Stack Developer posters, 06 sunset supercar, 07 speedboat, 09 achievements (gold medals), 10 small wide strip, centre. Mobile uses a different arrangement (01 classic car, 02 supercar tower, 03 sunset supercar, 04 Off the Clock, 05 Heist, 06 tiny strip, 07 sportbike, 08 speedboat, 09 supercar, 10 achievements). `logo-gta` = white wordmark only, `logo-vi` = gradient VI only (wordmark area cut out), `poster-logo` = both combined, `poster` = the finished collage shown after the intro. **Note:** `mobile/poster` is 640×640 and opaque while the other mobile layers are 1366²; both `desktop/poster` and `mobile/poster` have a `#1c002d` border baked in (`~30px` on 2560×1440, `15px` on 640×640).
  - Meet the Developer: `scene` 1672×858 (developer + yellow supercar, "Projects" sign); `featured-desktop` 1672×669 / `featured-mobile` 628×941 (sportbike rider); `card-1` AI Book Assistant, `card-2` 3D Basketball Website, `card-3` React Native Duolingo clone (all 1254×1858, square art on top, blurred extension below for text).
  - Services: `card-tall-desktop` 1641×887 / `card-tall-mobile` 481×887 ("Your Site Glows" hotel sign); `card-short` 1672×941 (rooftop, Full Stack tee). Backdrop video: `hosted-media.json` → `services` (34 frames, 1.42s, 24fps, 1280×720).
  - Miami, USA.: `hosted-media.json` → `city` (149 frames, 6.2s, 24fps, 1280×720). No still image.
  - Four wide cards (`site/highlights/`, all ~2.5:1): `open-to-work` 1983×793 (sunset coast), `after-hours` 1024×410 (nightclub; smallest, source is only 1024 wide), `the-heist` 1983×793 (vault), `off-the-clock` 1774×709 (alligator float).
  - Clients (1254×1858, art on top, blur below): `clients` (25+ happy clients key rack, real logos → label "Sample"), `testimonial` (Miami postcard).
  - Blog (~1672×941): `post-1` 700 AI Agents Escaped, `post-2` Agentic Engineering in 2026 (1671×939, 1px off), `post-3` Think System Design & Architecture.
  - Footer: `site/footer/logo` 807×540 (full logo).
  - `source/` = originals for re-cutting only; `source/hero-masks/` = each hero shard's outline (desktop + mobile), likely for the intro's mask/clip.
- **Loader & Hero intro timings** (extracted from live JS chunks `05kc8q7ind9c-.js` & `0lhi1bnuge2j-.js` via `tools/extract-intro.mjs`):
  - Loader: `2.15s` infinite pulse (`#1f1f38` → `#38365d` at 42%, `cubic-bezier(0.455, 0.03, 0.515, 0.955)`) + diagonal sheen (`#ffb2c6` → `#988bd0`, `blur(5px)`, `skew(-45deg, 45deg)`, `cubic-bezier(0.77, 0, 0.175, 1)`).
  - Hero intro canvas (`100vw × 150svh`, 12 layers: 9 shards + center hole strip + `logo-vi` + `logo-gta`): perspective `l = 5000 / (5000 + max(z, -4999))`, `z` from `-4314`..`-19197` → `0` over `2.6s` (`power3.inOut`); shards enter at `0.557s` (`alpha: 0.5`) with `#0C0D1B` silhouette tint clearing (`revealDelay` `0.464s`..`1.207s` → `2.6s`, `power3.inOut`), brightening `0.5→1` at `2.6s` (`1.114s`, `sine.inOut`). `logo-vi` fades in `1.671s` (`0.557s`, `none`) + `#FFACFD` glow (`2.043s`, `0.929s`, `blur 18→108`); `logo-gta` top-to-bottom soft mask wipe (`1.671s`, `2.136s` / `1.486s` ultrawide, `power1.out`) + `#FFD398` glow (`2.47s`, `0.557s`); glows fade out `3.027s` (`1.114s`, `power2.in`). Stack scales `1.4286→1` over `3.529s` (`power2.inOut`); primary UI fades in `2.6s` (`0.78s`, `power1.in`), secondary UI + navbar (`1.504s`, `power1.inOut`); static `poster` + `poster-logo` + chevron crossfade `0.5s` (`sine.inOut`) on timeline complete, hiding canvas.
  - Pixel alignment check: desktop `shard-01..10 + logo-vi + logo-gta` vs `poster + poster-logo` mean diff `1.21/255` (`0.00%` pixels > 25); logo layers alone `0.08/255` desktop, `0.09/255` mobile.
- **Scroll & section tokens** (extracted from live `0lhi1bnuge2j-.js`, `0n7cwp4-0_frz.js`, and 7-viewport measurements via `tools/measure-sections.mjs`):
  - Section vertical padding `--section-pad-y`: `20u` (`<768px`), `32u` (`>=768px`). Card radius `--card-radius`: `3u` (`<768px`), `7u` (`>=768px`). Card padding `--card-pad`: `13u` (`>=768px`), `6u` (`<768px` landscape), `0` (`<768px` portrait, content padded `0 8u 8u`). Card text max-width: `92u` (`>=768px`), `44u` (`<768px` landscape).
  - Services grid overlap: `calc(var(--services-intro-h) - 48u)` on `>=768px` and `calc(var(--services-intro-h) - 36u)` on `<768px`; card colors: tall `#4b2f54` + `#ffd4a8` peach pill (`#0f0c1a` ink), wide `#243152` + `#b8f0ea` mint eyebrow + `#e6ffa3` lime pill (`#0d0c1a` ink).
  - Cloudinary `g_auto` for video requires its own chained transformation component: `ar_9:16,c_fill,g_auto/w_720,ac_none,ki_0.125,q_auto:good` (keyframe every 3 frames at 24fps, audio stripped).
  - GSAP ScrollTrigger gotcha: never attach a second ScrollTrigger with `trigger: pinnedEl` after pinning `pinnedEl` (its start offsets by the pin distance); trigger on the unpinned section root instead.
- **Code layout:** `src/main.jsx`, `src/App.jsx`, `src/content.js`, `src/heroIntro.js`, `src/lib/cloudinaryVideo.js`, `src/index.css`, `src/components/{Loader,Navbar,CursorGlow,Hero,Icons,PromoCard,CardCarousel,MeetTheDeveloper,Services,CitySection,Highlights,Clients,Blog,Footer}.jsx`, `vite.config.js`, flat `eslint.config.js`.
