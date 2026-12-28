// pear-house.js: second example. A pear with a door grows on a beach until night falls. Copy it over assets/scene.js to see it.
import { run, ease, ramp, pop, mix } from './stage.js';
const { sin } = Math;

// 1. the shapes, in GLSL. map(p) answers: how far is p from the nearest thing, and what is it made of
const shapes = `
vec2 pear(vec3 p){
  float d = smin(ell(p - vec3(0., 1.5, 0.), vec3(1.6, 1.5, 1.4)), ell(p - vec3(0., 3.3, 0.), vec3(.85, 1.2, .8)), .9);   // two balls melted together
  d = smax(d, -arch(p.xy - vec2(0., .9), .55, .8), .12);                                                               // a window cut through it
  vec2 r = vec2(d, SKIN); r = U(r, vec2(limb(p, vec3(0., 4.3, 0.), vec3(.25, 5., 0.), .1, .07), WOOD));                 // the stalk
  vec3 b = p - vec3(0., 2.2, 0.); b.xy *= rot(.3 * sin(T * 3.)); return U(r, vec2(ball(b + vec3(0., .75, 0.), .2), GOLD)); }
vec2 map(vec3 p){
  vec2 r = vec2(p.y, SAND);
  vec2 q = pear(p - vec3(0., rise, 0.)); r = vec2(smin(r.x, q.x, soft), q.x < r.x ? q.y : r.y);
  vec3 k = p - vec3(.15, 6.1 + 5. * (1. - grey), 0.); r = U(r, vec2(ell(k, vec3(1.1, .3, .5)) - .25 * fbm(k.xy * 3.) * grey, CLOUD));       // its own small cloud
  for (int i = 0; i < 4; i++) { float f = float(i), y = 5.7 - mod(T * 2.5 + f * .4, 1.4); r = U(r, vec2(ell(p - vec3(-.5 + f * .42, y, .4), vec3(.05, .13, .05) * grey), BLUE)); }
  return U(r, vec2(word(0, p - vec3(0., 7.9, .5), 1.2, melt), GOLD)); }`;

// 2. the numbers that change. Each name can be used in the shapes
const knobs = (t) => ({ rise: -5.6 * (1 - ease(ramp(t, 0.3, 1.1))), soft: 0.05 + 0.8 * (1 - ramp(t, 1, 0.6)), grey: 0.01 + 0.99 * pop(t, 1.6, 0.5), melt: ramp(t, 1, 3) });
// 3. camera and light: afternoon that turns into evening
const look = (t) => ({ eye: mix([1.5, 1.9, 12], [-1, 1.7, 11.4], ease(t / 4)), dusk: ease(ramp(t, 2.3, 1.4)), moon: [0.14, 0.24, 0.05] });

run({ shapes, knobs, look, words: ['HUNGER'], colors: { SKIN: '#c9cf4a', BLUE: '#4f9fd0' }, dur: 4, sounds: [[0.3, 'wave'], [1.3, 'pop'], [1.6, 'whoosh'], [2.4, 'bell'], [3.4, 'chime']] });
