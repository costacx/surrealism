# Surrealism

**A surrealist animation skill for AI agents.** Dream scenes that look painted in oil: wax-soft shapes that melt into each other, impossible objects, the long shadows of a desert afternoon, dramatic skies, canvas, varnish and fine cracks. All in code: no image generator, no 3D models and no footage.

<p align="center"><img src="media/demo.webp" width="300" alt="A robot with a window in its chest grows out of the sand, a door lets the night out, a fish swims through the sky, and the robot ends up in a boat under a huge moon"></p>

<p align="center"><a href="media/demo.mp4">Watch the full video with sound</a></p>

<p align="center"><img src="media/storyboard.jpg" width="800" alt="Ten frames of the example video"></p>

The storyboard reads from left to right, top row first. A robot grows out of the sand like warm wax, and a cloud comes out of its head. A door rises next to it and opens: on the other side it is night. In the second row, a fish swims out of the door, and the night comes out with it. Steps fall from the sky, golden drops fall upwards, and the camera goes through the door. There, the robot is in a boat under a huge moon, with the signature.

## Install

```bash
npx skills add costacx/surrealism
```

Or copy `skills/surrealism/` into your agent's skills folder. In the Claude app, zip that folder and upload it as a skill.

## Ask for it

> Use the surrealism skill. Vertical 8-second video: a giant pear with a window in it grows out of the desert, under its own small rain cloud. The afternoon turns into night. Title "HUNGER", melting.

> Use the surrealism skill. A perfume ad: a bottle as big as a tower stands on a calm sea, and a staircase goes into it. End with the name of the perfume in gold. 6 seconds, 1080x1920.

More prompts, and a step-by-step guide, in the [mini manual](skills/surrealism/MANUAL.md).

## What it does

- **Soft shapes in real 3D,** joined like wax, cut with windows and arches, stretched into drips.
- **Things that grow** out of the sand and sink back into it.
- **Doors and windows to another place,** and a camera that can go through them.
- **A sky with weather,** from golden afternoon to a night with stars and a moon, at any moment you choose.
- **Water, gold, glass, wood, stone, cloud,** and your own colours.
- **Fat golden letters** that melt little by little.
- **Oil finish:** strokes that follow the shapes, canvas, cracks and old varnish.
- **MP4 export** in any size, with simple synthesised sounds.

## Frames

| | | |
|---|---|---|
| ![The robot growing out of the sand](media/frame-1.jpg) | ![The night coming out of the door](media/frame-2.jpg) | ![The signature: a boat under the moon](media/frame-3.jpg) |

## Try it without an agent

You need Python, Chrome and ffmpeg.

```bash
pip install -r skills/surrealism/scripts/requirements.txt
python3 skills/surrealism/scripts/capture.py skills/surrealism/assets sheet   # contact sheet
python3 skills/surrealism/scripts/capture.py skills/surrealism/assets video   # 1080x1920 MP4
```

The video takes about five minutes on a computer without a graphics card. To play it live, with a graphics card, run `python3 -m http.server -d skills/surrealism/assets` and open `http://localhost:8000`.

## More animation skills

| Skill | Look |
|---|---|
| [claymation](https://github.com/costacx/claymation) | plasticine sculpted by hand, fingerprints included |
| [cubism](https://github.com/costacx/cubism) | front and profile at once, in bold colour planes |
| [linocut](https://github.com/costacx/linocut) | white cuts carved into black ink |
| [pixel-art](https://github.com/costacx/pixel-art) | a true 180x320 grid, dithering and sprites |
| [needle-felting](https://github.com/costacx/needle-felting) | soft wool, fuzzy edges and felt leaves |
| [cardboard](https://github.com/costacx/cardboard) | boxes, tape and corrugated edges in 3D |
| [wooden-puppets](https://github.com/costacx/wooden-puppets) | carved blocks, chipped paint and twisted cord |
| [embroidery](https://github.com/costacx/embroidery) | satin stitch, frayed patches and a needle that sews |
| [cutout](https://github.com/costacx/cutout) | magazine cuttings, halftone dots and ransom-note letters |
| [origami](https://github.com/costacx/origami) | sheets that really fold, cranes and pleated forests |

They install the same way: `npx skills add costacx/<name>`.

## Credits

Made by Ricardo Xalma, [CostaCX](https://costacx.com).

MIT licensed. See [NOTICE](NOTICE.md) for the font and the CostaCX brand.
