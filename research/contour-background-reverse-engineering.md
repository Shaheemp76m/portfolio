# Lando Norris Website — Contour Background Reverse Engineering & Reconstruction Spec

## Section A — Reference Inspection

### 1. Sources Inspected & Accessibility
- **Live Website HTML & Assets (`https://landonorris.com/`)**: Publicly accessible. Inspected `<script>` and `<link>` tags pointing to:
  - `https://lando.itsoffbrand.io/dev-js/lando.OFF+BRAND.gold-android-fix-03.js` (~1.3 MB bundle, fetched to `/tmp/lando.js`).
  - `https://cdn.prod.website-files.com/67b5a02dc5d338960b17a7e9/css/lando-offbrand.shared.6e09a725a.css` (~stylesheet).
- **Public Case Study & Technical Breakdowns**:
  - `itsoffbrand.com/our-work/lando-norris`, `rickcreates.com/design/r/2025-11-20-lando-norris`, and developer analyses confirming Three.js + custom GLSL shaders + WebGL RenderTargets (FBOs).
- **Inaccessible / Proprietary**:
  - Unminified build-time source maps and Webflow CMS internal editor bindings are not publicly exposed. However, inline GLSL template literals inside `/tmp/lando.js` are unminified and readable directly.

### 2. Verified Technologies & DOM/JS Findings (`/tmp/lando.js`)
Inspecting `/tmp/lando.js` directly revealed **four distinct WebGL systems** managed by scene orchestrator `l9` (`[data-gl]` selectors):
1. **Hero Portrait / Helmet Fluid Mask (`m9` / `p9`, `O9`, `[data-gl="head"]`)**:
   - Uses a full 2D fluid solver (`p9`: advection -> externalForce -> viscous -> divergence -> Poisson pressure iteration (`4` steps) -> pressure gradient subtraction, `resolution: 0.1`, `dissipation: 0.96`, `dt: 0.014`).
   - Idle synthetic cursor loop `c9` drives gentle idle figure-eight motion on the portrait when the user stops moving the pointer.
2. **Background Noise Field (`f9`, `this.backgroundNoise`)**:
   - **Independent of the 2D fluid solver `p9`**. Renders a full-screen 2D quad into `this.renderTarget` (`WebGLRenderTarget`) using 3D Simplex noise (`snoise`) + domain distortion + eased pointer proximity (`CURSOR_INTENSITY`, `CURSOR_SCALE`, `CURSOR_BOUNCE`).
3. **Background Contour Renderer (`w9`, `[data-gl="background"]`)**:
   - Reads `f9`'s texture (`tBackgroundNoise`) on a full-screen plane (`width: sizes.width, height: sizes.height`), compares each texel's quantised `.r` value against 4 cardinal neighbors (`+THICKNESS`, `-THICKNESS` in X/Y), and draws `COLOR_FOREGROUND` wherever neighboring texels differ from the center texel.
4. **Other Independent WebGL Scenes**: `k9` (`tracks`), `_9` (`carousel`), `y9` (`helmet-scroll`), `x9` (`not-found`).

---

## Section B — Video Analysis (`VID_20261206_194949.mp4`)

### 1. Video Metadata (`ffprobe`)
- **Resolution & Aspect Ratio**: `1920x1080` (16:9), H.264 Baseline, `progressive`.
- **Frame Rate & Duration**: `60 fps` (`nb_frames: 2234`), `37.27s`.
- **Sampling Performed**:
  - `research/frames/overview_001..074.jpg`: `2 fps` across full 37s duration.
  - `research/sequences/seq_a_001..040.jpg`: `10 fps` dense capture during `00:05–00:09` across the collage transition and horizontal drift.

