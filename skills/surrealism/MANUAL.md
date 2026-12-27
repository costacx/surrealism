# Mini manual

## 1. Make your first dream

Copy the `assets` folder, and replace `scene.js` with this:

```js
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
```

Look at it: `python3 scripts/capture.py FOLDER sheet 0.8 2.2 3.8`. Render it: `python3 scripts/capture.py FOLDER video`.

It is a 3D space: x to the right, y up, z towards you. The ground is y = 0. The picture shows about 6 units across and goes from y = -1 to y = 9. Angles are in radians.

## 2. How a shape works

There are no meshes here. A shape is a function that says **how far the point `p` is from it**. To move something, subtract its place: `ball(p - vec3(1., 2., 0.), .5)`. In GLSL, numbers need a point: `2.`, not `2`.

| Shape | What it is |
|---|---|
| `ball(p, r)` · `ell(p, vec3(a, b, c))` | ball · egg, or disc |
| `box(p, vec3(a, b, c), r)` | box with half sizes a, b, c and round corners r |
| `limb(p, from, to, r1, r2)` | arm, leg, drip, stalk: thick r1 at one end and r2 at the other |
| `arch(p.xy, w, h)` | outline of an arched window, to cut |
| `plume(p, k)` | cloud that comes out of a point. `k`: how much |
| `word(i, p, size, drip)` | word number i of the list `words` |

| Join and move | What it does |
|---|---|
| `U(vec2(d, MATERIAL), vec2(e, OTHER))` | two things next to each other |
| `smin(d, e, k)` | melts two shapes together. `k`: 0.1 a joint, 0.9 wax |
| `smax(d, -hole, k)` | cuts a hole with a soft edge |
| `p.xy *= rot(a)` · `p.xz *= rot(a)` | turns: like a clock hand · like a door |

**Materials:** `SAND`, `CREAM`, `GLASS`, `ORANGE`, `GLOW`, `CLOUD`, `WOOD`, `GOLD`, `WATER`, `STONE`, `PINK`. For your own: `colors: { SKIN: '#c9cf4a' }`, in capital letters.

`NIGHT` shows another place, a sea at night, as through a window. Tell it where its centre is: `nightAt = p - centre;`. `SCALES` is fish skin: `scaleAt = p;`.

`T` is the time in seconds.

## 3. What goes in `run()`

| Name | What it is |
|---|---|
| `shapes` | the GLSL, with `vec2 map(vec3 p)` |
| `knobs(t)` | numbers, or lists of three, that the GLSL uses by name |
| `look(t)` | `eye` and `aim`: the camera. `lens`: 2.36, higher is closer. `dusk`: 0 afternoon, 1 night. `moon`: `[x, y, size]`. Also `sun`, `light`, `ambient` |
| `words` | up to 8 texts |
| `oil` | `[size of the strokes, cracks, varnish]`, normally `[1, 1, 1]` |
| `detail` | 0.8. Use 0.4 for quick tests |
| `sounds` | `[second, type, volume]` |

`ease`, `ramp(t, start, length)`, `pop` and `mix` help with the times.

## 4. Find the idea

| Trick | Example |
|---|---|
| Wrong size | a cup as big as a house, with people's laundry on it |
| Wrong place | a bed in the middle of the sea |
| Wrong material | a bird made of water, a stone that floats |
| A hole in it | a window in a body, a sky inside a suitcase |
| Its own weather | rain under an umbrella |
| Backwards | drops that fall upwards, a shadow of something else |

For a brand, start with the product and use only one trick.

## 5. Prompts to copy

**A mood**
> Use the surrealism skill. Vertical 8-second video: a giant pear with a window in it grows out of the desert, under its own small rain cloud. The afternoon turns into night. Title "HUNGER", melting.

**A product**
> Use the surrealism skill. A perfume ad: a bottle as big as a tower stands on a calm sea, and a staircase goes into it. End with the name of the perfume in gold. 6 seconds, 1080x1920.

**A song**
> Use the surrealism skill. Cover for a slow song: a piano half sunk in the sand, and its keys become steps that go up to the moon. 12 seconds, night falls at the end.

**A travel agency**
> Use the surrealism skill. An open suitcase on the beach. Inside there is a sea at night with a moon. A small plane flies out of it. Final words: "PACK LIGHT".

**A still**
> Use the surrealism skill. One vertical poster for a sleep clinic: a bed with legs that melt into calm water, under a cloud that is also a pillow. Title "FLOAT".

To correct a result, name the piece and the change: "longer drips", "less clouds", "the door more to the left", "later in the evening", "fewer cracks".

## 6. If it does not look right

| You see | Do this |
|---|---|
| Error with a line number | A number without its point, or a missing `;`. The message shows the line |
| Holes, stripes, broken edges | Multiply the distance of that object by 0.7 |
| An object has no end, or fills the picture | The place has the wrong sign: it is `p - vec3(place)` |
| It looks like plastic | Join more with `smin`, and use `CREAM`, `STONE` or your own dull colour |
| Muddy picture | Lower the varnish: `oil: [1, 0.6, 0.4]` |
| Small things disappear | The strokes are bigger than them: `oil: [0.6, 1, 1]` |
| It is very slow | Put a big `ball` around complex objects, and return early when `p` is far, as `robot()` does |
