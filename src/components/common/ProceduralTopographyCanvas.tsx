import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

// Lightweight 2D fluid velocity advection + ambient swirl + pointer impulse + decay
const FLUID_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uVel;
uniform vec2 uTexel;
uniform float uTime;
uniform float uDt;
uniform vec2 uPointer;
uniform vec2 uPointerDelta;

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
        dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
        dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  vec2 vel = texture(uVel, vUv).xy;

  // Semi-Lagrangian backtrace advection
  vec2 backUv = clamp(vUv - vel * uDt * 0.35, vec2(0.002), vec2(0.998));
  vec2 advected = texture(uVel, backUv).xy;

  // Gentle divergence-free-like ambient curl force so field evolves organically
  float n1 = vnoise(vUv * 3.2 + vec2(uTime * 0.07, -uTime * 0.05));
  float n2 = vnoise(vUv * 3.2 + vec2(-uTime * 0.06, uTime * 0.08) + 11.7);
  vec2 ambient = vec2(n1, n2) * 0.14;

  // Subtle pointer force
  vec2 diff = vUv - uPointer;
  float dist2 = dot(diff, diff);
  float influence = exp(-dist2 * 42.0);
  vec2 pointerForce = uPointerDelta * influence * 2.2;

  // Gradual velocity decay
  vec2 nextVel = (advected + ambient * uDt + pointerForce) * 0.965;
  nextVel = clamp(nextVel, vec2(-1.2), vec2(1.2));

  fragColor = vec4(nextVel, 0.0, 1.0);
}`;

// Stepped-noise contour extraction with neighboring-pixel level comparison
const CONTOUR_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uVel;
uniform vec2 uResolution;
uniform float uTime;
uniform float uOpacity;
uniform vec3 uLineColor;

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
        dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
        dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.55;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * gnoise(p);
    p = rot * p * 1.92 + vec2(3.1, 1.7);
    a *= 0.48;
  }
  return v;
}

float evalField(vec2 uv, vec2 aspect) {
  vec2 vel = texture(uVel, uv).xy;
  vec2 p = (uv - 0.5) * aspect * 2.15;
  p += vel * 0.28;

  // Domain-warped multi-scale organic curvature for merging & splitting formations
  vec2 warp = vec2(
    fbm(p * 0.75 + vec2(uTime * 0.045, -uTime * 0.032)),
    fbm(p * 0.75 + vec2(-uTime * 0.038, uTime * 0.041) + vec2(5.2, 1.3))
  );
  float field = fbm(p + warp * 0.72 + vec2(uTime * 0.025, uTime * 0.018));
  return field * 0.5 + 0.5;
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 px = 1.15 / max(uResolution, vec2(1.0));

  float levels = 9.0;
  float c  = floor(evalField(vUv, aspect) * levels);
  float cx = floor(evalField(vUv + vec2(px.x, 0.0), aspect) * levels);
  float cy = floor(evalField(vUv + vec2(0.0, px.y), aspect) * levels);

  // Draw contour wherever neighboring pixels belong to different quantised levels
  float edge = max(abs(c - cx), abs(c - cy));
  float line = clamp(edge, 0.0, 1.0);

  fragColor = vec4(uLineColor, line * uOpacity);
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

/**
 * Persistent full-screen WebGL2 procedural topographic contour background.
 * Combines a low-resolution 2D fluid velocity simulation with stepped-noise
 * contour extraction, pausing automatically when off-screen or tab-hidden.
 */
export function ProceduralTopographyCanvas() {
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

    let disposed = false;
    let rafId = 0;
    let isVisibleInRange = true;
    let isTabHidden = typeof document !== 'undefined' ? document.hidden : false;

    const pointer = { x: 0.5, y: 0.5, dx: 0, dy: 0 };

    const fluidProg = createProgram(gl, VERT_SRC, FLUID_FRAG_SRC);
    const contourProg = createProgram(gl, VERT_SRC, CONTOUR_FRAG_SRC);
    if (!fluidProg || !contourProg) return;

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const SIM_SIZE = 96;
    const makeTarget = () => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, SIM_SIZE, SIM_SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fbo };
    };

    let ping = makeTarget();
    let pong = makeTarget();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      const w = Math.max(1, Math.floor(window.innerWidth * dpr));
      const h = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    resize();

    const updateActiveRange = () => {
      const aboutEl = document.getElementById('about');
      const domainsEl = document.getElementById('domains');
      if (!aboutEl || !domainsEl) {
        isVisibleInRange = false;
        canvas.style.opacity = '0';
        return;
      }
      const vh = window.innerHeight || 800;
      const startTop = aboutEl.getBoundingClientRect().top;
      const endBottom = domainsEl.getBoundingClientRect().bottom;
      const active = startTop < vh * 1.05 && endBottom > -vh * 0.1;
      isVisibleInRange = active;
      canvas.style.opacity = active ? '1' : '0';
    };
    updateActiveRange();

    const onPointerMove = (e: PointerEvent) => {
      const nx = e.clientX / Math.max(window.innerWidth, 1);
      const ny = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
      pointer.dx = (nx - pointer.x) * 0.85;
      pointer.dy = (ny - pointer.y) * 0.85;
      pointer.x = nx;
      pointer.y = ny;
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
    let elapsed = 0;

    const renderFrame = (now: number) => {
      if (disposed) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (isVisibleInRange && !isTabHidden) {
        if (!reducedMotion) {
          elapsed += dt;

          // 1. Update low-res fluid velocity field
          gl.bindFramebuffer(gl.FRAMEBUFFER, pong.fbo);
          gl.viewport(0, 0, SIM_SIZE, SIM_SIZE);
          gl.useProgram(fluidProg);

          const fPos = gl.getAttribLocation(fluidProg, 'aPos');
          gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
          gl.enableVertexAttribArray(fPos);
          gl.vertexAttribPointer(fPos, 2, gl.FLOAT, false, 0, 0);

          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, ping.tex);
          gl.uniform1i(gl.getUniformLocation(fluidProg, 'uVel'), 0);
          gl.uniform2f(gl.getUniformLocation(fluidProg, 'uTexel'), 1 / SIM_SIZE, 1 / SIM_SIZE);
          gl.uniform1f(gl.getUniformLocation(fluidProg, 'uTime'), elapsed);
          gl.uniform1f(gl.getUniformLocation(fluidProg, 'uDt'), dt);
          gl.uniform2f(gl.getUniformLocation(fluidProg, 'uPointer'), pointer.x, pointer.y);
          gl.uniform2f(gl.getUniformLocation(fluidProg, 'uPointerDelta'), pointer.dx, pointer.dy);
          gl.drawArrays(gl.TRIANGLES, 0, 6);

          pointer.dx *= 0.8;
          pointer.dy *= 0.8;

          const tmp = ping;
          ping = pong;
          pong = tmp;
        }

        // 2. Render stepped-noise contours to screen
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        gl.useProgram(contourProg);
        const cPos = gl.getAttribLocation(contourProg, 'aPos');
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
        gl.enableVertexAttribArray(cPos);
        gl.vertexAttribPointer(cPos, 2, gl.FLOAT, false, 0, 0);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, ping.tex);
        gl.uniform1i(gl.getUniformLocation(contourProg, 'uVel'), 0);
        gl.uniform2f(gl.getUniformLocation(contourProg, 'uResolution'), canvas.width, canvas.height);
        gl.uniform1f(gl.getUniformLocation(contourProg, 'uTime'), elapsed);
        gl.uniform1f(gl.getUniformLocation(contourProg, 'uOpacity'), 0.22);
        gl.uniform3f(gl.getUniformLocation(contourProg, 'uLineColor'), 0.667, 0.643, 0.592);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', updateActiveRange);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      gl.deleteTexture(ping.tex);
      gl.deleteFramebuffer(ping.fbo);
      gl.deleteTexture(pong.tex);
      gl.deleteFramebuffer(pong.fbo);
      gl.deleteBuffer(quadBuf);
      gl.deleteProgram(fluidProg);
      gl.deleteProgram(contourProg);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 1,
        opacity: 0,
        transition: 'opacity 0.35s ease',
      }}
    />
  );
}
