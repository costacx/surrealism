// stage.js: puts the dream on the canvas. Clock, camera, light, words, and the capture hook.
import { HEAD, SHAPES, LIGHT, OIL, field } from './dream.js';
export const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export const ramp = (t, start, dur) => Math.min(1, Math.max(0, (t - start) / dur));
/** 0 -> 1 with a small overshoot */
export const pop = (t, start, dur = 0.45) => { const k = ramp(t, start, dur), u = k - 1; return k <= 0 ? 0 : 1 + 2.4 * u * u * u + 1.4 * u * u; };
export const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k;
const rgb = (c) => [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255) ** 1.7);
export const DAY = { sun: [-0.62, 0.46, 0.55], light: [1.95, 1.52, 1], ambient: [0.2, 0.34, 0.44] }, EVENING = { sun: [-0.5, 0.6, 0.62], light: [0.95, 0.92, 1.05], ambient: [0.2, 0.2, 0.42] };

/** shapes: GLSL with vec2 map(vec3 p), which returns (distance, material). knobs(t): numbers and [x, y, z] that the GLSL can use by name.
    words: list of texts for word(). colors: { NAME: '#hex' }, more materials. look(t): { eye, aim, lens, dusk, moon, sun, light, ambient }
    poses: pictures per second. oil: size of the strokes, cracks, varnish. detail: size of the hidden picture, 0.4 for quick tests */
export async function run({ shapes, knobs = () => ({}), words = [], font = "'Abril Fatface'", colors = {}, look = () => ({}), dur = 8, poses = 12, sounds = [], oil = [1, 1, 1], detail = 0.8 }) {
  const Q = new URLSearchParams(location.search), [W, H] = (Q.get('size') || '1080x1920').split('x').map(Number), w = Math.round(W * detail), h = Math.round(H * detail); await document.fonts.load(`40px ${font}`);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.appendChild(cv); const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true });
  const texture = (W, H, data, a, b) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, a, W, H, 0, b, gl.UNSIGNED_BYTE, data); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const rows = Math.max(1, words.length), F = words.map((s) => field(s, 2048, 256, 150, font)), all = new Uint8Array(2048 * 256 * rows).fill(255); F.forEach((f, i) => all.set(f.data, i * 2048 * 256)); const WW = new Float32Array(8); F.forEach((f, i) => { WW[i] = f.width; });
  const K = knobs(0), names = Object.keys(K), C = Object.entries(colors), type = (v) => Array.isArray(v) ? `vec${v.length}` : 'float';
  const code = HEAD + SHAPES + 'uniform vec3 MOON;\n' + names.map((n) => `uniform ${type(K[n])} ${n};`).join('\n') + '\n' + C.map(([n], i) => `#define ${n} ${20 + i}.`).join('\n') + '\n' + shapes + `\nvoid tint(float m, inout vec3 a, inout float gloss){ gloss = .4; ${C.map(([, c], i) => `if (m == ${20 + i}.) a = vec3(${rgb(c).map((v) => v.toFixed(4)).join(',')});`).join(' ')} }\n` + LIGHT;
  const program = (fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }'], [gl.FRAGMENT_SHADER, fs]]) { const k = gl.createShader(t); gl.shaderSource(k, s); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) { const e = gl.getShaderInfoLog(k), n = Number((/0:(\d+)/.exec(e) || [])[1]); throw new Error(e + '\n' + (s.split('\n')[n - 1] || '').slice(0, 300)); } gl.attachShader(p, k); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return p; };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const A = program(code), B = program(OIL), title = texture(2048, 256 * rows, all, gl.R8, gl.RED), hidden = texture(w, h, null, gl.RGBA8, gl.RGBA), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, hidden, 0);
  const send = (p, n, v) => { const l = gl.getUniformLocation(p, n); if (l) Array.isArray(v) ? gl[`uniform${v.length}f`](l, ...v) : gl.uniform1f(l, v); };
  const picture = (t) => {
    const k = { eye: [0, 1.9, 12.2], aim: [0, 4, 0], lens: 2.36, dusk: 0, moon: [0.2, 0.42, 0.05], ...look(t) }, m = (n) => k[n] || mix(DAY[n], EVENING[n], k.dusk), L = m('sun'), len = Math.hypot(...L);
    const U = { EYE: k.eye, AIM: k.aim, LENS: k.lens, DUSK: k.dusk, MOON: k.moon, SUN: L.map((v) => v / len), SUNC: m('light'), AMB: m('ambient'), ROWS: rows, ...knobs(t) };
    for (const [p, f, x, y, tex] of [[A, fb, w, h, title], [B, null, W, H, hidden]]) { gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, x, y); send(p, 'R', [x, y]); send(p, 'T', t); if (p === A) { for (const n in U) send(p, n, U[n]); gl.uniform1fv(gl.getUniformLocation(p, 'WW'), WW); } else send(p, 'OILV', oil); gl.bindTexture(gl.TEXTURE_2D, tex); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  };
  let t = 0, pose = -1, drawn = -2; const step = () => { const n = Math.floor(t * poses + 1e-4); if (n === pose) return 0; pose = n; return 1; }, draw = () => { if (drawn === pose) return; drawn = pose; picture(pose / poses); };
  const restart = () => { t = 0; pose = -1; drawn = -2; step(); }; restart(); draw(); window.__stage = { dur, poses, sounds, restart, advance: (x) => { t += x; return step(); }, paint: draw }; window.__ready = 1;
  if (!Q.has('capture')) { let p = 0; const loop = (now) => { t += Math.min(0.1, (now - (p || now)) / 1000); p = now; if (t > dur) restart(); step(); draw(); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
}
