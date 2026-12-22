# 3D starter

Three vertical (1080x1920) Three.js scenes rendered to MP4 without a GPU.

```bash
./setup.sh                                        # once: Three.js, statue, texture
ANG=1.25 node render.js statue.html 5 rise.mp4    # statue rises out of a glowing edge
node render.js column.html 6 column.mp4           # marble column assembles itself
node render.js runner.html 4 run.mp4              # rigged marble figure runs past columns
OPT="look=robot" node render.js runner.html 4 robot.mp4   # or person, gold, hologram, bones
node render.js statue.html 5 x 25,85,145          # preview frames only
```

Needs FFmpeg and Playwright with Chromium. Output is silent; add music and effects with FFmpeg.
For another statue: `STATUE_URL=<zip with a binary, Y-up .stl> ./setup.sh`, then adjust `ANG`.

`runner.html` has a real skeleton. The run lives in the `thigh`, `knee` and `ankle` curves and `pose()`;
change those for a walk, jump or punch. `T` is the length of one full stride in seconds.
