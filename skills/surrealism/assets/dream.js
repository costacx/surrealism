// dream.js: the paint box. GLSL to build soft, impossible shapes, light them like a desert at five in the afternoon, and paint them in oil.
export const HEAD = `#version 300 es
precision highp float; out vec4 o; uniform vec2 R; uniform float T; uniform sampler2D A;
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float no(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 6; i++) { s += a * no(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
`;
// ---- shapes: each one answers how far the point p is from it. Lengths in units, the ground is y = 0 ----
export const SHAPES = `
#define PI 3.14159265
#define SAND 1.
#define CREAM 2.
#define GLASS 3.
#define ORANGE 4.
#define GLOW 5.
#define CLOUD 6.
#define WOOD 7.
#define NIGHT 8.
#define GOLD 9.
#define SCALES 11.
#define WATER 12.
#define STONE 13.
#define PINK 14.
uniform vec3 SUN, SUNC, AMB, EYE, AIM; uniform float LENS, DUSK, WW[8], ROWS;
vec3 nightAt = vec3(0.), scaleAt = vec3(0.);
// joins two shapes like wax; k: how far the joint reaches. smax cuts with a soft edge
float smin(float a, float b, float k){ float x = max(k - abs(a - b), 0.) / max(k, 1e-4); return min(a, b) - x * x * k * .25; }
float smax(float a, float b, float k){ return -smin(-a, -b, k); }
float ball(vec3 p, float r){ return length(p) - r; }
float box(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float ell(vec3 p, vec3 r){ float a = length(p / r), b = length(p / (r * r)); return a * (a - 1.) / max(b, 1e-4); }
float limb(vec3 p, vec3 a, vec3 b, float r, float s){ vec3 q = p - a, d = b - a; float k = clamp(dot(q, d) / dot(d, d), 0., 1.); return length(q - d * k) - mix(r, s, k); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec2 U(vec2 a, vec2 b){ return a.x < b.x ? a : b; }
// an arch to cut windows with: w half width, h height of the straight part, standing on y = 0
float arch(vec2 p, float w, float h){ return p.y > h ? length(p - vec2(0., h)) - w : max(abs(p.x) - w, -p.y); }
// smoke or cloud coming out of p = 0. k: 0 to 1, how much has come out
float plume(vec3 p, float k){ if (k < .02) return 1e3; p /= k; float far = length(p - vec3(-.3, 1.3, 0.)); if (far > 3.2) return (far - 2.2) * k; p.x += .17 * p.y * p.y; float d = ell(p, vec3(.72, .22, .5)); d = smin(d, ball(p - vec3(-.1, .45, 0.), .42), .3); d = smin(d, ball(p - vec3(.35, .85, -.1), .46), .3); d = smin(d, ball(p - vec3(-.35, 1.1, 0.), .5), .3); d = smin(d, ball(p - vec3(.15, 1.5, 0.), .52), .25); d = smin(d, ball(p - vec3(.7, 1.3, -.1), .36), .25); d = smin(d, ball(p - vec3(-.8, 1.35, 0.), .32), .25); d = smin(d, ball(p - vec3(.75, 1.85, 0.), .3), .3); d = min(d, ell(p - vec3(.55 + .06 * sin(T), 2.38, 0.), vec3(.3, .17, .2))); d = min(d, ell(p - vec3(1.1, 2.62 + .05 * sin(T * 1.3), 0.), vec3(.19, .1, .13))); if (d > .4) return (d - .12) * k; float n = fbm(p.xy * 2.6 + p.z * 1.7 + 4. - vec2(0., T * .5)) + fbm(p.zy * 2.6 + p.x * 1.3 + vec2(9., -T * .5)) - 1.; return (d - .2 * n) * k * .7; }
// word i of the list, letters standing at p = 0. size: height of the type. drip: 0 to 1, how much it melts
float word(int i, vec3 p, float size, float drip){ p /= size; float W = WW[i] * .5 + .12, b = box(p, vec3(W, .95, .3), 0.); if (b > .35) return b * size; float dr = 0.; for (int j = 0; j < 7; j++) { float f = float(j), x = -W + W * 2. * (f + .5 + .3 * sin(f * 7. + float(i) * 3.)) / 7.; dr = max(dr, exp(-pow(abs(p.x - x) / .10, 3.)) * (.25 + .4 * fract(f * .37 + .2))); } vec2 q = p.xy; q.y += dr * drip * smoothstep(.2, -.5, p.y); vec2 u = vec2(q.x * 150. / 2048. + .5, (float(i) + clamp(.5 - q.y * 150. / 256., .01, .99)) / ROWS); float s = (textureLod(A, u, 0.).r * 255. - 128.) / 3. / 150.; s = max(s, b - .3); vec2 e = vec2(s + .05, abs(p.z) - .13); return (length(max(e, 0.)) + min(max(e.x, e.y), 0.) - .05) * size * .55; }
`;
// ---- sky, light and materials ----
export const LIGHT = `
vec3 stars(vec2 p, float n){ vec2 g = p * n, i = floor(g); float r = h1(i); vec2 q = fract(g) - .5 - .3 * vec2(h1(i + 3.) - .5, h1(i + 7.) - .5); return (r > .72 ? 1. : 0.) * vec3(1., .92, .7) * smoothstep(.13, .0, length(q)) * (.7 + .6 * sin(T * 4. + r * 90.)); }
float crescent(vec2 p, float r){ return smoothstep(r, r * .94, length(p)) * smoothstep(r * .82, r * .9, length(p - vec2(r * .46, r * .25))); }
vec3 day(vec3 d){ float y = d.y; vec3 c = mix(vec3(.98, .78, .42), vec3(.62, .72, .55), smoothstep(.0, .16, y)); c = mix(c, vec3(.05, .30, .40), smoothstep(.1, .30, y)); return mix(c, vec3(.01, .05, .14), smoothstep(.26, .62, y)); }
vec3 evening(vec3 d){ float y = d.y; vec3 c = mix(vec3(.62, .30, .30), vec3(.13, .13, .36), smoothstep(.0, .2, y)); c = mix(c, vec3(.015, .025, .11), smoothstep(.15, .6, y)); c += stars(d.xy * 4., 9.) * smoothstep(.04, .2, y); vec2 m = d.xy - vec2(MOON.x, MOON.y); c = mix(c, vec3(1., .87, .52), crescent(m, MOON.z)); return c + vec3(.32, .26, .16) * exp(-length(m) / MOON.z * 1.1); }
vec3 sky(vec3 d){ vec3 c = mix(day(d), evening(d), DUSK); float y = d.y; vec2 u = vec2(d.x, 1.) / (abs(y) + .22) * vec2(1.4, 1.9) + vec2(T * .05, 0.); float n = fbm(u + vec2(3., 2.)), m = fbm(u + vec2(2.86, 2.12)), k = smoothstep(.47, .62, n) * smoothstep(.0, .08, y); vec3 l = mix(vec3(.30, .22, .24), vec3(1., .86, .58), clamp(.45 + (n - m) * 8., 0., 1.)); return mix(c, mix(l, l * vec3(.26, .26, .52), DUSK), k * mix(.9, .55, DUSK)); }
vec3 horizon(vec3 d){ vec3 c = sky(d); float x = d.x * 9., h = .012 + .15 * max(0., fbm(vec2(x * 1.3 + 9., 3.)) - .42) * smoothstep(-.2, .5, abs(x - .4)); vec3 dim = mix(vec3(1.), vec3(.30, .28, .50), DUSK); if (d.y < h && d.y > -.004) c = mix(mix(vec3(.35, .30, .36), vec3(.86, .60, .38), fbm(vec2(x * 6., d.y * 90.))), vec3(.9, .75, .5), .25) * dim; if (d.y <= .006 && d.y > -.03) c = mix(vec3(.08, .36, .40), vec3(.7, .8, .6), .4 * fbm(vec2(x * 3., d.y * 400.))) * dim; return c; }
// another place, seen through a door or a window: night over the sea
vec3 elsewhere(vec2 p){ vec3 c = mix(vec3(.10, .12, .38), vec3(.01, .02, .10), smoothstep(-1.2, 1.4, p.y)) + stars(p, 9.); vec2 m = p - vec2(.12, .75); c = mix(c, vec3(1., .87, .5), crescent(m, .33)) + vec3(.3, .25, .15) * exp(-length(m) * 3.); if (p.y < -.55) c = mix(vec3(.02, .10, .28), vec3(.75, .7, .5), smoothstep(.5, 1., sin(p.y * 40. + 3. * sin(p.x * 6. + T * 3.))) * smoothstep(.45, .0, abs(p.x - .1))); return c; }
vec3 N(vec3 p){ vec2 e = vec2(.002, -.002); return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x); }
vec2 march(vec3 o, vec3 d, int n, float far){ float t = .02, m = 0.; for (int i = 0; i < n; i++) { vec2 r = map(o + d * t); if (r.x < .0012 * (1. + t * .3)) { m = r.y; break; } t += r.x * .9; if (t > far) break; } return vec2(t, m); }
float shade(vec3 p){ float t = .06, s = 1.; for (int i = 0; i < 34; i++) { float d = map(p + SUN * t).x; s = min(s, 9. * d / t); t += clamp(d, .05, .5); if (s < .01 || t > 12.) break; } return clamp(s, 0., 1.); }
vec3 paint(vec3 o, vec3 d, vec2 r){
  if (r.y < .5) return horizon(d); vec3 p = o + d * r.x, n = N(p), a = vec3(.5); float m = r.y, gloss = .15, amb = 1., br = fbm(p.xy * 5. + p.z * 4.); map(p); vec3 f = reflect(d, n);
  if (m == SAND) { a = mix(vec3(.80, .54, .25), vec3(.60, .34, .14), fbm(p.xz * vec2(.7, 2.2))) * (.8 + .4 * fbm(p.xz * vec2(3., 14.))); a = mix(a, vec3(.45, .42, .28), smoothstep(-6., -30., p.z)); }
  else if (m == CREAM) { a = mix(vec3(.93, .86, .70), vec3(.74, .62, .46), br); gloss = .5; } else if (m == GLASS) { a = vec3(.03, .05, .13); gloss = 1.4; } else if (m == ORANGE) { a = mix(vec3(.93, .42, .10), vec3(.70, .22, .05), br); gloss = .7; }
  else if (m == GLOW) return vec3(.50, 1., .88); else if (m == CLOUD) { a = vec3(1., .95, .86); amb = 1.5; gloss = 0.; } else if (m == WOOD) { a = mix(vec3(.50, .16, .10), vec3(.30, .08, .06), fbm(p.xy * vec2(12., 1.5))); gloss = .4; } else if (m == NIGHT) return elsewhere(nightAt.xy);
  else if (m == GOLD) { float k = f.y * .5 + .5 + .05 * f.x; vec3 z = mix(vec3(.10, .035, .01), vec3(.75, .36, .07), smoothstep(.2, .48, k)); z = mix(z, vec3(1., .80, .34), smoothstep(.5, .72, k)); return mix(z, vec3(.55, .32, .10), smoothstep(.8, 1., k)) + pow(max(dot(f, SUN), 0.), 40.) * 1.2; }
  else if (m == SCALES) { vec3 q = scaleAt; a = mix(vec3(.92, .30, .12), vec3(1., .72, .28), smoothstep(-.2, .6, sin(q.x * 26. + 3. * sin(q.y * 14.)) * sin(q.y * 24.) * .5 - q.y)); gloss = .8; } else if (m == STONE) a = mix(vec3(.70, .62, .50), vec3(.45, .38, .32), br); else if (m == PINK) a = vec3(.95, .50, .48);
  else tint(m, a, gloss);
  float di = max(dot(n, SUN), 0.), s = di > .0 ? shade(p + n * .01) : 0., ao = clamp(map(p + n * .25).x / .25, 0., 1.) * .6 + .4, rim = 1. - max(dot(n, -d), 0.); vec3 k = sky(vec3(f.x, abs(f.y), f.z)); a = pow(a, vec3(1.15));
  vec3 c = a * (SUNC * di * s + AMB * (.6 + .4 * n.y) * ao * amb + vec3(.42, .24, .10) * (1. - .6 * DUSK) * max(-n.y * .5 + .3, 0.) * ao); c += gloss * (pow(max(dot(f, SUN), 0.), 28.) * s * vec3(1., .9, .7) + .14 * k * rim * rim); if (m == GLASS) c += .22 * k * (.3 + rim * rim * rim);
  return mix(c, mix(vec3(.85, .68, .42), vec3(.30, .20, .32), DUSK), (1. - exp(-pow(r.x / 42., 2.))) * .9);
}
void main(){ vec2 u = (gl_FragCoord.xy * 2. - R) / R.y; vec3 f = normalize(AIM - EYE), x = normalize(cross(f, vec3(0, 1, 0))), y = cross(x, f), d = normalize(f * LENS + x * u.x + y * u.y), c; vec2 r = march(EYE, d, 130, 60.);
  if (r.y == WATER) { vec3 p = EYE + d * r.x, n = normalize(vec3(.02 * sin(p.x * 14. + T * 2.) + .01 * sin(p.z * 9. - T), 1., .02 * sin(p.z * 18. + T))), q = reflect(d, n); vec2 k = march(p + n * .03, q, 70, 30.); c = k.y == WATER ? sky(q) : paint(p + n * .03, q, k); c = mix(vec3(.02, .10, .14) * (1. - .6 * DUSK), c, .82); } else c = paint(EYE, d, r);
  o = vec4(pow(clamp(c, 0., 1.), vec3(.58)), 1.); }`;
