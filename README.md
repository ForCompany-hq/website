# FOR website

The public site of FOR, the company. FOR Academy (the first unit to launch) and FOR Tech are
sections of it. v1 has five pages in Arabic (default, unprefixed) and English (under `/en`):
home `/`, `/academy`, `/tech`, `/about`, `/contact`. It is
built to grow into the Academy platform (course and lesson pages, student accounts, paid courses,
progress, a dashboard) and later FOR Tech pages, without a rewrite.

## Design idea

FOR is a preposition: it needs a word after it. The bar in the logo is that blank. The hero draws
the FOR logo as an engineering spec with its real measurements (CAP 1.00, GAP 0.10, BAR 0.54),
after the approved motion logo "Spec + the blank opens", and the bar drops into its slot. The rest
of the page keeps the same drawing language: the open line as a timeline (How FOR works), FOR Tech
drawn as a dashed outline on a grid because it is not built yet, and FOR Academy as a drawing's
title block where every field is a plain fact.

Company context, brand rules and the page spec live in the `hq` repo:
`hq/CLAUDE.md`, `hq/website/sitemap.md`, `hq/brand/project/README.md`. If this repo and `hq`
disagree, `hq` wins.

## Run it

```bash
npm ci
npm run dev        # http://localhost:3000 (Arabic) and /en (English)
```

Checks (the same ones CI runs on every pull request):

```bash
npm run lint
npm run typecheck
npm run format:check
npm run build
```

Node 22 (see `.nvmrc`). Environment variables are listed in `.env.example`; none are needed to run
locally.

## Stack

| Part      | Choice                                  | Why                                                            |
| --------- | --------------------------------------- | -------------------------------------------------------------- |
| Framework | Next.js (App Router), TypeScript strict | Static pages now; server features when the platform needs them |
| i18n      | `next-intl`                             | Arabic default at `/`, English at `/en`, typed messages        |
| Styling   | CSS Modules + brand tokens              | The brand is the design system; no Tailwind, no UI kit         |
| Fonts     | `next/font/google`                      | Self-hosted at build time, no request to Google from visitors  |
| Hosting   | Vercel                                  | `main` → production, pull requests → preview URLs              |

Dependencies are pinned to exact versions. Runtime: `next`, `react`, `react-dom`, `next-intl`.
Everything else is development tooling.

## Folders

```
app/
  [locale]/              every page lives under the locale segment
    layout.tsx           <html lang dir>, fonts, header, footer, icons
    template.tsx         re-mounts per navigation: the page-arrival bar
    page.tsx             home
    academy/, tech/, about/, contact/   one folder per page
    opengraph-image.tsx  share image 1200×630, generated at build time
  robots.ts, sitemap.ts  every page in both languages
components/
  ui/                    brand primitives ported from hq/brand/project/components:
                         Button, Tag, Highlight, Card, Label, Navbar, SectionHeader, Field, Logo
  sections/              page sections. Shared: SiteHeader (+ NavLinks, LanguageSwitch),
                         SiteFooter, PageHero, SpecMark/SpecDrawing (the logo drawing), Track
                         (a sequence on the open line), Units, Beliefs, Waitlist (+ WaitlistForm).
                         Per page: Completion (home), AcademySpec, Audience, Faq (academy),
                         TechAreas, SystemDiagram, TechStatus (tech), TextBlocks (about),
                         ContactCards (contact)
content/
  courses/<slug>/        course content (course.json now, MDX lessons later); see its README
lib/
  i18n/                  locales, routing, locale-aware Link/usePathname, message loading,
                         a key-parity check for ar/en
  pages.ts               every page path; localePath() for public URLs
  metadata.ts            per-page title, description, canonical, hreflang, Open Graph
  waitlist/              email validation, the server action, storage
  content/courses.ts     typed loader for content/courses
  brand/wordmark.ts      the FOR glyph path and bar geometry, for the hero drawing and OG image
  fonts.ts, site.ts      brand fonts; site settings (URL, email, social links)
messages/
  ar.json, en.json       every line of copy. Never hard-code copy in components.
public/brand/            logos and favicons copied from hq/brand
styles/
  tokens.css             exact copy of hq/brand/for-tokens.css (do not edit here; recopy)
  globals.css            base styles, font wiring, dark bands, accent switching
proxy.ts                 next-intl locale routing
```

