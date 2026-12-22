// Reusable motion graphics. Every part reads its text from reel.json.
import React from 'react';
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

export const C = { ink: '#0d0c0b', cream: '#f4ecdf', hot: '#ff6a2b', blue: '#4cc6ff' };
export const mix = (f, a, b, x, y, e = Easing.bezier(.2, .8, .2, 1)) => interpolate(f, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e });
export const usePop = (delay = 0, cfg = { damping: 13, stiffness: 190, mass: .7 }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(); return spring({ frame: f - delay, fps, config: cfg }); };
const rtl = { direction: 'rtl', textAlign: 'center' };

// ---- the speaker window: full screen, bottom half or circle; it glides between them ----
export const RECT = { full: [0, 0, 1080, 1920, 0], bottom: [0, 1180, 1080, 740, 0], circle: [60, 1150, 400, 400, 200] };
export const Speaker = ({ video, rect, zoom }) => {
  const [x, y, w, h, r] = rect, f = useCurrentFrame(), face = [540, 700];
  const s = zoom * (w < 1000 ? .72 : 1), top = h < 740 ? h * .5 : 370 + (h - 740) * .28;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, overflow: 'hidden', boxShadow: r > 20 ? `0 0 0 10px ${C.cream}` : 'none' }}>
      <div style={{ position: 'absolute', width: 1080, height: 1920, left: w / 2 - face[0], top: top - face[1], transform: `scale(${s})`, transformOrigin: `${face[0]}px ${face[1]}px` }}>
        {video ? <OffthreadVideo src={staticFile(video)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <StandIn f={f} />}
      </div>
    </div>
  );
};
const StandIn = ({ f }) => { // shown until a real talking video is set in reel.json
  const n = Math.sin(f / 9) * 5 + Math.sin(f / 23) * 6, sh = Math.sin(f / 31) * 4;
  return (
    <svg viewBox="0 0 1080 1920" width="1080" height="1920">
      <defs>
        <radialGradient id="bg" cx=".72" cy=".25" r=".95"><stop offset="0" stopColor="#8a6a4c" /><stop offset=".4" stopColor="#4a3a30" /><stop offset="1" stopColor="#1d1918" /></radialGradient>
        <linearGradient id="body" x1="0" x2="1"><stop offset="0" stopColor="#17130f" /><stop offset=".75" stopColor="#2b231d" /><stop offset="1" stopColor="#6b5038" /></linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#bg)" />
      <circle cx="880" cy="330" r="110" fill="#ffd9a3" opacity=".35" /><circle cx="880" cy="330" r="60" fill="#ffe9c8" opacity=".7" />
      <rect x="70" y="260" width="230" height="16" fill="#120f0d" opacity=".6" /><rect x="95" y="140" width="34" height="120" fill="#120f0d" opacity=".55" /><rect x="138" y="165" width="26" height="95" fill="#120f0d" opacity=".55" />
      <g transform={`translate(${sh} 0)`}><path d="M60 1920 C70 1290 190 1130 420 1075 L660 1075 C890 1130 1010 1290 1020 1920 Z" fill="url(#body)" /><path d="M445 900 h190 v210 q-95 80 -190 0 z" fill="#2a211b" /></g>
      <g transform={`translate(${sh} ${n}) rotate(${n / 5} 540 900)`}><ellipse cx="540" cy="700" rx="180" ry="235" fill="url(#body)" /></g>
      <text x="540" y="712" fontFamily="Heebo" fontWeight="800" fontSize="44" fill={C.cream} opacity=".75" textAnchor="middle" direction="rtl">הסרטון שלך כאן</text>
    </svg>
  );
};

