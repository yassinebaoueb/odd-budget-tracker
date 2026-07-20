# UI_DESIGN.md — Design Philosophy, Motion & Quality Standards

## Design philosophy

The application MUST look and feel like a modern premium SaaS platform. Target design
quality comparable to: Vercel, Linear, Stripe Dashboard, Attio, Raycast, Dub.co, Arc
Browser, Supabase Studio. Avoid generic admin-template aesthetics. Every UI change
SHOULD improve perceived quality — when a component is touched, improve it rather than
merely preserving its previous appearance.

## Motion (MANDATORY, not decoration)

Motion must communicate state, hierarchy, feedback, navigation, success, loading. The
interface should always feel alive, polished, and responsive. Never allow abrupt UI
changes.

**Approved libraries**: Motion (formerly Framer Motion) — preferred, for all standard
UI motion. GSAP — marketing pages only. D3 — calculations and advanced SVG animations.
`react-countup`, `react-use-measure` as needed. MUST NOT introduce another animation
library without updating this file.

**Required motion, wherever applicable**: page transitions, route changes, card
entrances, modal/dialog/drawer/sidebar open-close, dropdown menus, accordions,
tooltips, toasts, tabs, tables, charts, forms, lists, search results, filters, empty
states, loading states, success states.

**Layout animations**: whenever elements move (dashboard cards, tables, kanban,
sidebar collapse, tabs, filters, dynamic forms) — use Motion's layout animations.
Avoid removing/recreating DOM nodes when a layout animation can do the job instead.

**Hover states**: every interactive element MUST have hover feedback (background
transition, border transition, soft glow, subtle shadow, opacity, scale). Scale range:
`1.01–1.03` — never aggressive scaling.

**Buttons**: hover animation, tap animation (scale `0.97–0.99`), loading animation,
disabled transition.

**Cards**: fade in, slide upward slightly on entrance, elevate on hover, animate
shadow and border color — cards should feel layered, not flat.

**Dashboards**: MUST feel premium — animated KPI cards, animated counters,
sparklines, chart transitions, staggered loading, skeleton placeholders, floating
tooltips, responsive layouts. Never present static dashboard content.

**Charts**: animate between datasets, animate lines/bars/area fills/tooltips/legends.
Never instantly replace chart data — prefer smooth interpolation.

**KPI cards**: count-up animations, trend arrows, animated percentage changes,
sparklines where appropriate, smooth refresh transitions. Numbers should never
abruptly change.

**Page transitions**: fade + slight vertical movement, or shared layout transitions.
Avoid hard page flashes.

**Loading experience**: never a blank screen — skeletons, progressive loading, blur
placeholders, animated shimmer, staggered reveal.

**Micro-interactions**: acknowledge saving, uploading, copying, drag & drop,
validation, notifications, search, sorting, filtering.

### Animation timing

| Element | Duration | Easing |
|---|---|---|
| Hover | 120–180ms | easeOut / spring, low bounce |
| Buttons | 80–120ms | easeOut |
| Cards | 300–450ms | spring, low bounce |
| Modals | 250–350ms | easeOut |
| Pages | 350–500ms | easeOut |
| Sidebars | 250–350ms | easeOut |

Never exceed 600ms unless intentionally cinematic.

### Performance rules for motion

- Prefer animating `transform` and `opacity`.
- Avoid animating `width`, `height`, `left`, `top`.
- Use lazy mounting where appropriate.
- Animations MUST NOT reduce responsiveness.

### Accessibility

- MUST respect `prefers-reduced-motion` — the app must remain fully usable without
  animation. Motion enhances usability; it must never block it.

## UI quality standards

- Premium spacing, excellent typography, consistent hierarchy.
- Soft shadows; glass/layered cards where appropriate; clean borders; modern gradients.
- Excellent dark mode; responsive layouts; minimal visual noise.
- Consistent iconography; thoughtful empty states; smooth transitions; pixel-perfect
  alignment.

## SDG visual language

- Each of the 17 SDGs has an official color (`sdgs.color_hex` in the DB) and optional
  icon (`icon_url`) — MUST use these consistently across charts, badges, and legends,
  never invent alternate colors per view.
- Monetary/score figures (TND, percentages) MUST use tabular-figure typography so
  columns of numbers align in tables and dashboards.