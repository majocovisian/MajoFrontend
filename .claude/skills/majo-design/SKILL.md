---
name: majo-design
description: "Use when porting the visual design of MajoFrontend's Honorarios view (the canonical template) to any other view/feature in the app — page headers, KPI cards, filter bars, tables/lists, badges, buttons, selects, modals. Trigger on requests like 'aplica el diseño de honorarios a X', 'unifica el diseño de las vistas', or any styling-only change meant to match the rest of the app. Visual/CSS changes only — never touches business logic, hooks, or data fetching."
---

# /majo-design

Honorarios (`src/features/honorarios/`) is the reference implementation for MajoFrontend's visual design. This skill documents its patterns as reusable tokens/snippets and gives a step-by-step procedure for applying them to other views — filters, tables, cards, buttons, modals — without touching behavior.

**Re-skin only what already exists.** This skill restyles pieces the target view already has — it never adds a piece the target view lacks just because Honorarios has it. If a view has no KPI row, no modal, no dropdown menu, no status badge, etc., leave that gap as-is; do not invent a KPI row, modal, or menu for it. Only touch a piece that already exists in that view's JSX.

## Canonical source files (read these, don't guess)

When applying a pattern, open the real file and copy the actual className — the tables below are a quick reference, the source is ground truth.

- `src/app/(dashboard)/honorarios/page.tsx` — page shell
- `src/features/honorarios/components/HonorariosContainer.tsx` — page header, KPI cards grid, layout composition
- `src/features/honorarios/components/HonorariosFilters.tsx` — filters card (DarkCard), native `<select>`, searchable combobox (Popover+Command), dropdown menu (Descargar), modal
- `src/features/honorarios/components/HonorariosList.tsx` — list/table card, status badges, row action buttons, pagination, empty state
- `src/components/ui/dark-card.tsx`, `src/components/ui/dark-select.tsx` — shared dark-mode-aware primitives used by the above

## Design tokens

