import React from 'react';
import {
  AbsoluteFill, Img, OffthreadVideo, interpolate, random, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing,
} from 'remotion';
import manifest from './manifest.json';

export const FPS = 30;
export const s = (sec: number) => Math.round(sec * FPS);

export const GOLD = '#F2C14E';
export const GOLD_DARK = '#B07D1E';
export const GOLD_GRAD = 'linear-gradient(180deg,#FFF1B8 0%,#F6CF5E 38%,#D89A22 70%,#9C6510 100%)';
export const INK = '#0A0A0B';

export const fontCss = `
@font-face{font-family:'Montserrat';src:url('${staticFile('fonts/Montserrat[wght].ttf')}');font-weight:100 900;}
@font-face{font-family:'Montserrat';font-style:italic;src:url('${staticFile('fonts/Montserrat-Italic[wght].ttf')}');font-weight:100 900;}
@font-face{font-family:'Anton';src:url('${staticFile('fonts/Anton-Regular.ttf')}');}
@font-face{font-family:'Bebas';src:url('${staticFile('fonts/BebasNeue-Regular.ttf')}');}
@font-face{font-family:'VT323';src:url('${staticFile('fonts/VT323-Regular.ttf')}');}
@font-face{font-family:'Cinzel';src:url('${staticFile('fonts/Cinzel[wght].ttf')}');font-weight:400 900;}
`;

type Entry = {path: string; kind: string; duration: number | null; width: number | null; height: number | null};
const M = manifest as Entry[];

/** Primeiro arquivo cujo caminho (sem extensão) começa com o prefixo, ex.: 'media/joao/joao_sino' */
export const findMedia = (prefix: string): Entry | undefined => {
  const p = prefix.toLowerCase();
  return M.find((e) => e.path.toLowerCase().replace(/\.[^.]+$/, '') === p) ||
    M.find((e) => e.path.toLowerCase().startsWith(p));
};
/** Todas as imagens de uma pasta, ex.: 'media/caio/' */
export const imagesIn = (folder: string, exclude: string[] = []): Entry[] =>
  M.filter((e) => e.kind === 'image' && e.path.toLowerCase().startsWith(folder.toLowerCase()) &&
    !exclude.some((x) => e.path.toLowerCase().includes(x)));

export const Placeholder: React.FC<{label: string; hint?: string; style?: React.CSSProperties}> = ({label, hint, style}) => {
  const f = useCurrentFrame();
  return (
    <div style={{
      position: 'absolute', inset: 0, border: `6px dashed ${GOLD}`, borderRadius: 24,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      background: 'repeating-linear-gradient(45deg,#141414 0 30px,#1b1b1b 30px 60px)', ...style,
    }}>
      <div style={{fontFamily: 'Montserrat', fontWeight: 800, color: GOLD, fontSize: 38, letterSpacing: 6, opacity: 0.6 + 0.4 * Math.sin(f / 6)}}>
        ESPAÇO RESERVADO
      </div>
      <div style={{fontFamily: 'Montserrat', fontWeight: 600, color: '#fff', fontSize: 30, marginTop: 14, textAlign: 'center', padding: '0 30px'}}>{label}</div>
      {hint ? <div style={{fontFamily: 'Montserrat', color: '#aaa', fontSize: 22, marginTop: 10}}>{hint}</div> : null}
    </div>
  );
};

