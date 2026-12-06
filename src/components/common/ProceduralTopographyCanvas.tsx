import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

/**
 * Pass 1: Reproduces landonorris.com `backgroundNoise` (class `f9`):
 * Evaluates 3D Simplex noise warped by slow-evolving large-scale distortion + subtle
 * eased pointer proximity, repeats across NOISE_DETAIL=3.0 bands (`fract`), and thresholds
 * at 0.5 (`step`) into discrete alternating 0/1 contour regions.
 */
const FIELD_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform float uAspect;
uniform float uTime;
uniform vec2 uMouseCoords;
uniform float uMousePace;

vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + 1.0 * C.xxx;
  vec3 x2 = x0 - i2 + 2.0 * C.xxx;
  vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;

  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

void main() {
  const float SCALE = 1.0;
  const float SPEED = 0.1;
  const float DISTORT_SCALE = 1.0;
  const float DISTORT_INTENSITY = 0.5;
  const float NOISE_DETAIL = 3.0;
  const float CURSOR_INTENSITY = 0.08;
  const float CURSOR_SCALE = 3.0;
  const float CURSOR_BOUNCE = -0.75;

  vec2 uv = vUv;
  uv.x *= uAspect;

  vec2 mouse = uMouseCoords * 0.5 + 0.5;
  mouse.x *= uAspect;
  float cursor = 1.0 - distance(mouse, uv) * CURSOR_SCALE;
  cursor *= uMousePace;
  cursor = clamp(cursor, CURSOR_BOUNCE, 1.0);

  float noiseDistort = 0.5 + snoise(vec3(
    uv.x * DISTORT_SCALE,
    uv.y * DISTORT_SCALE,
    uTime * SPEED * 0.1
  )) * 0.5;

  float noiseFinal = 0.5 + snoise(vec3(
    (uv.x + (cursor * CURSOR_INTENSITY) + (noiseDistort * DISTORT_INTENSITY)) * SCALE,
    (uv.y + (cursor * CURSOR_INTENSITY) + (noiseDistort * DISTORT_INTENSITY)) * SCALE,
    uTime * SPEED
  )) * 0.5;

  noiseFinal *= NOISE_DETAIL;
  noiseFinal = fract(noiseFinal);
  float noiseBase = step(0.5, noiseFinal);

  fragColor = vec4(noiseBase, noiseFinal, 0.0, 1.0);
}`;

/**
 * Pass 2: Reproduces landonorris.com `backgroundScene` (class `w9`):
 * Samples `tBackgroundNoise` and compares 4 cardinal neighboring pixels;
 * draws crisp contour lines wherever adjacent pixels fall into different quantised regions.
 */
const OUTLINE_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D tBackgroundNoise;
uniform vec2 uTexel;
uniform vec3 uLineColor;
uniform float uOpacity;

void main() {
  float center = texture(tBackgroundNoise, vUv).r;
  float right  = texture(tBackgroundNoise, vUv + vec2(uTexel.x, 0.0)).r;
  float left   = texture(tBackgroundNoise, vUv - vec2(uTexel.x, 0.0)).r;
  float up     = texture(tBackgroundNoise, vUv + vec2(0.0, uTexel.y)).r;
  float down   = texture(tBackgroundNoise, vUv - vec2(0.0, uTexel.y)).r;

  float edge = 0.0;
  if (right != center || left != center || up != center || down != center) {
    edge = 1.0;
  }

  float alpha = edge * uOpacity;
  // Output premultiplied RGBA so WebGL2 default compositor never brightens lines to white
  fragColor = vec4(uLineColor * alpha, alpha);
}`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function createProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

export interface ProceduralTopographyCanvasProps {
  /** 'global' = fixed background Hero..#featured; 'card' = local contour layer inside dark card */
  variant?: 'global' | 'card';
  className?: string;
}