**Brand color** (hardcoded hex, not a Tailwind theme token — stay consistent with the existing pattern, don't invent a new token):
- Primary: `#004a99` (buttons, icons, headings, accents)
- Primary hover / light accent: `#0061bd`
- Dark-mode accent (replaces `#004a99` text/icon on dark bg): `#5C9DFF`
- Neutrals: `slate-50/100/200/400/500/700/800/900` + `white` / dark `slate-900` backgrounds
- Semantic: `emerald-600` (download/confirm/success), `red-500` (delete/danger), amber `#f59e0b` / green `#22c55e` / blue `#3b82f6` (status badges, as inline `style`, see `EstadoBadge` in `HonorariosList.tsx`)

**Typography**
- Eyebrow/label (above headings, above inputs): `text-[10px] font-black uppercase tracking-widest` (or `tracking-[0.2em]` / `tracking-[0.28em]` for section eyebrows), color `text-slate-400` / `text-slate-500 dark:text-slate-300` for form labels, `text-[#0061bd] dark:text-[#5C9DFF]` for section eyebrows
- Page title: `text-2xl md:text-3xl font-black uppercase leading-none text-[#004a99]`
- Section/card title: `text-xl font-black uppercase text-slate-900 dark:text-white`
- Body/description: `text-sm font-medium text-slate-500 dark:text-slate-400`
- Data values (KPI numbers, table cells): `font-black`, sizes vary by role (`text-3xl` for KPI, `text-xs`/`text-sm` for table cells)

**Radius** (pick by role, don't mix within the same role)
- Content cards (KPI cards, list/table container): `rounded-3xl`
- Modals, dropdown/menu panels, avatar thumbnails: `rounded-2xl`
- Interactive controls — inputs, selects, comboboxes, popover panels, icon buttons: `rounded-xl`
- Pill buttons, badges: `rounded-full`
- Page header bar: `rounded-md` — confirmed intentional by the user (not an outlier to "fix"), copy it exactly. It's the one container that doesn't follow the `rounded-3xl` content-card radius.

**Borders / shadows**
- Outer container border: `border border-slate-200 dark:border-slate-800`
- Inner separators: `border-slate-100 dark:border-slate-700`
- Default elevation: `shadow-sm`; elevated overlays (modals, dropdowns): `shadow-xl` / `shadow-2xl`

**Height scale for row controls** (inputs, selects, buttons that sit in the same row): `h-10`. Keep every control in a filter/action row on this height.

## Light / dark mode surfaces

The app has real theme CSS variables (`--background`, `--card`, `--popover`, defined in `src/app/globals.css`, exposed as `bg-background`/`bg-card`/`bg-popover`) — but Honorarios' own hand-built pieces (header, KPI cards, DarkCard, list card, modal, native select, dropdown menu) **bypass those tokens and hardcode literal `slate-*` classes instead**. Only the untouched shadcn primitives (`Popover`, `Command`) still resolve through `bg-popover`. When copying a Honorarios pattern, match what Honorarios *actually does*, not the token it could theoretically use:

| Surface | Light | Dark | Where |
|---|---|---|---|
| Page background | `bg-slate-50` | `dark:bg-background` (token) | `app/(dashboard)/honorarios/page.tsx` |
| Card / container (header, KPI card, DarkCard, list card, native select, combobox trigger) | `bg-white` | `dark:bg-slate-900` | most of Honorarios |
| Table header row | `bg-slate-50` | `dark:bg-slate-800/50` | `HonorariosList.tsx` |
| Modal panel | `bg-white` | `dark:bg-slate-900` | modal in `HonorariosFilters.tsx` |
| Dropdown menu / floating action menu | `bg-white` | `dark:bg-slate-800` | `DropdownMenuContent` in `HonorariosFilters.tsx` |
| Popover/Command panel (searchable combobox) | `bg-popover` (token, resolves white) | `bg-popover` (token, resolves dark automatically) | unstyled — don't override its background |
| Modal backdrop | `bg-black/50 backdrop-blur-sm` | same (no dark variant needed) | modal in `HonorariosFilters.tsx` |
| Outer border | `border-slate-200` | `dark:border-slate-800` | container-level |
| Inner separator border | `border-slate-100` | `dark:border-slate-700` | row/section dividers, dropdown items |
| Primary text | `text-slate-900` | `dark:text-white` | headings, values |
| Secondary/body text | `text-slate-500` / `text-slate-600` | `dark:text-slate-400` / `dark:text-slate-300` | descriptions, labels |
| Muted/eyebrow text | `text-slate-400` | `dark:text-slate-500`/`dark:text-slate-600` (varies) | eyebrows, empty states |

**Page background ownership:** only the route's `page.tsx` paints the page background (`bg-slate-50 dark:bg-background`, the real theme token — this is the one place Honorarios uses it instead of a literal). The feature's `*Container.tsx` root `<div>`, and any of its own loading-state wrapper, must be `bg-transparent` and must not repaint their own background — see `HonorariosContainer.tsx`'s root div (`bg-transparent`) and its loading skeleton (no bg class at all). A container that paints its own `bg-slate-50 dark:bg-slate-900/950/etc.` on top of the page's background is a bug, not a variant: it was found and fixed in `BanosContainer.tsx` (root div and loading div both had their own `dark:bg-slate-950`, and `app/(dashboard)/banos/page.tsx` itself had `dark:bg-dark-bg` — a leftover `tailwind.config.js` custom color instead of the shared `dark:bg-background` token). When applying this skill to a new view, check both files: the route's `page.tsx` and the container's root/loading divs.

Known inconsistency (don't silently "fix" it, just be aware): modal panels use `dark:bg-slate-900` while the dropdown/floating menu uses `dark:bg-slate-800` — both are "elevated surface on top of a card" but Honorarios styles them one shade apart. When porting a **modal**, use `dark:bg-slate-900`; when porting a **dropdown/menu**, use `dark:bg-slate-800`. Match by component type, not by "elevated surface" in the abstract.

Every custom-built surface needs *both* a light and a dark class explicitly — this codebase does not rely on `prefers-color-scheme`, dark mode is class-based (`darkMode: 'class'` in `tailwind.config.js`), so a missing `dark:` variant means that surface stays light-styled (often unreadable) when the app is in dark mode.

## Component patterns

### Page header
Copy from `HonorariosContainer.tsx` lines 84-116 exactly, including the radius: `flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900`. Left side: icon tile `hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex` (hidden below `md`), then eyebrow `text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]`, `h1` `text-2xl md:text-3xl font-black uppercase leading-none text-[#004a99]`, description `text-sm font-medium text-slate-500 dark:text-slate-400`. Right side (optional, e.g. a live clock): big value `text-2xl md:text-3xl font-black leading-none text-[#004a99]`, small caption `text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300`.

Intentional, confirmed by the user — do not "fix": the header's own eyebrow, `h1`, and clock text use the raw hex (`text-[#0061bd]` / `text-[#004a99]`) with **no `dark:` variant**, unlike the list card's section eyebrow (`text-[#0061bd] dark:text-[#5C9DFF]`). This looked like a bug (an earlier version of this skill said so and got it wrong) but it isn't — the page header keeps the literal brand blue in both light and dark mode. Copy it exactly as-is, with no `dark:` variant on the eyebrow/`h1`/clock, when porting a header to another view.

### KPI card
Copy the `KpiCard` helper at the bottom of `HonorariosContainer.tsx`: `rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900`, eyebrow label + icon row, big `text-3xl font-black` value, small detail line. Grid: `grid gap-4 md:grid-cols-4` (adjust column count to however many KPIs the view needs).

### Filters card
Wrap in `DarkCard` (`src/components/ui/dark-card.tsx`) with `title`/`subtitle`. Inside: `flex flex-wrap items-end gap-4` — a `flex-1 grid grid-cols-1 gap-4 md:grid-cols-N` for the filter fields, plus any action button(s) as a sibling so everything lands on one row at `h-10`. Each field is:
```jsx
<div className="space-y-1.5">
  <label className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-300">
    {label}
  </label>
  {/* control */}
</div>
```

### Native select (for a fixed, short options list — periods, roles, states)
```jsx
<select
  value={value}
  onChange={(e) => onChange(e.target.value)}
  className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-900 dark:text-white cursor-pointer"
>
  {/* options */}
</select>
```

### Searchable combobox (for picking one item out of a long/dynamic list — e.g. an employee)
Popover + Command, exactly as in `HonorariosFilters.tsx` (`Buscar empleado`): trigger is a `Button variant="outline" role="combobox"` styled like the native select above (`h-10 rounded-xl border-slate-200 shadow-sm`) with a `ChevronsUpDown` icon; `PopoverContent` holds a `Command` with `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup` of `CommandItem`s with a `Check` icon toggled by `cn(...)`.

### Dropdown menu (action menu attached to a button)
Use `DropdownMenu`/`DropdownMenuTrigger`/`DropdownMenuContent`/`DropdownMenuItem` from `src/components/ui/dropdown-menu.tsx` — **never** a hand-rolled `absolute` `<div>` gated by local state. Radix portals the content out of the DOM tree, so it isn't clipped by an ancestor's `overflow-hidden` (every `Card`/`DarkCard` has `overflow-hidden` — this bit us once in Honorarios itself). Trigger button: pill style (`rounded-full bg-[#004a99] hover:bg-[#0061bd] text-white font-black text-[10px] uppercase h-10`), content: `rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-800`, items are icon-tile + title/description rows (see `HonorariosFilters.tsx`).

### List / table card
Copy the outer wrapper from `HonorariosList.tsx`: `overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900`, a header row (eyebrow + `h2` title + description on the left, a rounded-full count pill on the right, `border-b`), then `Table`/`TableHeader`/`TableBody` (shared `ui/table` primitives) with `text-[10px] font-black uppercase tracking-widest` column headers, and `TablePagination` (`src/components/shared/TablePagination.tsx`) below.

### Row action buttons (icon-only, inside a table row)
`h-9 w-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-<semantic-color> hover:text-white hover:border-<semantic-color>` — pick the semantic hover color by action: view → `#004a99`, download → `emerald-600`, delete → `red-500`.

### Status badge
Small pill, `inline-flex items-center rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider`. Honorarios sets `backgroundColor`/`color` via inline `style` per status rather than Tailwind classes — follow that pattern only if the status set is a fixed small enum like Honorarios'; otherwise prefer Tailwind bg-/text- utility pairs.

### Modal
`fixed inset-0 z-100 flex items-center justify-center bg-black/50 backdrop-blur-sm` backdrop; panel `rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900`, header with `border-b`, scrollable body, footer with `border-t` and right-aligned action buttons.

## Procedure: applying this to another view

1. Open the target view's container/page and its child components. Inventory only the pieces it actually has (header? filters? a table? a modal? badges?) and map each one to its matching Honorarios pattern. Do not add pieces Honorarios has that this view doesn't — see the re-skin rule above. Also check the route's `page.tsx` and the container's root/loading divs against **Page background ownership** above — a container repainting its own background on top of the page's is a real bug class, not a style choice.
2. Port **one piece at a time** (e.g. just the filters bar first), not the whole page in one giant edit — makes review and rollback easy.
3. Copy the exact className strings from the Honorarios source file for that pattern, including both the light and the `dark:` class from the color map — adapt only the content (labels, icons, field count), never invent new spacing/radius/color values, and never drop the `dark:` variant.
4. Do not change props, handlers, state shape, or data flow. If a visual change seems to require a logic change, stop and ask — don't guess.
5. No comments in the code.
6. After each file edit, run:
   ```
   npx tsc --noEmit -p tsconfig.json 2>&1 | grep -i "<FileName>"
   npx eslint <path/to/file>
   ```
7. If the target view already has inline `absolute`-positioned dropdowns/menus inside a `Card`/`DarkCard`, check for the same overflow-hidden clipping bug fixed in Honorarios — convert those to `DropdownMenu` too while you're there.
8. Summarize what changed per file; flag any spot where the target view's existing behavior didn't map cleanly onto a Honorarios pattern, instead of silently improvising.