// ---- word-by-word captions ----
export const Captions = ({ lines, y }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps, line = lines.find(l => t >= l.from && t < l.to);
  if (!line) return null;
  const words = line.text.split(' '), total = words.join('').length + words.length; let c = 0;
  const at = words.map((w, i) => { if (line.words) return line.words[i]; const s = line.from + (line.to - line.from) * .88 * c / total; c += w.length + 1; return s; });
  const size = line.text.length > 23 ? 64 : line.text.length > 20 ? 72 : 98;
  return (
    <div style={{ ...rtl, position: 'absolute', left: 50, right: 50, top: y, transform: 'translateY(-50%)', fontWeight: 900, fontSize: size, lineHeight: 1.16, color: '#fff', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 20 }}>
      {words.map((w, i) => {
        const k = spring({ frame: f - at[i] * fps, fps, config: { damping: 14, stiffness: 260, mass: .5 } }), hot = line.hot?.includes(w);
        return <span key={i} style={{ display: 'inline-block', opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 34}px) scale(${.86 + .14 * k})`, color: hot ? C.ink : '#fff', background: hot ? C.hot : 'none', padding: hot ? '0 20px' : 0, borderRadius: 14, textShadow: hot ? 'none' : '0 4px 0 rgba(0,0,0,.55), 0 0 26px rgba(0,0,0,.75)' }}>{w}</span>;
      })}
    </div>
  );
};

export const Hook = ({ beat, len }) => {
  const f = useCurrentFrame(), strip = mix(f, 34, 46, 0, 1);
  return (
    <>
      <div style={{ position: 'absolute', inset: '0 0 auto 0', height: 1180, overflow: 'hidden', background: C.ink }}>
        <OffthreadVideo muted src={staticFile(beat.media)} style={{ position: 'absolute', width: 1080, top: -330, transform: `scale(${mix(f, 0, len, 1.0, 1.1, Easing.linear)})` }} />
      </div>
      <div style={{ ...rtl, position: 'absolute', left: 0, right: 0, top: 1000 }}>
        {beat.big.split(' ').map((w, i) => { const k = usePop(3 + i * 7); return <span key={i} style={{ display: 'inline-block', margin: '0 14px', fontWeight: 900, fontSize: 168, lineHeight: 1, color: '#fff', textShadow: '0 6px 0 rgba(0,0,0,.6), 0 0 40px rgba(0,0,0,.7)', transform: `scale(${1.7 - .7 * k})`, opacity: Math.min(1, k * 2) }}>{w}</span>; })}
        <div style={{ marginTop: 22 }}><span style={{ display: 'inline-block', background: C.hot, color: C.ink, fontWeight: 900, fontSize: 64, padding: '10px 32px 14px', borderRadius: 14, clipPath: `inset(0 0 0 ${(1 - strip) * 100}%)` }}>{beat.strip}</span></div>
      </div>
    </>
  );
};

export const Prompt = ({ beat, len }) => {
  const f = useCurrentFrame(), k = usePop(2), typed = beat.prompt.slice(0, Math.max(0, Math.floor((f - 12) / 2.4))), codeStart = 62, chars = Math.max(0, (f - codeStart) * 2.6); let used = 0;
  return (
    <div style={{ position: 'absolute', left: 90, right: 90, top: 1170, transform: `translateY(${(1 - k) * 520}px) rotate(${(1 - k) * 5}deg)`, background: C.cream, borderRadius: 34, padding: '30px 36px 34px', color: C.ink, boxShadow: '0 30px 70px rgba(0,0,0,.5)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontWeight: 800, fontSize: 40 }}><span style={{ width: 24, height: 24, borderRadius: 12, background: C.hot }} />{beat.app}</div>
      <div style={{ marginTop: 20, background: '#fff', borderRadius: 20, padding: '16px 26px', fontWeight: 500, fontSize: 52, height: 92, boxSizing: 'border-box', display: 'flex', alignItems: 'center' }}>{typed}<span style={{ width: 5, height: 52, marginLeft: 6, background: C.hot, opacity: f % 16 < 9 ? 1 : 0 }} /></div>
      <div style={{ overflow: 'hidden', height: mix(f, codeStart - 8, codeStart + 4, 0, 252) }}>
        <pre style={{ margin: '20px 0 0', background: C.ink, color: C.cream, borderRadius: 20, padding: '22px 26px', height: 232, boxSizing: 'border-box', fontFamily: 'Liberation Mono, Menlo, Consolas, monospace', fontSize: 38, lineHeight: 1.24 }}>
          {beat.code.map((l, i) => { const n = Math.max(0, Math.min(l.length, chars - used)); used += l.length; return <div key={i} style={{ color: i % 2 ? C.blue : C.cream, height: 47 }}>{l.slice(0, n)}</div>; })}
        </pre>
      </div>
    </div>
  );
};

export const Question = ({ beat }) => { // the word "bends" really bends
  const f = useCurrentFrame(), k = usePop(1), L = [...beat.bend], mid = (L.length - 1) / 2, b = usePop(26, { damping: 7, stiffness: 120, mass: .8 });
  return (
    <div style={{ ...rtl, position: 'absolute', left: 40, right: 40, top: 1030, color: '#fff', fontWeight: 900, textShadow: '0 5px 0 rgba(0,0,0,.55), 0 0 40px rgba(0,0,0,.8)' }}>
      <div style={{ fontSize: 100, transform: `scale(${.7 + .3 * k})`, opacity: Math.min(1, k * 1.6) }}>{beat.small}</div>
      <div style={{ fontSize: 210, lineHeight: 1.15, color: C.hot, opacity: mix(f, 18, 22, 0, 1) }}>
        {L.map((ch, i) => { const d = i - mid; return <span key={i} style={{ display: 'inline-block', transform: `translateY(${d * d * 9 * b}px) rotate(${-d * 9 * b}deg)` }}>{ch}</span>; })}
      </div>
    </div>
  );
};

const Loop = ({ look, run = true, style }) => { const f = useCurrentFrame(); return <Img src={staticFile(`loops/${look}-${run ? f % 21 : 10}.jpg`)} style={style} />; };

export const Steps = ({ beat, len }) => {
  const f = useCurrentFrame(), step = len / beat.items.length, now = Math.min(beat.items.length - 1, Math.floor(f / step)), wipe = mix(f, step + 4, step + 24, 0, 100);
  const fig = { position: 'absolute', left: -45, top: 0, width: 690 };
  return (
    <>
      <div style={{ position: 'absolute', inset: '0 0 auto 0', height: 1180, background: '#02060b' }} />
      <div style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: mix(f, 0, 8, 0, 1), transform: `translateY(${mix(f, 0, 14, 70, 0)}px)` }}>
        {now === 0 && <Loop look="hologram" run={false} style={{ ...fig, clipPath: `inset(${100 - mix(f, 2, 30, 0, 100)}% 0 0 0)` }} />}
        {now === 1 && <><Loop look="hologram" run={false} style={{ ...fig, clipPath: `inset(${wipe}% 0 0 0)` }} /><Loop look="bones" run={false} style={{ ...fig, clipPath: `inset(0 0 ${100 - wipe}% 0)` }} /></>}
        {now === 2 && <Loop look="bones" style={fig} />}
      </div>
      {beat.items.map((t, i) => { const k = usePop(i * step + 3), on = i === now; return (
        <div key={i} style={{ position: 'absolute', right: 60, top: 270 + i * 230, width: 500, direction: 'rtl', display: 'flex', alignItems: 'center', gap: 24, opacity: Math.min(1, k * 1.5) * (on ? 1 : .5), transform: `translateX(${(1 - k) * 240}px) scale(${on ? 1 : .92})`, transformOrigin: '100% 50%' }}>
          <span style={{ flex: 'none', width: 104, height: 104, borderRadius: 26, background: on ? C.hot : 'transparent', border: `5px solid ${C.hot}`, boxSizing: 'border-box', color: on ? C.ink : C.hot, fontWeight: 900, fontSize: 68, display: 'grid', placeItems: 'center', lineHeight: 1 }}>{i + 1}</span>
          <span style={{ color: '#fff', fontWeight: 900, fontSize: 70, lineHeight: 1.04 }}>{t}</span>
        </div>); })}
    </>
  );
};

export const LOOKS_AT = [40, 58, 72, 84, 94];
export const Looks = ({ beat }) => {
  const f = useCurrentFrame(), looks = ['runner', 'person', 'robot', 'gold', 'hologram'], n = Math.max(1, LOOKS_AT.filter(a => f >= a).length), W = 330, H = 460, last = Math.max(0, ...LOOKS_AT.filter(a => f >= a)), g = mix(f, 26, 42, 0, 1, Easing.bezier(.6, 0, .2, 1)), bump = 1 + .22 * mix(f, last, last + 9, 1, 0);
  const cell = i => ({ position: 'absolute', left: 1080 - 25 - W - (i % 3) * (W + 20), top: 130 + Math.floor(i / 3) * (H + 20), width: W, height: H, borderRadius: 26, overflow: 'hidden' });
  return (
    <>
      <div style={{ position: 'absolute', inset: '0 0 auto 0', height: 1180, background: C.ink }} />
      <div style={{ position: 'absolute', overflow: 'hidden', left: 725 * g, top: 130 * g, width: 1080 + (W - 1080) * g, height: 1180 + (H - 1180) * g, borderRadius: 26 * g }}>
        <OffthreadVideo muted src={staticFile('runner.mp4')} style={{ position: 'absolute', width: 1080 + (380 - 1080) * g, left: -30 * g, top: -330 + 230 * g }} />
      </div>
      {looks.map((l, i) => { const k = usePop(LOOKS_AT[i]); if (!i || f < LOOKS_AT[i]) return null; return (
        <div key={l} style={{ ...cell(i), transform: `scale(${.5 + .5 * k}) rotate(${(1 - k) * (i % 2 ? 9 : -9)}deg)` }}>
          <Loop look={l} style={{ position: 'absolute', width: 340, left: 8, top: -84 }} />
        </div>); })}
      {f >= 34 && <div style={{ ...cell(5), ...rtl, color: C.cream, display: 'flex', flexDirection: 'column', justifyContent: 'center', overflow: 'visible' }}>
        <div style={{ fontWeight: 800, fontSize: 52 }}>{beat.sub}</div>
        <div style={{ fontWeight: 900, fontSize: 270, lineHeight: .95, color: C.hot, transform: `scale(${bump})` }}>{n}</div>
        <div style={{ fontWeight: 900, fontSize: 66 }}>{beat.label}</div>
      </div>}
    </>
  );
};

export const Catch = ({ beat }) => { // zooms to a point and circles it
  const f = useCurrentFrame(), z = mix(f, 4, 34, 1, 2.1, Easing.bezier(.6, 0, .2, 1)), p = (z - 1) / 1.1, [px, py] = beat.point, tx = px + (600 - px) * p - px * z, ty = py + (800 - py) * p - py * z, d = mix(f, 36, 52, 0, 1, Easing.inOut(Easing.quad)), a = mix(f, 50, 60, 0, 1);
  return (
    <AbsoluteFill style={{ background: C.ink, overflow: 'hidden' }}>
      <Img src={staticFile(beat.still)} style={{ position: 'absolute', width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${z})` }} />
      <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }} fill="none" stroke={C.hot} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round">
        <path d="M690 690 C600 620 480 680 470 800 C462 920 590 975 690 910 C775 850 760 720 660 675" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - d} opacity={d > 0 ? 1 : 0} />
        <path d="M760 1130 C790 1050 770 990 722 935 M722 935 L786 948 M722 935 L716 1000" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - a} opacity={a > 0 ? 1 : 0} />
      </svg>
      <div style={{ ...rtl, position: 'absolute', left: 500, width: 500, top: 1145, fontWeight: 900, fontSize: 80, lineHeight: 1.1, color: C.ink, opacity: a }}><span style={{ background: C.hot, borderRadius: 14, padding: '10px 28px 16px', display: 'inline-block' }}>{beat.note}</span></div>
    </AbsoluteFill>
  );
};

