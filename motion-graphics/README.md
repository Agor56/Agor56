# Motion graphics for talking-head reels

Hebrew, 1080x1920, built with Remotion. One text file, `reel.json`, holds the words, timing and order.

```bash
npm install
npm run prep      # makes the demo's pictures and sounds (set up ../3d-starter first)
npm run studio    # live preview
npm run render    # writes out/reel.mp4
```

**Your own video:** put it in `public/` (9:16) and set `"video": "talk.mp4"` in `reel.json`.
Set `seconds` to its length and move each beat's `from` / `to` to match what you say.

| Beat type | What it does |
|---|---|
| `hook` | Clip on top, you below, big headline between |
| `prompt` | Types a message, then shows code |
| `question` | Big question; the last word bends |
| `steps` | Numbered list next to a 3D figure |
| `looks` | Cards pop in with a counter |
| `catch` | Zooms into a picture and circles one point |
| `cta` | Types the comment keyword |

Captions pop in word by word. Give a line `"words": [seconds, ...]` (one start time per word)
to follow a real transcript; without it the words are spread evenly. `hot` marks highlighted words.

`steps`, `looks` and the drawn circle in `catch` are fitted to this demo's pictures, so a new topic needs those swapped.
In a cloud session add `-- --browser-executable=/opt/pw-browsers/chromium_headless_shell` to the render command.
