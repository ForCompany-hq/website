---
name: for-web-design
description: How to design or redesign a section or page of the FOR website so it attracts clients and stays fast. Use for any visual, layout or motion work in this repository.
---

# Designing for the FOR website

The founders' brief (2026-12-23): attractive to a client, never plain, very professional, with a technical touch, and the site must stay fast.
Brand rules in `hq/brand/project/README.md` still hold.

## Before drawing

- Say in one sentence what the visitor should feel or decide here. One section, one idea.
- Take the idea from the subject or from the logo (the bar, the blank that opens), not from a trend.
- Find the real material first: product screens, a true process, real words. Real screens beat any decoration.

## What makes it strong

- **Show it working.** A service is a small working scene, a project is its real interface. Text explains second.
- **Restraint around the work.** Graphite or bone ground, fine lines, generous space; the product's screens bring the colour. A project may tint its own sheet with a deep, quiet tone. Full-screen flat colour, tilted windows and giant names were tried for the gallery and rejected as messy.
- **Technical touch from drafting.** Fine grid, register marks, a line drawing that becomes the finished screen when the bar passes. No glow, gradients or glass.
- **Different neighbours.** Two sections in a row never share a layout. Avoid rows of identical cards.
- **Nothing covers what must be read.** A device in front of a screen must not hide its headline.
- **Packages:** who it is for, what you leave with, one action; the full comparison goes underneath.
- **A project** always has: real screens, the problem, the solution, the technology, and a button to try it. State only technology its screens or its makers confirm.
- **Honesty.** No invented clients, numbers or "most popular". Mark sample data and illustrative scenes.

## Motion

- Motion explains: something opens, connects, gets read, is filed. If it explains nothing, remove it.
- Each section has one main move. Buttons and hovers 100 to 200ms; scenes 500 to 750ms; staggers 30 to 80ms.
- Use the site's curves (`--ease-snap`, `--ease-draw`), transitions for anything a visitor can interrupt.
- Scroll drives a scene; it never takes the scroll away.

## Speed budget

- No animation library. Animate transform and opacity; at most one clip per screen.
- One passive scroll listener per section, one update per frame, reads before writes, idle off screen.
- Pictures through `next/image` with honest `sizes`; later pictures mount only when their scene is near.
- Check at 4x CPU slowdown: median frame about 17ms, CLS under 0.02, LCP under 1s locally.

## Always check

- Arabic and English, 1440 and 1280x720, a phone; marks under Arabic letters need line-height of 1.5 at large sizes.
- Reduced motion and no JavaScript: everything is readable as a plain list.
- Keyboard: every control reachable, focus visible. No sideways scroll, no console errors.
- Look at screenshots of several scroll positions, not only the first.