### 2. Chronological Visual Observations
| Interval / Frames | Section Visible | Contour Formations & Topology | Motion Characteristics |
|---|---|---|---|
| `00:00–00:06` (`overview_001–012`) | Dark hero/about editorial (`REDEFINING LIMITS`) | 3–4 broad, smooth closed and open sweeping ribbons on `#282C20` rendered in subtle muted olive `#363B25`. Wide spacing; low spatial frequency (NOT dense concentric rings). | Very slow, fluid undulations; loops pinch cleanly, widen, and slowly close/open without jitter. |
| `00:06–00:22` (`seq_a_001–040`, `overview_013–044`) | Dark -> Light Cream horizontal photo collage + quote | Same sparse, large-scale flowing curves transition cleanly from `#282C20` background onto light off-white background with subtle pale stone lines so photos & serif quotes dominate. | Continuous smooth evolution (`SPEED = 0.1` in `z`), unaffected in shape continuity by horizontal scroll. |
| `00:22–00:37` (`overview_045–074`) | Light `WORLD DRIVERS' CHAMPION` storefront section | Gentle wide sweeping contour arcs curve behind the left column (`overview_066` -> `overview_072`), expanding downward smoothly over 3 seconds while stationary. | Purely temporal field evolution; broad curvatures gently drift and merge at boundaries; coverage ends cleanly after this section. |

### 3. Topological Characteristics
- **No crowded small blobs**: Scale is global/macroscopic (~1.5–2.5 major formations visible across the viewport height at once).
- **Double-edge / clean isoline ribbons**: Because `step(0.5, fract(noiseFinal * 3.0))` quantises `[0, 1]` noise into alternating half-periods (`0.5` duty cycle across `NOISE_DETAIL = 3.0`), every noise peak/valley produces clean, smooth nested boundaries that grow, shrink, merge into connected ribbons, and pinch off cleanly as the 3D `z = uTime * 0.1` slice advances.

---

## Section C — Technical Analysis (Verified Shader Math)

From `/tmp/lando.js`, the exact contour field & extraction equations are:

1. **Pass 1 — Scalar Field Quantisation (`f9`)**:
   ```glsl
   vec2 uv = vUv;
   uv.x *= uAspect;

   // Subtle cursor modulation (optional gentle warp from eased pointer)
   vec2 mouse = uMouseCoords * 0.5 + 0.5;
   mouse.x *= uAspect;
   float cursor = clamp((1.0 - distance(mouse, uv) * 3.0) * uMousePace, -0.75, 1.0);

   // Slow-evolving large-scale distortion field (DISTORT_SCALE = 1.0, SPEED * 0.1 = 0.01)
   float noiseDistort = 0.5 + snoise(vec3(uv.x * 1.0, uv.y * 1.0, uTime * 0.01)) * 0.5;

   // Primary 3D Simplex scalar field warped by noiseDistort (SCALE = 1.0, DISTORT_INTENSITY = 0.5)
   float noiseFinal = 0.5 + snoise(vec3(
     (uv.x + (cursor * 0.15) + (noiseDistort * 0.5)) * 1.0,
     (uv.y + (cursor * 0.15) + (noiseDistort * 0.5)) * 1.0,
     uTime * 0.1
   )) * 0.5;

   // Repeated bands (NOISE_DETAIL = 3.0) thresholded at 0.5 -> binary 0/1 islands & ribbons
   noiseFinal *= 3.0;
   noiseFinal = fract(noiseFinal);
   float noiseBase = step(0.5, noiseFinal);
   ```
   **Why previous attempts looked wrong**: Using 4-octave FBM at high spatial scale (`2.15`) + `9` uniform steps creates small, busy, irregular blobs. Using **single-octave 3D Simplex (`SCALE = 1.0`) + slow `noiseDistort` (`0.5`) + `step(0.5, fract(x * 3.0))`** mathematically creates the exact wide, sculptural, minimalist Lando Norris contour ribbons!

2. **Pass 2 — Screen-Space Neighbor Edge Comparison (`w9`)**:
   - Compares center texel's binary `noiseBase` (`0.0` or `1.0`) against neighboring samples (`±dx`, `±dy`).
   - Wherever neighbors belong to a different binary band, `edge = 1.0` draws the crisp ~`1px–1.25px` contour boundary; interior stays `0.0` (transparent overlay onto our existing portfolio section backgrounds).
   - **Fluid Solver Finding**: `p9` (the 2D Navier-Stokes fluid solver in `/tmp/lando.js`) drives the **Hero portrait/helmet transition**, NOT the background contour field (`f9` uses eased pointer proximity + smooth `snoise`). Therefore, omitting a heavy multi-pass Navier-Stokes fluid solver for the background avoids wasted GPU memory/cycles while remaining mathematically faithful to the reference's actual `f9`/`w9` background pipeline.