// ---- oil: flat strokes that follow the shapes, then canvas, cracks and old varnish ----
export const OIL = HEAD + `uniform vec3 OILV; void main(){ vec2 px = 1. / R, uv = gl_FragCoord.xy * px; vec3 bm = vec3(0.); float bs = 1e9, rad = 3.96 * OILV.x * R.x / 1080.; for (int k = 0; k < 8; k++) { float a = float(k) * .7854; vec2 e = vec2(cos(a), sin(a)); vec3 m = vec3(0.), s = vec3(0.); for (int i = 0; i < 4; i++) for (int j = -1; j < 2; j++) { vec3 c = texture(A, uv + (e * float(i) + vec2(-e.y, e.x) * float(j) * float(i) * .4) * px * rad).rgb; m += c; s += c * c; } m /= 12.; s = abs(s / 12. - m * m); float v = s.r + s.g + s.b; if (v < bs) { bs = v; bm = m; } }
  vec3 c = bm; vec2 g = gl_FragCoord.xy * 1080. / R.x; float st = fbm(g * mat2(.10, .06, -.05, .13) + 3. * fbm(g * .006)); c *= .90 + .20 * st; c += sin(g.x * 1.9) * sin(g.y * 1.9) * .012; c *= 1. - .16 * OILV.y * smoothstep(.006, .0, abs(fbm(g * .018) - .5)) * smoothstep(.45, .6, no(g * .004)); float l = dot(c, vec3(.3, .6, .1)); c = (c - .5) * 1.12 + .5; c = mix(vec3(l), c, 1.16); c *= mix(vec3(1.), vec3(1.05, 1., .86), .8 * OILV.z); vec2 v = uv - .5; c *= 1. - 1.27 * pow(length(v * vec2(.95, .85)), 2.6); o = vec4(c, 1.); }`;
/** Distance field of a word, for soft 3D letters */
export function field(text, w, h, size, font) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.font = `${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2); const d = g.getImageData(0, 0, w, h).data, I = 1e9;
  const pass = (n, a, set) => { const v = new Int32Array(n), z = new Float32Array(n + 1); let k = 0; z[0] = -I; z[1] = I; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (a[q] + q * q - a[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = I; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; set(q, (q - v[k]) ** 2 + a[v[k]]); } };
  const run = (inside) => { const f = new Float32Array(w * h); for (let i = 0; i < w * h; i++) f[i] = (d[i * 4 + 3] > 127) === inside ? 0 : I; const a = new Float32Array(h), b = new Float32Array(w); for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) a[y] = f[x + y * w]; pass(h, a, (y, V) => { f[x + y * w] = V; }); } for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) b[x] = f[x + y * w]; pass(w, b, (x, V) => { f[x + y * w] = V; }); } return f; };
  const A = run(true), B = run(false), o = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) o[i] = Math.max(0, Math.min(255, 128 + (Math.sqrt(A[i]) - Math.sqrt(B[i])) * 3)); return { data: o, width: g.measureText(text).width / size };
}
