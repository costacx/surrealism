---
name: surrealism
description: >-
  Builds surrealist animations, videos, posters and lettering in code: dream scenes painted in oil, with soft shapes that
  melt into each other, impossible objects, desert light with long shadows, dramatic skies and doors to other places,
  exported as MP4 (vertical 9:16 or any size). Use when something should look surreal, dreamlike, oneiric or like a
  surrealist painting, or when the user asks for surrealismo, onírico or un cuadro surrealista. Not for photo collage, nor
  for copying the works of known painters.
license: MIT
metadata:
  author: Ricardo Xalma (CostaCX)
  version: "1.1.0"
---

# Surrealism

A surrealist picture shows **an impossible thing, painted as if it were completely normal**. The idea is strange; the light, the shadows and the finish are calm and precise. `assets/dream.js` has the shapes, the light and the oil, `assets/stage.js` the clock and the camera, and `assets/scene.js` a finished example.

Answer, and write the lettering, in the user's language.

## The seven rules

1. **One impossible idea, clear at first sight.** A door with the night inside. A robot with a window in its chest. Two or three small echoes around it, no more.
2. **Ways to find it:** change the size, the place or the material of an ordinary thing, open a hole in it, put weather inside, or make it do what it never does.
3. **Everything is soft.** Join shapes with `smin`, cut them with `smax`, and let one side of something melt.
4. **An empty stage.** Low horizon, flat ground, a big sky. The emptiness makes the object strange.
5. **Late light from one side,** and long shadows. Never light from above.
6. **Ochre, teal and cream,** one strong orange or red, and gold in small things.
7. **Slow and serious.** Things grow, open, drift and fall upwards. Nothing bounces like a cartoon.

## Steps

1. **Write the idea in one line** ("a pear with a window, under its own rain"). If it needs explaining, look for another one.
2. **Copy** `assets/` to a working folder. Rewrite `scene.js` for the user's subject: it is a CostaCX example, so change the character, the words and the signature.
3. **Write each object as a GLSL function** that returns `vec2(distance, MATERIAL)`, and join them in `map(p)` with `U()`. Always include a ground or water at y = 0.
4. **Give a name to every number that changes** in `knobs(t)`, and use that name in the GLSL. Move the camera and the time of day in `look(t)`.
5. **Contact sheet:** `python3 scripts/capture.py FOLDER sheet 1 3 5`. Look at one frame at full size too: `sheet 3 --size 1080x1920 --stills`.
6. **Video:** `python3 scripts/capture.py FOLDER video` writes `video.mp4` with sound. It takes one to three seconds per pose without a graphics card. Run it in the background if there is a time limit, and watch the result before delivering it.

`MANUAL.md` has every tool, a worked example and ready-made prompts.

`references/style.md` has the numbers behind the look, a palette, times and five subjects: read it before you choose colours and speeds. `examples/pear-house.js` is a second, shorter scene.

## How it moves

- **Growing out of the ground:** raise the object from below y = 0 and join it with `smin(ground, object, 0.9)`. Lower that number to 0 when it is out.
- **Melting:** lengthen a `limb()` that hangs from the shape. For words, raise `drip` from 0 to 1.
- **Night falls:** `dusk` from 0 to 1 in two seconds.
- **Going through a door:** bring `eye` close to a surface of `NIGHT` until it fills the picture. In the next pose, show another scene.
- **Floating things** go up and down very slowly, each one at its own pace. Fish and birds follow a smooth line of points.
- **Drops that fall upwards:** the height is `mod(T * speed + i, top)`.

## Before rendering

- [ ] A person can say in one sentence what is impossible in the picture.
- [ ] The main object casts a long shadow, and it can be seen.
- [ ] The words are readable while they melt: `drip` at 0.5 or less for the brand.
- [ ] No holes, stripes or missing pieces: if there are, multiply that distance by 0.7.
- [ ] For vertical social video: nothing important against the right edge or in the bottom fifth, except the signature.

## Do not

- Paint soft watches, men in bowler hats with apples, elephants on thin legs or other signature images of known painters. Find the user's own.
- Reproduce a painting, even with changes.
- Fill the picture with strange things. It stops being strange.
- Use gore or cruelty to surprise.
- Leave "COSTACX", its robot or its website in someone else's video.

## Requirements

`pip install -r scripts/requirements.txt`, Chrome or Chromium with WebGL 2, and ffmpeg. The font is included, so it works offline.
