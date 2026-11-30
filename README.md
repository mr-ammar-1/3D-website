# Duskvora

Design your world. Build your setup.

An interactive 3D room where you build a gaming or developer setup, change its light and mood, and take the PC apart. Every object is modelled in code and drawn live in the browser.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

Use the production build for recordings. It is faster and has no development badge. For a steady capture, open About and set render quality to High.

## Stack

Next.js (App Router), React, TypeScript, Three.js with React Three Fiber and Drei, GSAP, Zustand, Tailwind CSS, Lucide.

No 3D models are downloaded. The fonts (Geist, OFL) are stored in `src/app/fonts`.

## Where things are

```
src/
  app/                 page, layout, global styles, fonts
  components/
    navigation/        top bar
    landing/           opening screen
    studio/            canvas, panels, camera bar, inspector
    showcase/          finished-setup view, demo controls
    gallery/           gallery and about dialogs
    ui/                shared controls, dialog, toast, error guard
  data/                themes, options, component copy, gallery setups
  store/               setup and interface state, actions, scene API
  three/
    scene/             director, camera, effects, layout, live state
    models/            room, desk, chair, monitors, PC, keyboard, accessories
    animations/        power sequence, exploded view, camera, demo film
    materials/         material library, procedural textures, screens
    interactions/      hit targets, PC hotspots, screenshot
    utils/             geometry kit, seeded random, motion preference
  utils/config.ts      validation, save and load, share links
```

## How it works

- **State never animates through React.** The stores hold what the visitor chose. `Director` eases lights and materials toward that each frame, and GSAP drives the mutable `rig` in `scene/live.ts`.
- **The interface does not import three.js.** It calls `store/sceneApi.ts`, and the scene registers itself when its chunk loads.
- **Shared links are untrusted input.** `utils/config.ts` checks every field against a whitelist and rejects the whole link if any field is wrong.

## Performance

- Static parts that share a material are merged into one draw call. Keycaps and light tiles are instanced.
- Shadow maps re-render only while something that casts a shadow is moving.
- Bloom runs at half resolution into a packed HDR target.
- Each quality tier has a pixel budget. Auto steps down when the frame rate drops.
- Rendering stops while the tab is hidden.

## Keyboard

`1` to `4` camera views, `0` reset camera, `P` power, `Esc` step back, `Space` pause the demo.