---

## Section D — Reconstruction Specification (Portfolio-Adapted)

- **Visual Appearance**: Sparse, smooth, undulating 1px contour boundaries matching `overview_005.jpg`..`overview_072.jpg`.
- **Quantised Bands**: `SCALE = 1.0`, `DISTORT_SCALE = 1.0`, `DISTORT_INTENSITY = 0.5`, `NOISE_DETAIL = 3.0`, `SPEED = 0.1`.
- **Line Thickness**: Crisp `1.0px–1.15px` neighbor texel step in screen space (evaluated directly in a two-pass FBO or analytical neighbor check at clamped resolution).
- **Palette Adaptation (No Neon Green)**:
  - Drawn via a transparent WebGL2 canvas (`alpha: true`) using subtle Warm Stone contour color (`#aaa497` / `rgb(170, 164, 151)`) at restrained opacity (`~0.16–0.22`) so lines blend delicately over dark charcoal-olive (`#1d1e19`), deep obsidian (`#111112`), and Warm Ivory (`#f4efdf`) surfaces without competing with typography, portraits, or photography.
- **Section Coverage**:
  - Active starting from `#about` (`editorial-climax-section`), continuing through `#collage` (`EditorialCollage`), `#perspectives` (`DualProfileSection` + `ProjectsBannerScene`), `#projects` (`ProjectsSection`), and `#featured` (`EditorialFeatureSection` — our counterpart to `WORLD DRIVERS' CHAMPION`), fading out cleanly right after `#featured` ends (excluded from Hero above and excluded from `#domains`, `#socials`, and footer below).

---

## Section E — Implementation Plan

- **Architecture**: Single persistent `<ProceduralTopographyCanvas />` component (`position: fixed; inset: 0; pointer-events: none`) rendered inside `PlaceholderSections.tsx` using **native WebGL2** (zero new dependencies).
- **GPU Two-Pass Pipeline (Faithful to `f9` + `w9`)**:
  1. **Pass 1 (`quantizeProg` -> offscreen FBO texture `tNoise`, `NEAREST` filtering)**: Evaluates `noiseDistort` + `snoise` with `SCALE=1.0`, `DISTORT_SCALE=1.0`, `DISTORT_INTENSITY=0.5`, `NOISE_DETAIL=3.0`, `SPEED=0.1` + gentle eased pointer nudge (`CURSOR_INTENSITY=0.06` subtle), outputting `step(0.5, fract(noiseFinal))` into `R8`/`RGBA8` with `gl.NEAREST` so texel boundaries are razor-sharp and free of bilinear blur!
  2. **Pass 2 (`edgeProg` -> canvas screen)**: Samples `tNoise` at `vUv` and `±(1.0 / resolution)` in X and Y; outputs `uLineColor` with alpha `uOpacity` wherever any neighbor differs from center!
- **Performance & Safety**:
  - DPR capped `<= 1.25`; render target matches canvas resolution; renders at ~30–60fps only while `#about..#featured` intersects viewport (`isVisibleInRange`) and `!document.hidden`.
  - Handles `webglcontextlost`/`webglcontextrestored`, respects `prefers-reduced-motion` (renders a single static initial frame), zero React state updates per frame, and disposes FBOs/textures/programs/listeners on unmount.

---

## Section F — Uncertainties & Approximations

1. **Exact `THICKNESS` Behavior in WebGL1/Three.js**: In `/tmp/lando.js`, `backgroundScene.THICKNESS` defaults to `0.000005`, which on a bilinear-filtered `WebGLRenderTarget` behaves sub-texel; using `1.0 / resolution` on a `gl.NEAREST`-filtered `tNoise` FBO guarantees consistent 1px–1.25px crisp contour lines across every viewport DPI without gaps or dropouts.
2. **Dark/Light Color Interpolation**: `landonorris.com` swaps `COLOR_BACKGROUND` / `COLOR_FOREGROUND` uniforms across Webflow sections on scroll; because our portfolio's sections already own their `#1d1e19`, `#f4efdf`, and `#111112` backgrounds (and static contour SVGs inside sections), rendering our contour canvas as a subtle transparent `Warm Stone` overlay (or positioning above section background fills and beneath typography/images) avoids altering any section background CSS.
