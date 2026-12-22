# AI Video Editing Stack (Claude Code)

Source: "I've become a GOD in video editing, these 16 free GitHub repos are the reason why..."
Plug these into Claude Code to animate, build 3D, caption and render the final MP4.

## The 16 from the video

| Category | Tool | Repo | Install | Notes |
|---|---|---|---|---|
| Motion | GSAP | greensock/GSAP | `npm i gsap` | Free incl. all plugins, but its own license (not MIT) |
| Motion | Motion | motiondivision/motion | `npm i motion` | Web-UI animation; overlaps GSAP for video |
| Motion | Lottie | airbnb/lottie-web | `npm i lottie-web` | Use `@remotion/lottie` to render into video |
| 3D | Three.js | mrdoob/three.js | `npm i three` | |
| 3D | React Three Fiber | pmndrs/react-three-fiber | `npm i @react-three/fiber` | Pairs with `@remotion/three` |
| Video | HyperFrames | heygen-com/hyperframes | `npm i hyperframes` | HTML → MP4, agent-friendly |
| Video | Remotion | remotion-dev/remotion | `npx create-video@latest` | React → MP4. Free for individuals/small teams; company license above that |
| Video | Motion Canvas | motion-canvas/motion-canvas | `npm init @motion-canvas@latest` | Code-driven explainer animation |
| Video | Manim | ManimCommunity/manim | `pip install manim` | Use the Community edition, not 3b1b `manimgl` |
| Edit | video-use | browser-use/video-use | see repo | Agent-driven editing |
| Edit | FFmpeg | FFmpeg/FFmpeg | `apt install ffmpeg` | The engine under everything |
| Edit | auto-editor | WyattBlue/auto-editor | `pip install auto-editor` | Auto-cuts silence/dead air |
| Edit | LosslessCut | mifi/lossless-cut | desktop app | GUI only: Claude can't drive it; for manual trims |
| Captions | Whisper | openai/whisper | `pip install openai-whisper` | Consider `faster-whisper` (~4x faster) |
| Captions | WhisperX | m-bain/whisperX | `pip install whisperx` | Word-level timestamps + speaker labels → karaoke captions |
| Cleanup | rembg | danielgatis/rembg | `pip install rembg` | Images only; flickers on video frame-by-frame |

All 16 verified to exist (npm / PyPI, Dec 2026).

### Smoke test (run in this environment)

```bash
# 6s test clip with 2s of silence in the middle
ffmpeg -f lavfi -i testsrc=size=640x360:rate=30:duration=6 \
  -f lavfi -i "aevalsrc='if(between(t,2,4),0,0.5*sin(440*2*PI*t))':d=6" \
  -shortest -c:v libx264 -c:a aac in.mp4
auto-editor in.mp4 -o out.mp4 --no-open
# Result: 6.0s -> 4.4s (silence cut, default margins kept)
```

## What's missing (ranked by impact on the final edit)

The list is strong on **visuals** and **cutting**, weak on **audio** and **social-format finishing**.
Bad audio kills a video faster than plain visuals.

| # | Gap | Add | Repo | Install | Why |
|---|---|---|---|---|---|
| 1 | Loudness | ffmpeg-normalize | slhck/ffmpeg-normalize | `pip install ffmpeg-normalize` | Hit -14 LUFS for YouTube/IG/TikTok; consistent volume across clips |
| 2 | Voice noise removal | DeepFilterNet | Rikorose/DeepFilterNet | `pip install deepfilternet` | Removes room noise, hum, fans from voice tracks |
| 3 | Stem separation | Demucs | facebookresearch/demucs | `pip install demucs` | Split voice / music → duck music under speech, remove copyrighted music |
| 4 | Video background removal | RobustVideoMatting or SAM 2 | PeterL1n/RobustVideoMatting, facebookresearch/sam2 | see repos | Temporally stable mattes (rembg is per-image) |
| 5 | Auto-reframe 16:9 → 9:16 | MediaPipe face tracking + FFmpeg crop | google-ai-edge/mediapipe | `pip install mediapipe` | Keeps the speaker centered for Shorts/Reels/TikTok |
| 6 | Scene/shot detection | PySceneDetect | Breakthrough/PySceneDetect | `pip install scenedetect` | Find cuts in long footage, auto-chapter, pick B-roll in/out points |
| 7 | Handoff to a real NLE | OpenTimelineIO | AcademySoftwareFoundation/OpenTimelineIO | `pip install opentimelineio` | Export Claude's edit as a timeline for Premiere / Resolve / FCP to finish by hand |
| 8 | Upscale / slow-mo | Real-ESRGAN, RIFE | xinntao/Real-ESRGAN, hzwer/Practical-RIFE | see repos | Rescue low-res clips, smooth slow motion (needs GPU) |
| 9 | Footage sourcing | yt-dlp | yt-dlp/yt-dlp | `pip install yt-dlp` | Pull reference clips / your own uploads (respect copyright) |
| 10 | Python editing glue | MoviePy | Zulko/moviepy | `pip install moviepy` | Quick programmatic compositing when Remotion is overkill |

Also: voiceover/TTS. You already have ElevenLabs connected; open-source options are Kokoro and F5-TTS.

## Winners: one per tier (the ones we were missing)