export const Cta = ({ beat }) => {
  const f = useCurrentFrame(), k = usePop(6), typed = [...beat.keyword].slice(0, Math.max(0, Math.floor((f - 16) / 5))).join(''), press = f >= 44 && f < 50 ? .82 : 1, sent = usePop(46);
  return (
    <div style={{ position: 'absolute', left: 90, right: 90, top: 1290, transform: `translateY(${(1 - k) * 300}px)`, opacity: Math.min(1, k * 2), direction: 'rtl', display: 'flex', alignItems: 'center', gap: 22, background: C.cream, borderRadius: 80, padding: '18px 48px 18px 18px', boxShadow: '0 24px 60px rgba(0,0,0,.5)' }}>
      <span style={{ flex: 1, display: 'flex', alignItems: 'center', fontWeight: 900, fontSize: 92, lineHeight: 1.1, color: C.ink, height: 116 }}>{typed}<span style={{ width: 6, height: 80, marginRight: 8, background: C.hot, opacity: f % 16 < 9 ? 1 : 0 }} /></span>
      <span style={{ width: 116, height: 116, borderRadius: 58, background: C.hot, display: 'grid', placeItems: 'center', transform: `scale(${press * (1 + .12 * Math.sin(Math.min(1, sent) * Math.PI))})` }}>
        <svg width="58" height="58" viewBox="0 0 58 58" fill="none" stroke={C.ink} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"><path d="M29 50 V9 M11 27 L29 9 L47 27" /></svg>
      </span>
    </div>
  );
};
