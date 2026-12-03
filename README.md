# Folder Studio

Custom macOS Finder folder icons, drawn entirely in the browser.

**Live: [folders.naerdev.ch](https://folders.naerdev.ch)**

Pick a folder colour and style, place an image, symbol or generated mark on the folder,
then export a real icon macOS accepts — or copy it and paste it straight into Get Info.

## Features

- **Subjects from anywhere** — file picker, drag and drop, ⌘V paste, a built-in vector
  symbol library, or a description that resolves to a symbol or a generated abstract mark.
- **A real Finder folder** — the silhouette, tab, rim, inner shadow, flap highlight and
  bottom lip are constructed as vector geometry on a 1024 × 1024 canvas. Recolouring
  retunes the material in HSL (lift, chroma cap, small cool hue shift) instead of laying
  a flat tint over one drawing.
- **12 colours + HEX** — Finder blue, graphite, silver, black, red, orange, yellow, green,
  teal, cyan, purple, pink, plus a native picker and a hex field.
- **4 styles** — Standard, Dark, Light and Mono, each with its own light response.
- **Adjustments** — size, rotation, horizontal/vertical drag, arrow-key nudging, layering
  (on top of the folder, or inside it: clipped to the paper face), contact shadow, reset.
- **Exports** — 1024 × 1024 PNG with a true alpha channel, a genuine `.icns` containing
  16–1024 px variants, and copy-to-clipboard for the Finder workflow.
- **Private** — no uploads, no account, no analytics. The project is remembered in
  `localStorage` only.

## How it works

One `<svg>` scene (`src/components/FolderArt.tsx`) is the single source of truth. The
preview renders it directly; every export serialises that same node with
`XMLSerializer`, rasterises it through a `Blob` URL and a canvas, and encodes the result.
What you see is what you download.

```
src/
  App.tsx                 wiring, paste/drop/import, exports, drag payload
  components/
    FolderArt.tsx         the vector folder + subject scene
    Stage.tsx             preview surface, drag/keys, footer actions
    Inspector.tsx         subject, adjustments, colours, styles
    SymbolPicker.tsx      searchable symbol grid
    Dialogs.tsx           apply-in-Finder, about, symbols, new project
  lib/
    folder.ts             colours, styles, material palette, geometry
    color.ts              hex/HSL helpers, contrast, readable ink
    subject.ts            description → symbol or abstract mark
    symbols.ts            31 vector symbols + matching
    procedural.ts         5 abstract-mark families
    image.ts              import/normalise, clipboard, flat-background removal
    export.ts             PNG, ICNS, clipboard, drag payload
  hooks/                  theme, toasts, persisted project state
```

The ICNS writer emits PNG-payload elements (`icp4`–`icp6`, `ic07`–`ic10`, `ic11`–`ic14`)
and self-checks the container length and every payload's dimensions before download.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck
npm run build      # static output in dist/
npm run preview
```

React 19, TypeScript, Vite 7 and Tailwind CSS v4. No backend, no runtime dependencies
beyond React.

## Deploy

Cloudflare Pages, GitHub source, `main` branch, build `npm run build`, output `dist`.
The custom domain `folders.naerdev.ch` is a proxied CNAME to the Pages project.

## Limits worth knowing

- Subject generation is local: 31 hand-drawn vector symbols plus five procedural
  abstract-mark families. There is no cloud image-generation model behind the
  description field, so results are geometric and always available offline.
- Dragging into Finder depends on the browser handing a real file to macOS. The app
  puts `DownloadURL` and a `Files` entry on the drag; when the system refuses the drop,
  copying the PNG and pasting with ⌘V in Get Info is the dependable route.
- "Remove flat background" works on images with a solid border-connected background;
  it refuses rather than guessing when the image is already transparent.
- Safari and Firefox restrict clipboard reads; the ⌘V paste path is used there instead.