/**
 * WebGL2 procedural contour background faithfully adapted from landonorris.com's
 * two-pass Simplex stepped-noise (`f9`) & cardinal neighbor outline (`w9`) pipeline.
 */
export function ProceduralTopographyCanvas({
  variant = 'global',
  className,
}: ProceduralTopographyCanvasProps = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const fieldProg = createProgram(gl, VERT_SRC, FIELD_FRAG_SRC);
    const outlineProg = createProgram(gl, VERT_SRC, OUTLINE_FRAG_SRC);
    if (!fieldProg || !outlineProg) return;

    let disposed = false;
    let rafId = 0;
    let isActiveRange = variant === 'global';
    let isTabHidden = typeof document !== 'undefined' ? document.hidden : false;

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const noiseTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, noiseTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const noiseFbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, noiseFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, noiseTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    let rtW = 1;
    let rtH = 1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      const baseW = variant === 'card' ? canvas.clientWidth || window.innerWidth : window.innerWidth;
      const baseH = variant === 'card' ? canvas.clientHeight || window.innerHeight : window.innerHeight;
      const w = Math.max(1, Math.floor(baseW * dpr));
      const h = Math.max(1, Math.floor(baseH * dpr));
      const nextRtW = Math.max(1, Math.floor(w * 0.55));
      const nextRtH = Math.max(1, Math.floor(h * 0.55));
      if (canvas.width !== w || canvas.height !== h || rtW !== nextRtW || rtH !== nextRtH) {
        canvas.width = w;
        canvas.height = h;
        rtW = nextRtW;
        rtH = nextRtH;
        gl.bindTexture(gl.TEXTURE_2D, noiseTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, rtW, rtH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      }
    };
    resize();

    const updateActiveRange = () => {
      if (variant === 'card') {
        const rect = canvas.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        isActiveRange = rect.top < vh && rect.bottom > 0;
        return;
      }
      const featuredEl = document.getElementById('featured');
      const projectsEl = document.getElementById('projects');
      const vh = window.innerHeight || 800;
      const inRange = !featuredEl || featuredEl.getBoundingClientRect().bottom > 0;
      const coveredByProjects = Boolean(
        projectsEl &&
          projectsEl.getBoundingClientRect().top <= 0 &&
          projectsEl.getBoundingClientRect().bottom >= vh,
      );
      isActiveRange = inRange && !coveredByProjects;
      canvas.style.opacity = inRange ? '1' : '0';
    };
    updateActiveRange();

    const parseRgbLuminance = (colorStr: string): number | null => {
      const m = colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!m) return null;
      const a = m[4] !== undefined ? parseFloat(m[4]) : 1;
      if (a <= 0.02) return null;
      const lum = (0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3]) / 255;
      // Map [0.11 (#1d1e19) .. 0.94 (#f4efdf)] -> [0 .. 1]
      return Math.min(1, Math.max(0, (lum - 0.14) / 0.76));
    };

    const sampleBackgroundLightness = (): number => {
      if (variant === 'card') return 0; // Dark contact card (#131418) -> light Warm Stone contours
      const vh = window.innerHeight || 800;
      const midY = vh * 0.5;
      const runway = document.querySelector<HTMLElement>('.hero-runway');
      const heroBg = document.querySelector<HTMLElement>('.hero-editorial-bg');
      if (runway && heroBg) {
        const rRect = runway.getBoundingClientRect();
        if (rRect.top <= midY && rRect.bottom >= midY) {
          const darkMix = Math.min(1, Math.max(0, parseFloat(getComputedStyle(heroBg).opacity) || 0));
          return 1 - darkMix;
        }
      }

      const ids = ['about', 'collage', 'perspectives', 'projects', 'featured'];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= midY && rect.bottom >= midY) {
          if (id === 'perspectives') return 1; // Always Warm Ivory #f4efdf
          const lum = parseRgbLuminance(getComputedStyle(el).backgroundColor);
          if (lum !== null) return lum;
        }
      }
      return 1;
    };

    let currentLightness = sampleBackgroundLightness();

    const mouseTarget = { x: 0, y: 0 };
    const mouseEased = { x: 0, y: 0 };
    let mousePace = 0;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
      const dx = nx - mouseTarget.x;
      const dy = ny - mouseTarget.y;
      mousePace = Math.min(1.0, mousePace + Math.hypot(dx, dy) * 1.2);
      mouseTarget.x = nx;
      mouseTarget.y = ny;
    };

    const onVisibility = () => {
      isTabHidden = document.hidden;
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(rafId);
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', updateActiveRange, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    canvas.addEventListener('webglcontextlost', onContextLost);

    let lastTime = performance.now();
    let elapsed = 4.2;

    const drawPass = () => {
      // Pass 1: Quantised Simplex noise into offscreen NEAREST-filtered FBO
      gl.bindFramebuffer(gl.FRAMEBUFFER, noiseFbo);
      gl.viewport(0, 0, rtW, rtH);
      gl.useProgram(fieldProg);

      const fPos = gl.getAttribLocation(fieldProg, 'aPos');
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(fPos);
      gl.vertexAttribPointer(fPos, 2, gl.FLOAT, false, 0, 0);

      gl.uniform1f(gl.getUniformLocation(fieldProg, 'uAspect'), rtW / Math.max(rtH, 1));
      gl.uniform1f(gl.getUniformLocation(fieldProg, 'uTime'), elapsed);
      gl.uniform2f(gl.getUniformLocation(fieldProg, 'uMouseCoords'), mouseEased.x, mouseEased.y);
      gl.uniform1f(gl.getUniformLocation(fieldProg, 'uMousePace'), mousePace);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // Pass 2: Neighbor pixel edge detection onto transparent fixed screen canvas
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      gl.useProgram(outlineProg);
      const oPos = gl.getAttribLocation(outlineProg, 'aPos');
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(oPos);
      gl.vertexAttribPointer(oPos, 2, gl.FLOAT, false, 0, 0);

      const targetLightness = sampleBackgroundLightness();
      currentLightness += (targetLightness - currentLightness) * 0.22;

      // Adapt smoothly: dark Warm Charcoal on ivory backgrounds, light Warm Stone on dark backgrounds
      const r = 0.686 + (0.22 - 0.686) * currentLightness;
      const g = 0.663 + (0.215 - 0.663) * currentLightness;
      const b = 0.612 + (0.205 - 0.612) * currentLightness;

      const alpha = 0.22 + 0.03 * currentLightness;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, noiseTex);
      gl.uniform1i(gl.getUniformLocation(outlineProg, 'tBackgroundNoise'), 0);
      gl.uniform2f(gl.getUniformLocation(outlineProg, 'uTexel'), 1 / rtW, 1 / rtH);
      gl.uniform3f(gl.getUniformLocation(outlineProg, 'uLineColor'), r, g, b);
      gl.uniform1f(gl.getUniformLocation(outlineProg, 'uOpacity'), alpha);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const tick = (now: number) => {
      if (disposed) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (isActiveRange && !isTabHidden) {
        if (!reducedMotion) {
          elapsed += dt;
          mouseEased.x += (mouseTarget.x - mouseEased.x) * 0.04;
          mouseEased.y += (mouseTarget.y - mouseEased.y) * 0.04;
          mousePace *= 0.94;
        }
        drawPass();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };

    drawPass();
    if (!reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', updateActiveRange);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      gl.deleteTexture(noiseTex);
      gl.deleteFramebuffer(noiseFbo);
      gl.deleteBuffer(quadBuf);
      gl.deleteProgram(fieldProg);
      gl.deleteProgram(outlineProg);
    };
  }, [reducedMotion]);

  if (variant === 'card') {
    return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
  }

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 1,
        opacity: 1,
        transition: 'opacity 0.35s ease',
      }}
    />
  );
}
