# Ammar — 3D web starter

A Next.js App Router starter with TypeScript, Three.js, React Three Fiber, and
Drei. The home page includes an interactive WebGL scene to build on.

## Get started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in a WebGL-capable browser.
Drag the scene to rotate the object.

## Project map

- `src/app/page.tsx` — landing page and content
- `src/app/hero-scene-canvas.tsx` — client-side Three.js scene
- `src/app/hero-scene-loader.tsx` — loads the WebGL scene without server-side rendering
- `src/app/globals.css` — page styling and responsive layout

Useful commands:

```bash
npm run lint
npm run build
```
