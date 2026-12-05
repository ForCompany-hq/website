# FOR website

The public site of FOR, starting with FOR Academy. v1 is one bilingual page: Arabic (default, at
`/`) and English (at `/en`). It is built to grow into the Academy platform (course and lesson
pages, student accounts, paid courses, progress, a dashboard) and later FOR Tech pages, without a
rewrite.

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
    layout.tsx           <html lang dir>, fonts, metadata (title, hreflang, icons)
    page.tsx             the v1 one-page site, sections in sitemap order
    opengraph-image.tsx  share image 1200×630, generated at build time
  robots.ts, sitemap.ts
components/
  ui/                    brand primitives ported from hq/brand/project/components:
                         Button, Tag, Highlight, Card, Label, Navbar, SectionHeader, Field, Logo
  sections/              page sections: SiteHeader, Hero, HowWeTeach, FirstCourse, Audience,
                         About, Beliefs, Waitlist (+ WaitlistForm), SiteFooter
content/
  courses/<slug>/        course content (course.json now, MDX lessons later); see its README
lib/
  i18n/                  locales, routing, message loading, a key-parity check for ar/en
  waitlist/              email validation, the server action, storage
  content/courses.ts     typed loader for content/courses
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

- **Course pages:** `app/[locale]/courses/[slug]/page.tsx`, reading `lib/content/courses.ts`,
  with `generateStaticParams` so they stay static. Lessons as MDX next to `course.json`.
- **Accounts, progress, payments:** server-only code under `lib/`, Route Handlers in `app/api/`
  or Server Actions, and signed-in routes in a route group such as
  `app/[locale]/(platform)/dashboard/`. The waitlist table lives in the same Supabase project the
  platform will use.
- **FOR Tech:** `app/[locale]/tech/`, with its own sections and the same `components/ui`.

## Rules that matter in code

- **Copy:** in `messages/*.json` only. `npm run typecheck` fails if the two files have different
  keys.
- **Direction:** use logical properties (`margin-inline-start`, `padding-block`,
  `inset-inline-end`) so one stylesheet serves RTL and LTR. Never `left`/`right`.
- **Colour:** the page accent is Academy Gold. Set `data-accent="signal"` on a section to switch
  it (only About FOR does). One accent moment per section. Coloured text uses the `*-text`
  tokens; never orange or gold text on bone.
- **Dark bands:** `data-surface="dark"` flips a section to graphite with the brand's dark values.
- **Motion:** the hero's bar is the only thing that moves (1.1s, `steps(1)`, off under
  `prefers-reduced-motion`).
- **Logos:** use `<Logo>`; never set the wordmark in a font.

## Waitlist

The form posts to a Server Action (`lib/waitlist/actions.ts`): email validated on the client and
the server, a honeypot field against bots, no tracking. It stores only email, language and time.

Storage is Supabase (`lib/waitlist/store.ts`), written from the server with `SUPABASE_URL` and
`SUPABASE_SECRET_KEY`. Without those variables the form uses a stub: it shows success and stores
and logs nothing.

Table (RLS on, no public policies, so only the server key can write):

```sql
create extension if not exists citext;
create table public.waitlist (
  id bigint generated always as identity primary key,
  email citext not null unique,
  locale text not null check (locale in ('ar', 'en')),
  created_at timestamptz not null default now()
);
alter table public.waitlist enable row level security;
```