| Tier | Winner | Runner-up | Why it wins |
|---|---|---|---|
| Audio | DeepFilterNet | Demucs | Clean voice matters most. Runs on CPU in real time, one command |
| Video cleanup | RobustVideoMatting | SAM 2 | Removes the background around a person automatically and without flicker. SAM 2 is stronger but needs you to click on what to keep |
| Reframe 9:16 | MediaPipe | none | Only real free option for face-tracked vertical crops |
| Shot detection | PySceneDetect | none | Standard tool, CLI and Python, outputs timecodes FFmpeg can use |
| Enhance | Real-ESRGAN | RIFE | Upscaling bad clips is needed more often than slow-mo |
| Handoff to NLE | OpenTimelineIO | none | Industry standard; opens in Premiere, Resolve and Final Cut |
| Sourcing | yt-dlp | none | No real competitor |
| Voiceover | Kokoro | F5-TTS | Free, small, runs on CPU (ElevenLabs is already connected for paid quality) |

Cut: ffmpeg-normalize (FFmpeg's built-in `loudnorm` filter already hits -14 LUFS) and MoviePy (FFmpeg + Remotion cover it).

## Final lean stack (one per tier, original + missing)

| Tier | Pick |
|---|---|
| Motion | GSAP |
| 3D | React Three Fiber |
| Render | Remotion |
| Cut | FFmpeg + auto-editor |
| Captions | WhisperX |
| Audio | DeepFilterNet |
| Video cleanup | RobustVideoMatting (replaces rembg) |
| Reframe | MediaPipe |
| Shots | PySceneDetect |
| Enhance | Real-ESRGAN |
| Handoff | OpenTimelineIO |
| Sourcing | yt-dlp |
| Voiceover | Kokoro |

## Inventory (checked 2026-12-01, cloud session)

Your own computer was not connected, so tools installed there (yt-dlp, Kokoro) could not be checked.

**Ready now**
- Cloud container: FFmpeg, auto-editor, Node 22, Python 3.13, Playwright + Chromium. 4 CPUs, 15 GB RAM, no GPU.
- Captions / Mirage (via Composio, connected): styled captions, TTS, talking-head video from a photo plus audio.
- ElevenLabs: Hebrew TTS, transcription, image and video generation.
- Posting: Zernio, Metricool, Postiz, Instagram and Telegram (Composio).
- Skills: anton-goril-content-team, hooks-generator, hook-library-hebrew, youtube-thumbnail-design-system, usefastlane-ai (needs an API key).

**Blocked in the cloud environment**: huggingface.co, openaipublic.azureedge.net and download.pytorch.org.
That stops the Whisper, WhisperX, DeepFilterNet, rembg and RVM model downloads. YouTube is also blocked,
so run yt-dlp on your own machine.

**Hebrew warning**: Kokoro has no Hebrew (en, es, fr, hi, it, ja, pt-br, zh only). Use ElevenLabs for Hebrew voiceover.
For Hebrew captions, use the ivrit.ai Whisper models (Hebrew fine-tunes) with faster-whisper instead of stock Whisper.

## 3D setup check: "Build, fight, rise" (2026-12-22)

| Tool in that setup | Status for us | Notes |
|---|---|---|
| Claude Code | Have | Writes the scenes |
| Three.js | Have, tested | Renders in the cloud without a GPU, about 0.5 s per 1080x1920 frame for a simple scene |
| Three D Scans | Allowed and tested | Free statue downloads. No written licence found on the pages checked, so confirm before paid or ad use |
| Poly Haven | Allowed and tested | 877 textures, all CC0 (free for commercial use) |
| ElevenLabs music | Have, not run | Estimate for one track: 750 credits, about $0.15 |
| FSD50K | Skip | 24.7 GB, and about 6,000 clips are non-commercial (CC-BY-NC). Use ElevenLabs sound effects |
| FFmpeg | Have, tested | |
| Remotion | Installed in `motion-graphics/` | Hebrew talking-head motion graphics; HyperFrames not needed |
| HeyGen | Have through ElevenLabs, not run | HeyGen Avatar 4 and 6 are listed there, no separate account needed |

Working scenes and render script: `3d-starter/`.

**ElevenLabs also lists paid stand-ins for tools whose downloads are blocked in the cloud:** Voice Isolator
(DeepFilterNet), VEED video background removal (RobustVideoMatting), Topaz video upscale (Real-ESRGAN)
and Scribe word timestamps (WhisperX).

## Redundancies worth trimming

- **Whisper + WhisperX**: WhisperX already wraps Whisper. Keep WhisperX (or faster-whisper).
- **GSAP + Motion + Motion Canvas + Remotion + HyperFrames**: pick one renderer.
  Remotion for React/data-driven videos, HyperFrames for HTML/GSAP-style, Manim for math explainers.
  In Remotion, drive animation from `useCurrentFrame()` / `interpolate()` / `spring()`;
  time-based GSAP/Motion tweens don't sync with frame-by-frame rendering unless seeked per frame.
- **LosslessCut**: fine for you, useless to Claude (no CLI). auto-editor + FFmpeg cover the automated side.

## Suggested pipeline

```
raw footage
  → PySceneDetect (find shots)          → auto-editor (cut silence)
  → DeepFilterNet (clean voice)         → Demucs (separate music if needed)
  → WhisperX (word-level transcript)    → MediaPipe reframe to 9:16
  → Remotion / HyperFrames (captions, motion graphics, 3D via R3F)
  → ffmpeg-normalize (-14 LUFS)         → final MP4
  (optional) → OpenTimelineIO export for manual polish in Resolve/Premiere
```
