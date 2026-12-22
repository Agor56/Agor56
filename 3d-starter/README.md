# 3D starter

Two vertical (1080x1920) Three.js scenes rendered to MP4 without a GPU.

```bash
./setup.sh                                        # once: Three.js, statue, texture
ANG=1.25 node render.js statue.html 5 rise.mp4    # statue rises out of a glowing edge
node render.js column.html 6 column.mp4           # marble column assembles itself
node render.js statue.html 5 x 25,85,145          # preview frames only
```

Needs FFmpeg and Playwright with Chromium. Output is silent; add music and effects with FFmpeg.
For another statue: `STATUE_URL=<zip with a binary, Y-up .stl> ./setup.sh`, then adjust `ANG`.
