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
  - Click a node to select it, then use these shortcuts (all built into
    Mind Elixir, except `x`):
    | Key | Action |
    | --- | --- |
    | `Tab` | Add a child (subtask) under the selected node |
    | `Enter` | Add a sibling after the selected node |
    | `Delete` / `Backspace` | Remove the selected node |
    | `x` | Toggle the selected node complete — first press turns a plain node into a checked-off to-do; press again to uncheck it |
    | `F2` or double-click | Rename the selected node |
    | Right-click | Context menu with the same add child/sibling/remove actions, plus focus mode and links |
  - **Drag a node onto another node** to move it under a new parent — a
    preview line shows where it'll land before you drop it. This is how to
    move a subtask from one task to another.
  - Selecting a node also shows a small floating panel in the top-right
    corner with the same actions as a mouse-only alternative: **✓ Toggle
    done** (same as pressing `x`) and, once a node is a to-do, **Remove
    to-do** (clears its checkbox entirely, turning it back into a plain
    organizational node — this one is toolbar-only since it's a less
    common cleanup action). A to-do node shows a `☐`/`☑` icon; a completed
    one is also dimmed and struck through.
  - Changes autosave as you edit — a "Saved" indicator appears in the
    top-left after each change.

## Windows taskbar shortcut

For a double-clickable shortcut you can pin to your taskbar instead of
running `npm run dev` from a terminal every time:

**Prerequisites:** Node.js/npm installed and on your `PATH`, and Google
Chrome or Microsoft Edge installed (Edge ships with Windows, so this is
normally already satisfied).

**One-time setup**, from a PowerShell prompt in the repo folder:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\windows\create-shortcut.ps1
```

This creates a `MyMind To-Do.lnk` shortcut on your Desktop with the app's
icon. Drag it from the Desktop onto your taskbar, or right-click it and
choose "Pin to taskbar" (on Windows 11, click "Show more options" first to
see that item).

**What launching it does:** it builds/installs the app if needed, starts a
local static server for it if one isn't already running, and opens it in a
chromeless "app mode" browser window (no address bar or tabs) via
`scripts\windows\start-mymind-todo.bat`. It's safe to click repeatedly — a
second launch reuses the already-running server rather than starting a
duplicate one. The very first launch can take a little while (installing
dependencies and building); after that it opens in a couple of seconds.

If you pull code updates from git, delete the `dist` folder (or run
`npm run build`) once so the next launch picks up the new build — the
launcher only rebuilds automatically when `dist` is missing.

If Windows won't run the `.vbs` launcher in your environment (some
security software blocks VBScript execution), you can instead pin
`scripts\windows\start-mymind-todo.bat` directly — it does the same thing,
just with a console window that flashes briefly on launch.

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
