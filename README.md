# 3D-House-Explorer
Build a House to explore.

## Cedar House

A first-person desktop walkthrough built with Three.js, TypeScript and Vite. Start in the great room. The stairs along the green wall lead up to the loft. The study door is beside the TV, and the front door leads out to the garden.

Use Node.js 22.12+ and run `npm ci` followed by `npm run dev`. Open the local URL printed by Vite. Run `npm run build` to type-check and build, then `npm run preview` to serve the production build.

Click to capture the mouse, Esc to release. Arrow keys also turn the camera. Move with WASD, hold left Shift to run, press E near a door to slide it, and R to return to the starting view.

All geometry is generated in src/main.ts. The garden has a fixed walking boundary. Requires WebGL 2 and a keyboard.
Third-person view is the default. Press V to switch between first and third person. Mouse or arrow keys orbit the explorer.