### How it grows

- **Course pages:** `app/[locale]/academy/courses/[slug]/page.tsx`, reading `lib/content/courses.ts`,
  with `generateStaticParams` so they stay static. Lessons as MDX next to `course.json`.
- **Accounts, progress, payments:** server-only code under `lib/`, Route Handlers in `app/api/`
  or Server Actions, and signed-in routes in a route group such as
  `app/[locale]/(platform)/dashboard/`. The waitlist table lives in the same Supabase project the
  platform will use.

## Rules that matter in code

- **Copy:** in `messages/*.json` only. `npm run typecheck` fails if the two files have different
  keys.
- **Direction:** use logical properties (`margin-inline-start`, `padding-block`,
  `inset-inline-end`) so one stylesheet serves RTL and LTR. Never `left`/`right`.
- **Colour:** the page accent is Signal orange (the company). FOR Academy blocks set
  `data-accent="academy"` for gold. One accent moment per section. Coloured text uses the `*-text`
  tokens; never orange or gold text on bone.
- **Dark bands:** `data-surface="dark"` flips a section to graphite with the brand's dark values.
- **Motion:** all of it is decoration on a complete static page, and all of it is off under
  `prefers-reduced-motion`. Hero drawings: spec lines draw in, the bar drops into its slot and
  blinks (1.1s, `steps(1)`; the only place the bar blinks). Home hero: `IntroFilm`, a 21-second intro film that
  fills the first screen, drawn in the browser (no video file). The FOR letters open into a
  building drawn as a plan ("Plan v1"), with the logo's bar as the pen. A light from above falls
  on one floor at a time and on a panel beside the building that tells its story: FOR Academy
  (students come in, build a project, leave through the job-market door), then FOR Tech (a
  meeting with a client, a system drawn on the board, services leaving the floor). Then the whole
  building lights up and folds back into the FOR logo, as wide as the building; the last frame
  is the first, so it loops. While the logo is on screen (start and end of the loop), scrolling
  hands it over to the header: a fixed copy shrinks and moves up onto the header logo, which shows
  again when it arrives (`data-film-logo-away` on `<html>` hides it meanwhile), and the film holds
  still until the page is back at the top. Every frame is a
  function of time (`frame(t)`), sized in world units (`--u`, from container units). Moving parts
  are placed with `transform`, never `left`/`top`, so the film causes no layout shift. Silent,
  loops, follows the mouse a little, pauses off screen, in a background tab and with its button;
  rests on the first frame under reduced motion. `?film=render` exposes `window.__filmSeek(ms)`
  for rendering it to MP4 frame by frame.
  Page arrival: a signal bar runs across
  the top (`template.tsx`). Scroll: `.reveal` and the Track line use CSS scroll-driven animations
  where supported. Home: the "FOR ___" sentence cycles its completions over the bar.
- **New page:** add its path to `lib/pages.ts`, its title and description under `pages` in both
  message files, and a folder in `app/[locale]/` calling `setupPage` and `pageMetadata`.
- **Logos:** use `<Logo>`; never set the wordmark in a font.

## Waitlist

The form posts to a Server Action (`lib/waitlist/actions.ts`): email validated on the client and
the server, a honeypot field against bots, no tracking. It stores only email, language and time.

Storage is Supabase (`lib/waitlist/store.ts`), written from the server with `SUPABASE_URL` and
`SUPABASE_SECRET_KEY`. Without those variables the form uses a stub: it shows success and stores
and logs nothing.

The Supabase project is `for-website` (Frankfurt, `eu-central-1`) in the company's Supabase
account. The table is created by `supabase/migrations/20261206200500_create_waitlist.sql`: RLS on,
no policies, and no grants to `anon` or `authenticated`, so only the server key can read or write.
Emails are stored lowercase (the action normalises them; a check constraint enforces it).
`SUPABASE_URL` is set in Vercel; `SUPABASE_SECRET_KEY` is added in Vercel by the founders (never
in this repo). What the site stores is explained to visitors on `/privacy`.
