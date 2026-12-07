---
title: Web-Builder
description: A visual website builder where you drag, drop, resize and edit together — then take the HTML and CSS home.
year: 2025
order: 3
role: Canvas Editor · Frontend
medium:
  - Next.js
  - React 18
  - TypeScript
  - Tailwind CSS
  - Radix UI
  - React DnD
  - Socket.IO
  - Express
  - Prisma
  - MongoDB
  - Clerk
  - Cloudinary
dimensions: Team of 3 · 93 components in 15 groups · Sep–Dec 2025
motif: swan
frame: ornate
poster: /iii-gallery/web-builder/3.jpg
---

<!-- TODO: Add repo:, demo:, and video: to frontmatter when ready. -->

::canvas-blueprint
#canvas
## The story

An idea for a website usually dies somewhere between the sketch and the code. Web-Builder removes that gap: **drag → shape → arrange → preview → export.**

The hard part is not putting a box on a screen. It is making that box obey the hand.

## My role

In a team of 3, I focused on the editor, the place users actually touch: drag and drop, resize and rotate, sections, the layers panel, context menus, preview mode and property editing.

## Five moments

![Editor with component library, canvas split into header and section, and properties panel](/iii-gallery/web-builder/1.jpg)
*An empty page already has a skeleton: header, sections, footer. Library on the left, properties on the right.*

![Dragging an Image component onto the canvas drop zone](/iii-gallery/web-builder/2.jpg)
*Pick up a component and the canvas answers: here is where it can land.*

![Product page with several elements selected, showing resize and rotate handles](/iii-gallery/web-builder/3.jpg)
*Select a group, then move, resize, rotate or duplicate it. A card carries its children with it.*

![Layers panel grouping elements by header and section](/iii-gallery/web-builder/5.jpg)
*The page seen as structure: elements grouped by region, each one can be hidden, locked or removed.*

![Export dialog with generated HTML and CSS options](/iii-gallery/web-builder/4.jpg)
*The way out: HTML and CSS, multi-page, with responsive rules and minification.*

## Mindset

- **The hand comes first.** If dragging stutters, no feature makes up for it.
- **A page is data.** Elements are JSON; the screen is only one way to read it.
- **Local first, network second.** Apply the change on your screen immediately, then tell the others.
- **Borrow habits, don't invent them.** `V` to select, `H` to pan, `Ctrl+Z` to regret.

#blueprint
## Architecture

```text
Next.js editor ── REST ───────▶ Express ── Prisma ──▶ MongoDB
   │    ▲                          │
   │    └── Socket.IO · room per project
   │                               └─────────────────▶ Cloudinary
   └── Clerk ── signed webhook (Svix) ──▶ Express
```

**Key decision:** each page is stored as one JSON document: `type`, `props`, `styles`, `responsiveStyles`, `position`. Flexible enough for 93 components; the price is that the canvas, the preview and the exporter must all read it the same way.

## Engineering highlights

- **Transient state:** drag, resize and rotate live in a `ref`, render at most once per `requestAnimationFrame`, and commit to React state on release.
- **Three breakpoints:** desktop, tablet and mobile each keep their own style overrides.
- **Snap and select:** 10 px grid snapping, marquee selection, group dragging.
- **Bounded history:** undo/redo keeps 50 snapshots per page session.
- **Realtime with a budget:** cursors every 33 ms, drag positions every 50 ms, layout writes debounced to 1 s.
- **Quiet auto-save:** fires 30 s after the last change, and only if the data actually differs.
- **Collaboration roles:** owner, editor, viewer; invitations by tokenized link.

## Mistakes and lessons

| What happened | What it cost | The fix | Lesson |
| :--- | :--- | :--- | :--- |
| Pushed every mouse move into global state | Dragging lagged | Ref + `requestAnimationFrame` · **fixed** | Not every frame deserves a state update |
| Old selection joined a new drag | Elements stuck to the cursor | Explicit drag group · **fixed** | Selection and dragging are two intentions |
| Pages shared object references | Editing one page touched another | Deep clone, per-page section state · **fixed** | Immutability is a boundary, not a style |
| Stored media as base64 inside JSON | 50 MB payload limits, failed history writes | Cloudinary and stripped snapshots · **partly** | A document holds links, not files |
| Let one properties panel grow to 23,000 lines | Every change is risky | A property schema per component · **open** | Split before it hurts |
| Exporter ignores canvas positions | Output differs from what you designed | One shared renderer · **open** | WYSIWYG is a contract |
| Server trusts the client's user ID | UI roles are not real security | Verify the Clerk token on API and socket · **open** | Permissions belong on the server |

## What's next

Server-side authentication · conflict handling beyond last-write-wins · export that matches the canvas, with escaped content · type errors that fail the build · tests and a CI pipeline aligned with MongoDB.

## Keywords

`Drag and Drop` · `WYSIWYG` · `JSON Document Model` · `Optimistic UI` · `WebSocket Rooms` · `Presence` · `Throttle / Debounce` · `Undo / Redo` · `RBAC` · `Responsive Breakpoints` · `Code Generation`
::
