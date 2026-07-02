# MyMind To-Do

A local-only app for turning to-do lists into mind maps. Each project or
client gets its own map — the root node is the project/client name, and
branches break the work down into tasks and subtasks. Any node, at any
depth, can be turned into a to-do item and checked off.

Built on [Mind Elixir](https://github.com/ssshooter/mind-elixir-core), an
open-source, framework-agnostic mind-mapping engine with pan/zoom,
keyboard shortcuts, and a clean JSON data model.

## Running locally

```sh
npm install
npm run dev
```

Open the printed local URL. There's no backend and no accounts — everything
is stored in your browser's `localStorage`.

To produce a production build:

```sh
npm run build
```

## Using it

- **Dashboard** (`/`): create, rename, delete, and open maps.
- **Map view** (`/map/:id`): a Mind Elixir canvas for the selected map.
  - Structural editing (add child/sibling, rename, delete, drag to
    reorganize, pan/zoom) uses Mind Elixir's own defaults — click a node
    and use its toolbar/context menu, or the built-in keyboard shortcuts
    (e.g. Tab to add a child, Enter to add a sibling, double-click or F2 to
    rename, Delete to remove).
  - Selecting a node shows a small floating panel in the top-right corner
    with two buttons: **Toggle to-do** (marks the node as a to-do item, or
    removes that status) and **Mark done / undone** (only enabled once the
    node is a to-do). A to-do node shows a `☐`/`☑` icon; a completed one is
    also dimmed and struck through.
  - Changes autosave as you edit — a "Saved" indicator appears in the
    top-left after each change.

## Data model

Each saved map is a `StoredMap`:

```ts
interface StoredMap {
  id: string
  name: string
  createdAt: number
  updatedAt: number
  data: MindElixirData // Mind Elixir's native export format
}
```

All maps live under a single `localStorage` key, keyed by `id`.

To-do state is stored directly on a node's `metadata`:

```ts
metadata: { isTodo: boolean, done: boolean }
```

`icons` and `style` (color/strikethrough) are derived from `metadata`
whenever a node is mutated, so the visual state and the source of truth
never drift apart.
