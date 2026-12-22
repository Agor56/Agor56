import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import '@fontsource/heebo/500.css';
import '@fontsource/heebo/800.css';
import '@fontsource/heebo/900.css';
import { C, Captions, Catch, Cta, Hook, LOOKS_AT, Looks, Prompt, Question, RECT, Speaker, Steps, mix } from './parts.jsx';

const PART = { hook: Hook, prompt: Prompt, question: Question, steps: Steps, looks: Looks, catch: Catch, cta: Cta };
const WINDOW = { hook: 'bottom', prompt: 'full', question: 'full', steps: 'bottom', looks: 'bottom', catch: 'circle', cta: 'full' };
const CAPTION_Y = { hook: 1180, prompt: 1080, question: 1180, steps: 1180, looks: 1180, catch: 330, cta: 1160 };
const BEHIND = ['catch']; // these cover the screen, so the speaker sits on top of them

const sounds = (b, fps) => { // [frame inside the beat, file, volume]
  const len = (b.to - b.from) * fps;
  return { hook: [[3, 'hit', .9], [34, 'whoosh', .5]], prompt: [[0, 'whoosh', .6], ...[...b.prompt || ''].map((_, i) => [12 + Math.round((i + 1) * 2.4), 'tick', .35])], question: [[0, 'whoosh', .4], [24, 'boing', .6]], steps: [0, 1, 2].map(i => [Math.round(i * len / 3) + 2, 'pop', .7]),
    looks: [[24, 'whoosh', .5], ...LOOKS_AT.map(a => [a, 'pop', .7])], catch: [[2, 'whoosh', .6], [36, 'tick', .6]], cta: [[4, 'whoosh', .4], [21, 'tick', .5], [26, 'tick', .5], [31, 'tick', .5], [46, 'pop', .8]] }[b.type] || [];
};

export const Reel = ({ video, beats, captions }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), [wait] = useState(() => delayRender('fonts'));
  useEffect(() => { Promise.all([500, 800, 900].map(w => document.fonts.load(`${w} 40px Heebo`, 'אבג abc 123'))).then(() => continueRender(wait)); }, [wait]);
  const i = Math.max(0, beats.findLastIndex(b => f >= Math.round(b.from * fps))), b = beats[i], start = Math.round(b.from * fps), k = i ? spring({ frame: f - start, fps, config: { damping: 18, stiffness: 150, mass: .7 } }) : 1;
  const to = RECT[WINDOW[b.type]], from = i ? RECT[WINDOW[beats[i - 1].type]] : to, full = WINDOW[b.type] === 'full', rect = full ? to : to.map((v, j) => from[j] + (v - from[j]) * k); // back to the speaker is a hard cut with a small punch-in
  const len = (b.to - b.from) * fps, zoom = (b.type === 'question' ? 1.22 : 1) + .05 * (f - start) / len + (full && i ? .1 * (1 - k) : 0);
  const speaker = <Speaker video={video} rect={rect} zoom={zoom} />, behind = BEHIND.includes(b.type);
  const graphic = beats.map((q, n) => { const P = PART[q.type], s = Math.round(q.from * fps), l = Math.round(q.to * fps) - s; return <Sequence key={n} from={s} durationInFrames={l}><P beat={q} len={l} /></Sequence>; });
  return (
    <AbsoluteFill style={{ background: C.ink, fontFamily: 'Heebo' }}>
      {!behind && speaker}
      {full && <AbsoluteFill style={{ background: 'linear-gradient(transparent 45%, rgba(0,0,0,.55) 72%)' }} />}
      {graphic}
      {behind && speaker}
      <Captions lines={captions} y={CAPTION_Y[b.type]} />
      {beats.flatMap((q, n) => sounds(q, fps).map(([at, name, v], j) => <Sequence key={`${n}-${j}`} from={Math.round(q.from * fps) + at} durationInFrames={24}><Audio src={staticFile(`sfx/${name}.wav`)} volume={v} /></Sequence>))}
    </AbsoluteFill>
  );
};