/** Vídeo com fundo desfocado, ou placeholder se não existir */
export const VideoSlot: React.FC<{prefix: string; label: string; startFrom?: number; volume?: number; fit?: 'contain' | 'cover'}> = ({prefix, label, startFrom = 0, volume = 1, fit = 'contain'}) => {
  const e = findMedia(prefix);
  if (!e || e.kind !== 'video') return <AbsoluteFill style={{padding: 80}}><div style={{position: 'relative', flex: 1}}><Placeholder label={label} /></div></AbsoluteFill>;
  const src = staticFile(e.path);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {fit === 'contain' ? (
        <AbsoluteFill style={{filter: 'blur(40px) brightness(0.45)', transform: 'scale(1.2)'}}>
          <OffthreadVideo src={src} startFrom={s(startFrom)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill>
        <OffthreadVideo src={src} startFrom={s(startFrom)} volume={volume} style={{width: '100%', height: '100%', objectFit: fit}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Foto com Ken Burns; placeholder se não houver */
export const Photo: React.FC<{src?: string; label?: string; zoom?: [number, number]; dur: number; style?: React.CSSProperties; fit?: 'cover' | 'contain'}> = ({src, label = 'foto', zoom = [1.05, 1.18], dur, style, fit = 'cover'}) => {
  const f = useCurrentFrame();
  const sc = interpolate(f, [0, dur], zoom, {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', overflow: 'hidden', borderRadius: 18, background: '#111', ...style}}>
      {src ? <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: fit, transform: `scale(${sc})`}} />
        : <Placeholder label={label} />}
    </div>
  );
};

export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.08}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity}}>
      <svg width="100%" height="100%">
        <filter id={`n${f % 6}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 6} /></filter>
        <rect width="100%" height="100%" filter={`url(#n${f % 6})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.75}) => (
  <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 100%)`}} />
);

export const GoldRain: React.FC<{count?: number; seed?: string; opacity?: number}> = ({count = 140, seed = 'g', opacity = 1}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity}}>
      {new Array(count).fill(0).map((_, i) => {
        const x = random(`${seed}x${i}`) * width;
        const sp = 14 + random(`${seed}s${i}`) * 26;
        const len = 30 + random(`${seed}l${i}`) * 70;
        const off = random(`${seed}o${i}`) * (height + 200);
        const y = ((f * sp + off) % (height + 300)) - 200;
        const w = 3 + random(`${seed}w${i}`) * 5;
        const confetti = i % 4 === 0;
        return confetti ? (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: 14, height: 22, background: GOLD_GRAD,
            transform: `rotate(${f * (5 + i % 7) + i * 40}deg) scaleX(${Math.cos((f + i * 9) / 5)})`, borderRadius: 2}} />
        ) : (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: w, height: len, borderRadius: w,
            background: 'linear-gradient(180deg,rgba(255,236,160,0),#FFD96A 70%,#FFF4C9)', boxShadow: '0 0 8px rgba(255,210,90,.6)'}} />
        );
      })}
    </AbsoluteFill>
  );
};

/** Texto que entra com mola */
export const Pop: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties; from?: number; y?: number}> = ({delay = 0, children, style, from = 0.6, y = 40}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - delay, fps, config: {damping: 12, stiffness: 140}});
  return <div style={{opacity: interpolate(f - delay, [0, 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), transform: `translateY(${(1 - p) * y}px) scale(${from + (1 - from) * p})`, ...style}}>{children}</div>;
};

/** Texto que surge devagar (suspense) */
export const Fade: React.FC<{delay?: number; dur?: number; out?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({delay = 0, dur = 20, out, children, style}) => {
  const f = useCurrentFrame();
  let o = interpolate(f - delay, [0, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  if (out !== undefined) o *= interpolate(f, [out, out + 12], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const blur = interpolate(f - delay, [0, dur], [12, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{opacity: o, filter: `blur(${blur}px)`, ...style}}>{children}</div>;
};

export const Typewriter: React.FC<{text: string; delay?: number; cps?: number; style?: React.CSSProperties; cursor?: boolean}> = ({text, delay = 0, cps = 24, style, cursor = true}) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.floor(((f - delay) / FPS) * cps));
  const shown = text.slice(0, n);
  return <div style={{whiteSpace: 'pre-wrap', ...style}}>{shown}{cursor && n < text.length + 20 && Math.floor(f / 8) % 2 === 0 ? '▌' : ''}</div>;
};

export const shake = (f: number, start: number, len = 10, amp = 18) => {
  const k = f - start;
  if (k < 0 || k > len) return 'translate(0,0)';
  const a = amp * (1 - k / len);
  return `translate(${(random(`sx${f}`) - 0.5) * 2 * a}px, ${(random(`sy${f}`) - 0.5) * 2 * a}px)`;
};

export const GoldText: React.FC<{children: React.ReactNode; size: number; font?: string; style?: React.CSSProperties}> = ({children, size, font = 'Anton', style}) => (
  <div style={{fontFamily: font, fontSize: size, lineHeight: 1, background: GOLD_GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
    filter: 'drop-shadow(0 6px 0 #5a3a05) drop-shadow(0 0 30px rgba(255,200,80,.45))', ...style}}>{children}</div>
);
