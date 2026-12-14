import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {
  Fade, GOLD, GOLD_GRAD, GoldRain, GoldText, Grain, INK, Photo, Placeholder, Pop, Typewriter, VideoSlot, Vignette,
  findMedia, imagesIn, s, shake,
} from './lib';

const W: React.CSSProperties = {fontFamily: 'Montserrat', color: '#fff'};
const center: React.CSSProperties = {display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center'};

/* ------------------------------------------------------------------ ATO 1: SUSPENSE */

export const SuspenseText: React.FC<{lines: {t: string; size?: number; weight?: number; delay: number; color?: string; italic?: boolean}[]; dur: number}> = ({lines, dur}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur], [1, 1.06]);
  return (
    <AbsoluteFill style={{background: INK, ...center}}>
      <div style={{transform: `scale(${z})`, ...center, gap: 26, padding: '0 160px'}}>
        {lines.map((l, i) => (
          <Fade key={i} delay={l.delay} dur={22} out={dur - 12}>
            <div style={{...W, fontSize: l.size ?? 64, fontWeight: l.weight ?? 500, color: l.color ?? '#e9e9e9', fontStyle: l.italic ? 'italic' : 'normal', letterSpacing: (l.size ?? 64) < 50 ? 8 : 1}}>{l.t}</div>
          </Fade>
        ))}
      </div>
      <Vignette strength={0.9} />
      <Grain opacity={0.12} />
    </AbsoluteFill>
  );
};

export const FlashWords: React.FC<{words: string[]; per: number}> = ({words, per}) => {
  const f = useCurrentFrame();
  const i = Math.min(words.length - 1, Math.floor(f / per));
  const k = f - i * per;
  const glitch = k < 3;
  const sc = interpolate(k, [0, per], [1.25, 1]);
  return (
    <AbsoluteFill style={{background: INK, ...center}}>
      <div style={{position: 'absolute', top: 70, ...W, fontSize: 26, letterSpacing: 10, color: '#777', fontWeight: 600}}>8 SEMANAS DE</div>
      <div style={{position: 'relative', transform: `scale(${sc})`}}>
        {glitch ? <div style={{position: 'absolute', inset: 0, ...W, fontFamily: 'Anton', fontSize: 170, color: '#00e5ff', transform: 'translate(-10px,4px)', opacity: 0.7}}>{words[i]}</div> : null}
        {glitch ? <div style={{position: 'absolute', inset: 0, ...W, fontFamily: 'Anton', fontSize: 170, color: '#ff2e63', transform: 'translate(10px,-4px)', opacity: 0.7}}>{words[i]}</div> : null}
        <div style={{position: 'relative', ...W, fontFamily: 'Anton', fontSize: 170, letterSpacing: 4}}>{words[i]}</div>
      </div>
      <div style={{position: 'absolute', bottom: 80, display: 'flex', gap: 14}}>
        {words.map((_, j) => <div key={j} style={{width: 40, height: 6, borderRadius: 3, background: j <= i ? GOLD : '#333'}} />)}
      </div>
      <Vignette /><Grain opacity={0.12} />
    </AbsoluteFill>
  );
};

export const BigQuestion: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur], [1.0, 1.12]);
  const flicker = f < 8 ? (f % 2 ? 0.2 : 1) : 1;
  return (
    <AbsoluteFill style={{background: INK, ...center}}>
      <div style={{transform: `scale(${z}) ${shake(f, 0, 12, 22)}`, opacity: flicker, ...center}}>
        <div style={{...W, fontSize: 52, fontWeight: 500, color: '#bbb', marginBottom: 20}}>Será que as expectativas</div>
        <div style={{...W, fontFamily: 'Anton', fontSize: 190, letterSpacing: 2, textShadow: '0 0 40px rgba(255,255,255,.25)'}}>FORAM SUPERADAS?</div>
      </div>
      <Vignette strength={0.95} /><Grain opacity={0.15} />
    </AbsoluteFill>
  );
};

export type FbCap = {from: number; to: number; text: string; hl?: boolean};

export const Feedback: React.FC<{prefix: string; n: number; label: string; startFrom?: number; dur: number; caps?: FbCap[]; who?: string; when?: string}> = ({prefix, n, label, startFrom, dur, caps, who, when}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = findMedia(prefix);
  const fade = interpolate(f, [dur - 3, dur], [0, 1], {extrapolateLeft: 'clamp'});
  if (e && e.kind === 'video' && caps) {
    const src = staticFile(e.path);
    const cap = caps.find((c) => f >= s(c.from) && f < s(c.to));
    const capIn = cap ? spring({frame: f - s(cap.from), fps, config: {damping: 14, stiffness: 180}}) : 0;
    const cardIn = spring({frame: f, fps, config: {damping: 18, stiffness: 90}});
    const zoom = interpolate(f, [0, dur], [1, 1.06]);
    return (
      <AbsoluteFill style={{background: '#000'}}>
        <AbsoluteFill style={{filter: 'blur(50px) brightness(0.35) saturate(1.2)', transform: 'scale(1.3)'}}>
          <OffthreadVideo src={src} startFrom={s(startFrom ?? 0)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
        <div style={{position: 'absolute', left: 150, top: 95, width: 712, height: 800, borderRadius: 22, overflow: 'hidden',
          border: `5px solid ${GOLD}`, boxShadow: '0 30px 90px rgba(0,0,0,.8), 0 0 60px rgba(242,193,78,.25)',
          opacity: cardIn, transform: `translateY(${(1 - cardIn) * 60}px) scale(${0.94 + 0.06 * cardIn})`}}>
          <OffthreadVideo src={src} startFrom={s(startFrom ?? 0)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`}} />
        </div>
        <div style={{position: 'absolute', left: 960, top: 150, width: 860, opacity: interpolate(f, [6, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
          <div style={{background: GOLD, color: INK, ...W, fontWeight: 800, fontSize: 24, padding: '6px 14px', letterSpacing: 4, display: 'inline-block'}}>FEEDBACK DA CLIENTE · {String(n).padStart(2, '0')}</div>
          {who ? <div style={{...W, fontWeight: 800, fontSize: 46, marginTop: 18}}>{who}</div> : null}
          {when ? <div style={{...W, fontWeight: 500, fontSize: 26, marginTop: 6, color: '#bbb'}}>{when}</div> : null}
        </div>
        {cap ? <div style={{position: 'absolute', left: 960, top: 420, width: 860, opacity: capIn, transform: `translateY(${(1 - capIn) * 24}px)`}}>
          <div style={{fontFamily: cap.hl ? 'Anton' : 'Montserrat', fontWeight: cap.hl ? 400 : 700, fontSize: cap.hl ? 92 : 56, lineHeight: 1.15,
            color: cap.hl ? GOLD : '#fff', textShadow: '0 4px 24px rgba(0,0,0,.9)', letterSpacing: cap.hl ? 1 : 0}}>
            {cap.hl ? cap.text : <>&ldquo;{cap.text}&rdquo;</>}
          </div>
        </div> : null}
        <div style={{position: 'absolute', right: 70, top: 60, ...W, fontWeight: 700, fontSize: 24, color: '#ff4040', opacity: Math.floor(f / 15) % 2 ? 1 : 0.2}}>● REC</div>
        <Vignette strength={0.6} /><Grain opacity={0.06} />
        <div style={{position: 'absolute', inset: 0, opacity: fade, background: '#000'}} />
      </AbsoluteFill>
    );
  }
  const bar = interpolate(f, [0, 10], [0, 90], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <VideoSlot prefix={prefix} label={label} startFrom={startFrom} />
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: bar, background: '#000'}} />
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: bar, background: '#000'}} />
      <div style={{position: 'absolute', left: 70, bottom: 130, opacity: interpolate(f, [8, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
        <div style={{background: GOLD, color: INK, ...W, fontWeight: 800, fontSize: 22, padding: '6px 14px', letterSpacing: 4, display: 'inline-block'}}>FEEDBACK DAS CLIENTES · {String(n).padStart(2, '0')}</div>
        <div style={{...W, fontWeight: 700, fontSize: 34, marginTop: 8, textShadow: '0 2px 10px #000'}}>Fundadoras da WEEK</div>
      </div>
      <div style={{position: 'absolute', right: 70, top: 120, ...W, fontWeight: 700, fontSize: 24, color: '#ff4040', opacity: Math.floor(f / 15) % 2 ? 1 : 0.2}}>● REC</div>
      <Grain opacity={0.06} />
      <div style={{position: 'absolute', inset: 0, opacity: fade, background: '#000'}} />
    </AbsoluteFill>
  );
};


/** Depoimento só em áudio (gravações do Fathom sem vídeo): onda animada + legenda */
export const AudioFeedback: React.FC<{src: string; env: number[]; n: number; when: string; context?: string; caps: FbCap[]; dur: number}> = ({src, env, n, when, context, caps, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cap = caps.find((c) => f >= s(c.from) && f < s(c.to));
  const capIn = cap ? spring({frame: f - s(cap.from), fps, config: {damping: 14, stiffness: 180}}) : 0;
  const lvl = env[Math.min(env.length - 1, f)] ?? 0;
  const bars = 56;
  const fade = interpolate(f, [dur - 4, dur], [0, 1], {extrapolateLeft: 'clamp'});
  const inn = interpolate(f, [0, 10], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #1c1608 0%, #050505 70%)'}}>
      <Audio src={staticFile(src)} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', opacity: inn}}>
        <div style={{display: 'inline-block', background: GOLD, color: INK, ...W, fontWeight: 800, fontSize: 24, padding: '6px 14px', letterSpacing: 4}}>FEEDBACK DAS CLIENTES · {String(n).padStart(2, '0')}</div>
        <div style={{...W, fontWeight: 700, fontSize: 40, marginTop: 16}}>Áudio da reunião · {when}</div>
        {context ? <div style={{...W, fontWeight: 500, fontSize: 26, marginTop: 6, color: '#aaa'}}>{context}</div> : null}
      </div>
      <div style={{position: 'absolute', left: 260, right: 260, top: 330, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: inn}}>
        {Array.from({length: bars}).map((_, i) => {
          const k = env[Math.max(0, Math.min(env.length - 1, f - Math.abs(i - bars / 2)))] ?? 0;
          const wob = 0.55 + 0.45 * Math.sin(i * 1.7 + f * 0.35);
          const h = 8 + 200 * k * wob;
          return <div key={i} style={{width: 14, height: h, borderRadius: 7, background: GOLD_GRAD, boxShadow: `0 0 ${10 + 30 * lvl}px rgba(242,193,78,.45)`}} />;
        })}
      </div>
      <div style={{position: 'absolute', left: 260, top: 590, display: 'flex', alignItems: 'center', gap: 14, opacity: inn}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: '#ff4040', opacity: Math.floor(f / 15) % 2 ? 1 : 0.25}} />
        <div style={{...W, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: '#ccc'}}>GRAVAÇÃO DO FATHOM · SÓ ÁUDIO</div>
      </div>
      {cap ? <div style={{position: 'absolute', left: 160, right: 160, top: 680, textAlign: 'center', opacity: capIn, transform: `translateY(${(1 - capIn) * 24}px)`}}>
        <div style={{fontFamily: cap.hl ? 'Anton' : 'Montserrat', fontWeight: cap.hl ? 400 : 700, fontSize: cap.hl ? 104 : 60, lineHeight: 1.15,
          color: cap.hl ? GOLD : '#fff', textShadow: '0 4px 24px rgba(0,0,0,.9)'}}>
          {cap.hl ? cap.text : <>&ldquo;{cap.text}&rdquo;</>}
        </div>
      </div> : null}
      <Vignette strength={0.7} /><Grain opacity={0.08} />
      <div style={{position: 'absolute', inset: 0, opacity: fade, background: '#000'}} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ ATO 2: VIRADA */

export const PoisE: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#111', ...center}}>
      <Pop><div style={{...W, fontSize: 70, fontWeight: 600, color: '#ddd'}}>Pois é.</div></Pop>
      <Pop delay={18}><div style={{...W, fontFamily: 'Anton', fontSize: 210, transform: shake(f, 18, 10, 26)}}>ELAS <span style={{color: GOLD}}>AMARAM.</span></div></Pop>
      <Grain opacity={0.1} />
    </AbsoluteFill>
  );
};

export const GoldenTitle: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - 6, fps, config: {damping: 9, stiffness: 90}});
  const rays = f * 0.4;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #3a2600 0%, #0a0700 70%)', ...center}}>
      <AbsoluteFill style={{background: `repeating-conic-gradient(from ${rays}deg at 50% 45%, rgba(255,200,80,.10) 0deg 8deg, rgba(0,0,0,0) 8deg 20deg)`}} />
      <GoldRain count={160} seed="t" />
      <Pop delay={0}><div style={{...W, fontWeight: 700, fontSize: 34, letterSpacing: 14, color: '#f3dca0'}}>PROGRAMA TRAINEE 26.2 APRESENTA</div></Pop>
      <div style={{transform: `scale(${0.3 + 0.7 * p})`, marginTop: 10}}>
        <GoldText size={250}>GOLDEN SHOWER</GoldText>
      </div>
      <Fade delay={40} dur={18}>
        <div style={{...W, fontSize: 40, fontWeight: 500, marginTop: 34, color: '#fff7dc'}}>
          O único projeto que deixou a banca encharcada<span style={{opacity: interpolate(f, [70, 85], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>... <b style={{color: GOLD}}>de resultado.</b></span>
        </div>
      </Fade>
      <Vignette strength={0.6} />
      <AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [0, 6], [0.9, 0], {extrapolateRight: 'clamp'})}} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ ATO 3: OUTROS GRUPOS */

export const Enquanto: React.FC = () => (
  <AbsoluteFill style={{background: '#f4efe6', ...center}}>
    <Pop><div style={{...W, color: '#111', fontSize: 46, fontWeight: 600}}>Enquanto isso,</div></Pop>
    <Pop delay={10}><div style={{...W, color: '#111', fontFamily: 'Anton', fontSize: 150}}>NOS OUTROS GRUPOS...</div></Pop>
  </AbsoluteFill>
);

export const Ocorrencia: React.FC<{n: number; group: string; lines: string[]; stamp: string; stampColor?: string; dur: number; extra?: React.ReactNode}> = ({n, group, lines, stamp, stampColor = '#c0151d', dur, extra}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const stampAt = dur - s(1.9);
  const sp = spring({frame: f - stampAt, fps, config: {damping: 10, stiffness: 220}});
  const slide = spring({frame: f, fps, config: {damping: 16}});
  return (
    <AbsoluteFill style={{background: '#2b2b2b', ...center}}>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg,#2a2a2a 0 4px,#262626 4px 9px)'}} />
      <div style={{position: 'relative', width: 1380, height: 820, background: '#f6f1e3', borderRadius: 6, boxShadow: '0 30px 80px rgba(0,0,0,.6)',
        transform: `translateY(${(1 - slide) * 900}px) rotate(${-1.2 + (1 - slide) * 8}deg) ${shake(f, stampAt, 8, 14)}`, padding: '60px 80px', boxSizing: 'border-box', textAlign: 'left'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '3px solid #222', paddingBottom: 16}}>
          <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 28, letterSpacing: 4, color: '#222'}}>BOLETIM DE OCORRÊNCIA</div>
          <div style={{fontFamily: 'VT323', fontSize: 38, color: '#444'}}>Nº 26.2/0{n}</div>
        </div>
        <div style={{fontFamily: 'Montserrat', fontWeight: 600, fontSize: 24, color: '#666', marginTop: 34, letterSpacing: 3}}>GRUPO INVESTIGADO</div>
        <div style={{fontFamily: 'Anton', fontSize: 120, color: '#111', lineHeight: 1.05}}>{group.toUpperCase()}</div>
        <div style={{fontFamily: 'Montserrat', fontWeight: 600, fontSize: 24, color: '#666', marginTop: 26, letterSpacing: 3}}>DESCRIÇÃO DOS FATOS</div>
        {lines.map((l, i) => (
          <div key={i} style={{fontFamily: 'Montserrat', fontWeight: 500, fontSize: 44, color: '#1a1a1a', marginTop: 12, opacity: interpolate(f, [s(0.6 + i * 1.0), s(0.9 + i * 1.0)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>{l}</div>
        ))}
        {extra}
        <div style={{position: 'absolute', right: 70, bottom: 70, transform: `rotate(-14deg) scale(${f < stampAt ? 0 : 2.2 - 1.2 * sp})`, opacity: f < stampAt ? 0 : 0.92,
          border: `8px solid ${stampColor}`, color: stampColor, fontFamily: 'Anton', fontSize: 70, padding: '6px 28px', borderRadius: 10, letterSpacing: 3, mixBlendMode: 'multiply'}}>{stamp}</div>
      </div>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

export const LoadingDots: React.FC = () => {
  const f = useCurrentFrame();
  return <div style={{fontFamily: 'Montserrat', fontWeight: 700, fontSize: 30, color: '#b07d1e', marginTop: 20}}>Carregando entrega{'.'.repeat(1 + Math.floor(f / 8) % 3)} {Math.min(99, Math.floor(f / 3) % 100)}%</div>;
};

export const GoldenOcorrencia: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #4a3200, #0c0800 75%)', ...center}}>
      <AbsoluteFill style={{background: `repeating-conic-gradient(from ${f * 0.5}deg at 50% 40%, rgba(255,210,100,.12) 0deg 6deg, rgba(0,0,0,0) 6deg 18deg)`}} />
      <GoldRain count={90} seed="o" opacity={0.8} />
      <Pop><div style={{...W, fontWeight: 700, fontSize: 28, letterSpacing: 10, color: '#f3dca0'}}>BOLETIM DE OCORRÊNCIA Nº 26.2/06</div></Pop>
      <Pop delay={6}><GoldText size={190} style={{marginTop: 20}}>GOLDEN SHOWER</GoldText></Pop>
      <Fade delay={30}><div style={{...W, fontSize: 46, fontWeight: 600, marginTop: 40}}>Ocorrências registradas: <span style={{color: GOLD}}>nenhuma.</span></div></Fade>
      <Fade delay={70}><div style={{...W, fontSize: 64, fontWeight: 800, marginTop: 26}}>Esse dispensa piada. Só respeito.</div></Fade>
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

export const Podium: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const col = (h: number, delay: number) => spring({frame: f - delay, fps, config: {damping: 14}}) * h;
  const Block: React.FC<{h: number; delay: number; pos: string; label: React.ReactNode; gold?: boolean}> = ({h, delay, pos, label, gold}) => (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 460}}>
      <div style={{minHeight: 150, display: 'flex', alignItems: 'flex-end', marginBottom: 16, opacity: interpolate(f, [delay + 10, delay + 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>{label}</div>
      <div style={{width: 420, height: col(h, delay), background: gold ? GOLD_GRAD : '#3a3a3a', borderRadius: '12px 12px 0 0', display: 'flex', justifyContent: 'center', paddingTop: 20, boxSizing: 'border-box'}}>
        <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 100, color: gold ? '#3b2600' : '#888'}}>{pos}</div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{background: INK, ...center, justifyContent: 'flex-end'}}>
      <div style={{position: 'absolute', top: 70, ...W, fontFamily: 'Anton', fontSize: 80}}>RANKING OFICIAL<span style={{color: '#666', fontSize: 34, fontFamily: 'Montserrat', fontWeight: 500}}>  (fonte: confia)</span></div>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 20}}>
        <Block h={360} delay={s(2.2)} pos="2º" label={<div style={{...W, fontSize: 54, fontWeight: 700, color: '#888', fontStyle: 'italic'}}>ninguém</div>} />
        <Block h={560} delay={s(0.4)} pos="1º" gold label={<GoldText size={84}>GOLDEN SHOWER</GoldText>} />
        <Block h={220} delay={s(3.6)} pos="3º" label={<div style={{...W, fontSize: 38, fontWeight: 600, color: '#aaa', textAlign: 'center'}}>os outros 5<br />dividindo</div>} />
      </div>
      <GoldRain count={40} seed="p" opacity={interpolate(f, [s(0.4), s(1)], [0, 0.7], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ ATO 4: EQUIPE */

export const TeamIntro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#0b0b10', ...center}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 120%, rgba(242,193,78,.35), rgba(0,0,0,0) 60%)'}} />
      <Pop><div style={{...W, fontWeight: 700, fontSize: 34, letterSpacing: 12, color: '#aaa'}}>NO CORNER DOURADO</div></Pop>
      <Pop delay={12}><div style={{...W, fontFamily: 'Anton', fontSize: 170, transform: shake(f, 12, 10, 20)}}>A EQUIPE</div></Pop>
      <Fade delay={34}><div style={{...W, fontSize: 36, fontWeight: 500, color: '#ddd'}}>Os responsáveis por essa obra-prima</div></Fade>
      <Grain opacity={0.08} />
    </AbsoluteFill>
  );
};

const NameTag: React.FC<{name: string; sub: string; color: string; delay?: number}> = ({name, sub, color, delay = 0}) => (
  <Pop delay={delay} from={0.4}>
    <div style={{fontFamily: 'Anton', fontSize: 150, color: '#fff', lineHeight: 0.95, textShadow: `0 0 30px ${color}`}}>{name}</div>
    <div style={{fontFamily: 'Montserrat', fontWeight: 700, fontSize: 30, color, letterSpacing: 6, marginTop: 8}}>{sub}</div>
  </Pop>
);

const StatBar: React.FC<{label: string; value: number; max?: string; delay: number; color: string}> = ({label, value, max, delay, color}) => {
  const f = useCurrentFrame();
  const w = interpolate(f - delay, [0, 18], [0, value], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <div style={{marginTop: 18, opacity: f > delay ? 1 : 0}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Montserrat', fontWeight: 700, color: '#fff', fontSize: 26}}><span>{label}</span><span style={{color}}>{max ?? `${Math.round(w)}%`}</span></div>
      <div style={{height: 14, background: '#2a2a2a', borderRadius: 7, marginTop: 6, overflow: 'hidden'}}><div style={{height: '100%', width: `${Math.min(w, 100)}%`, background: color}} /></div>
    </div>
  );
};

/** Carrossel de fotos de uma pasta: troca a cada `per` frames */
const PhotoStack: React.FC<{folder: string; per: number; label: string; style: React.CSSProperties; exclude?: string[]; flash?: boolean; offset?: number}> = ({folder, per, label, style, exclude, flash, offset = 0}) => {
  const f = useCurrentFrame();
  const imgs = imagesIn(folder, exclude);
  if (!imgs.length) return <div style={{position: 'absolute', ...style}}><Placeholder label={label} /></div>;
  const i = (Math.floor(f / per) + offset) % imgs.length;
  const k = f % per;
  return (
    <div style={{position: 'absolute', overflow: 'hidden', borderRadius: 18, ...style}}>
      {(imgs[i].width || 1) > (imgs[i].height || 1) ? (<>
        <Img src={staticFile(imgs[i].path)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(30px) brightness(0.5)', transform: 'scale(1.2)'}} />
        <Img src={staticFile(imgs[i].path)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${1 + k / per * 0.05})`}} />
      </>) : <Img src={staticFile(imgs[i].path)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.04 + k / per * 0.1})`}} />}
      {flash ? <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: interpolate(k, [0, 4], [0.85, 0], {extrapolateRight: 'clamp'})}} /> : null}
    </div>
  );
};

export const Caio: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const strikes = [0, s(3.2), s(6.4)];
  const flash = strikes.reduce((a, st) => Math.max(a, f >= st && f < st + 6 ? (f - st) % 2 ? 0.2 : 1 : 0), 0);
  const bolt = (x: number, seed: string, at: number) => {
    if (f < at || f > at + 8) return null;
    let pts = `${x},0`; let cx = x;
    for (let y = 60; y <= 1080; y += 60) { cx += (random(`${seed}${y}`) - 0.5) * 140; pts += ` ${cx},${y}`; }
    return <polyline key={seed} points={pts} fill="none" stroke="#e8f6ff" strokeWidth={8} style={{filter: 'drop-shadow(0 0 18px #7fd4ff)'}} />;
  };
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 70% 40%, #0d2a4a, #03070f 70%)'}}>
      <PhotoStack folder="media/caio/" per={s(1.6)} label="caio_01.jpg ... caio_06.jpg" flash style={{left: 1000, top: 110, width: 780, height: 860, border: '6px solid #7fd4ff', boxShadow: '0 0 60px rgba(127,212,255,.5)'}} />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>{strikes.map((st, i) => bolt(300 + i * 500, `b${i}`, st))}</svg>
      <div style={{position: 'absolute', left: 120, top: 150, width: 820, transform: shake(f, 0, 12, 20)}}>
        <NameTag name="CAIO RAIO" sub="DIRETOR DO PROJETO · PESO RELÂMPAGO" color="#7fd4ff" />
        <StatBar label="Velocidade de resposta no WhatsApp" value={100} max="300.000 km/s" delay={s(1.4)} color="#7fd4ff" />
        <StatBar label="Voltagem por reunião" value={100} max="220V" delay={s(2.0)} color="#7fd4ff" />
        <Fade delay={s(3.4)}><div style={{fontFamily: 'Montserrat', fontWeight: 600, fontSize: 40, color: '#fff', marginTop: 46, lineHeight: 1.3}}>
          Raio não cai duas vezes no mesmo lugar.<br /><span style={{color: '#7fd4ff', fontWeight: 800}}>O Caio cai em todo lugar onde tem entrega atrasada.</span></div></Fade>
      </div>
      <AbsoluteFill style={{background: '#dff3ff', opacity: flash * 0.75, mixBlendMode: 'screen'}} />
      <Grain opacity={0.08} />
    </AbsoluteFill>
  );
};

export const CaioSensual: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <VideoSlot prefix="media/caio/caio_sensual" label="caio_sensual.mp4" />
      <div style={{position: 'absolute', left: 70, top: 380, width: 520, fontFamily: 'Anton', fontSize: 92, color: '#fff', lineHeight: 1, textShadow: '0 0 30px #7fd4ff', transform: shake(f, 0, 10, 16)}}>MODO<br /><span style={{color: '#7fd4ff'}}>220V</span><br />ATIVADO</div>
      <div style={{position: 'absolute', right: 70, top: 420, width: 480, textAlign: 'right', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 30, color: '#ffe600', letterSpacing: 3, opacity: Math.floor(f / 10) % 2 ? 1 : 0.35}}>ATENÇÃO<br /><span style={{color: '#fff', fontWeight: 600}}>conteúdo de alta voltagem</span></div>
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: interpolate(f, [dur - 3, dur], [0, 1], {extrapolateLeft: 'clamp'})}} />
    </AbsoluteFill>
  );
};

export const Chico: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const items = [
    {n: '1', t: 'Lara', c: '#ff5c8a'},
    {n: '2', t: 'Orelha', c: '#ffb347'},
    {n: '3', t: 'O projeto (talvez)', c: '#888'},
  ];
  const orelha = findMedia('media/chico/orelha');
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 30% 40%, #3b0f22, #0d0408 70%)'}}>
      {new Array(18).fill(0).map((_, i) => {
        const x = random(`hx${i}`) * 1920; const sp = 2 + random(`hs${i}`) * 3; const y = 1150 - ((f * sp + random(`hy${i}`) * 1300) % 1300);
        return <div key={i} style={{position: 'absolute', left: x, top: y, fontSize: 40 + random(`hz${i}`) * 50, color: '#ff5c8a', opacity: 0.35}}>♥</div>;
      })}
      <PhotoStack folder="media/chico/" exclude={['orelha']} per={s(2)} label="chico_01.jpg ... chico_06.jpg" style={{left: 120, top: 110, width: 720, height: 860, border: '6px solid #ff5c8a', boxShadow: '0 0 60px rgba(255,92,138,.4)'}} />
      <div style={{position: 'absolute', left: 940, top: 120, width: 880}}>
        <NameTag name="CHICO" sub="GERENTE DE PROJETO · ESPECIALISTA EM GESTÃO DE PESSOAS" color="#ff5c8a" />
        <Fade delay={s(1.4)}><div style={{fontFamily: 'Montserrat', fontSize: 36, color: '#fff', marginTop: 24, fontWeight: 500}}>Uma pessoa em especial: <b style={{color: '#ff5c8a'}}>a Lara.</b></div></Fade>
        <Fade delay={s(3.0)}><div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 26, color: '#aaa', letterSpacing: 6, marginTop: 40}}>RANKING DE PRIORIDADES</div></Fade>
        {items.map((it, i) => (
          <Pop key={i} delay={s(3.6 + i * 0.9)} y={0} from={0.7}>
            <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 14}}>
              <div style={{fontFamily: 'Anton', fontSize: 70, color: it.c, width: 60}}>{it.n}</div>
              <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 52, color: i === 2 ? '#777' : '#fff', textDecoration: i === 2 ? 'line-through' : 'none'}}>{it.t}</div>
              {i === 1 && orelha ? <Img src={staticFile(orelha.path)} style={{width: 96, height: 96, borderRadius: 48, objectFit: 'cover', objectPosition: '30% 70%', border: '4px solid #ffb347'}} /> : null}
            </div>
          </Pop>
        ))}
        <Fade delay={s(7.4)}><div style={{fontFamily: 'Montserrat', fontWeight: 600, fontSize: 32, color: '#fff', marginTop: 36, lineHeight: 1.35}}>
          Presidente honorário do <b style={{color: '#ffb347'}}>Justiça por Orelha</b>.<br />Já chorou mais pelo Orelha do que pela planilha financeira.</div></Fade>
      </div>
      <Grain opacity={0.08} />
    </AbsoluteFill>
  );
};

export const Davi: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const term = s(4.6);
  const sleeping = findMedia('media/davi/davi_dormindo');
  const pc = findMedia('media/davi/davi_computador');
  const cr7 = findMedia('media/davi/davi_cr7');
  if (f < term) {
    const code = '> sudo ./GOAT.exe --modo=SIUUU\n> carregando consultor.dll ......... OK\n> compilando plano_financeiro.py .... OK\n> injetando 7 bolas de ouro ......... OK\n> ACESSO CONCEDIDO';
    const pct = interpolate(f, [s(0.4), term - 6], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return (
      <AbsoluteFill style={{background: '#020a04', padding: 110}}>
        {new Array(40).fill(0).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: i * 48, top: ((f * (6 + (i % 5) * 3) + random(`m${i}`) * 1080) % 1200) - 120, fontFamily: 'VT323', fontSize: 30, color: '#0f4', opacity: 0.18, writingMode: 'vertical-rl'}}>
            {random(`c${i}${Math.floor(f / 6)}`).toString(2).slice(2, 16)}
          </div>
        ))}
        {pc ? <div style={{position: 'absolute', right: 110, top: 110, width: 420, height: 540, border: '3px solid #33ff66', overflow: 'hidden', boxShadow: '0 0 30px rgba(51,255,102,.35)'}}>
          <Img src={staticFile(pc.path)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(0.6) hue-rotate(60deg) contrast(1.1)'}} />
          <div style={{position: 'absolute', left: 10, top: 6, fontFamily: 'VT323', fontSize: 30, color: '#33ff66'}}>● CAM_01 · ALVO: DAVI</div>
        </div> : null}
        <Typewriter text={code} cps={46} style={{fontFamily: 'VT323', fontSize: 64, color: '#33ff66', lineHeight: 1.25, textShadow: '0 0 12px #0f4'}} />
        <div style={{position: 'absolute', left: 110, right: 110, bottom: 110, height: 40, border: '3px solid #33ff66'}}>
          <div style={{height: '100%', width: `${pct}%`, background: '#33ff66'}} />
        </div>
        <div style={{position: 'absolute', right: 110, bottom: 160, fontFamily: 'VT323', fontSize: 50, color: '#33ff66'}}>{Math.round(pct)}%</div>
      </AbsoluteFill>
    );
  }
  const k = f - term;
  const p = spring({frame: k, fps, config: {damping: 8, stiffness: 120}});
  const siuu = k < s(2.4);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #5a0a14, #0c0204 70%)'}}>
      <PhotoStack folder="media/davi/" exclude={['dormindo']} offset={1} per={s(1.5)} label="davi_01.jpg ... davi_04.jpg" style={{left: 1060, top: 110, width: 720, height: 860, border: `6px solid ${GOLD}`}} />
      {siuu ? (
        <AbsoluteFill style={{...center, background: '#000'}}>
          {cr7 ? <Img src={staticFile(cr7.path)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 20%', transform: `scale(${1.25 - 0.15 * p})`, filter: 'brightness(0.8)'}} /> : null}
          <div style={{fontFamily: 'Anton', fontSize: 330, color: '#fff', transform: `scale(${0.4 + 0.6 * p}) ${shake(f, term, 14, 30)}`, textShadow: '0 0 50px #ff2e3c'}}>SIUUU</div>
        </AbsoluteFill>
      ) : (
        <div style={{position: 'absolute', left: 120, top: 150, width: 880}}>
          <NameTag name="DAVI" sub="O GOAT · CR7 DA ESAG JR" color={GOLD} />
          <Fade delay={s(2.6)}><div style={{fontFamily: 'Montserrat', fontWeight: 600, fontSize: 38, color: '#fff', marginTop: 34, lineHeight: 1.35}}>
            Engenheiro de software, consultor<br />e <b style={{color: GOLD}}>dorminhoco profissional.</b></div></Fade>
          <Fade delay={s(4.2)}>
            <div style={{display: 'flex', gap: 26, alignItems: 'center', marginTop: 30}}>
              <div style={{position: 'relative', width: 300, height: 220}}>
                <Photo src={sleeping?.path} label="davi_dormindo.jpg" dur={s(4)} style={{inset: 0}} />
              </div>
              <div style={{fontFamily: 'Montserrat', fontWeight: 700, fontSize: 30, color: '#fff', lineHeight: 1.3}}>Rodou o modelo<br />financeiro enquanto<br />dormia. <span style={{color: '#9cf'}}>Zzz</span></div>
            </div>
          </Fade>
          <Fade delay={s(9.6)}><div style={{fontFamily: 'Montserrat', fontStyle: 'italic', fontWeight: 700, fontSize: 36, color: GOLD, marginTop: 30}}>"Posso não ser, mas na minha cabeça, eu sou o melhor."</div></Fade>
        </div>
      )}
      <Grain opacity={0.08} />
    </AbsoluteFill>
  );
};

export const JoaoQuestion: React.FC<{dur: number}> = ({dur}) => (
  <SuspenseText dur={dur} lines={[
    {t: 'E agora, a pergunta que parou a Esag Jr...', size: 50, weight: 500, delay: 4},
    {t: 'QUEM FOI O PRIMEIRO TRAINEE', size: 104, weight: 900, delay: s(2.4), color: '#fff'},
    {t: 'A BATER O SINO?', size: 104, weight: 900, delay: s(3.2), color: GOLD},
  ]} />
);

type Cap = {from: number; to: number; text: string; hl?: boolean};
export const FullVideo: React.FC<{prefix: string; label: string; tag?: string; dur: number; startFrom?: number; caps?: Cap[]; pop?: {at: number; text: string}; zoom?: {x: number; y: number; scale: number; in: [number, number]; out: [number, number]}}> = ({prefix, label, tag, dur, startFrom, caps = [], pop, zoom}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cap = caps.find((c) => f >= s(c.from) && f < s(c.to));
  const pz = pop ? spring({frame: f - s(pop.at), fps, config: {damping: 9, stiffness: 160}}) : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={zoom ? (() => {
        const zp = interpolate(f, [s(zoom.in[0]), s(zoom.in[1]), s(zoom.out[0]), s(zoom.out[1])], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
        const sc = 1 + (zoom.scale - 1) * zp;
        return {transformOrigin: '0 0', transform: `translate(${zp * 960 - zoom.x * sc + zoom.x * (1 - zp) * 1}px, ${zp * 540 - zoom.y * sc + zoom.y * (1 - zp) * 1}px) scale(${sc})`};
      })() : {}}>
        <VideoSlot prefix={prefix} label={label} startFrom={startFrom} />
      </AbsoluteFill>
      {cap ? <div style={{position: 'absolute', left: 0, right: 0, bottom: 90, textAlign: 'center'}}>
        <span style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: cap.hl ? 64 : 52, color: cap.hl ? '#ffe600' : '#fff', background: 'rgba(0,0,0,.72)', padding: '10px 26px', borderRadius: 10, boxDecorationBreak: 'clone', lineHeight: 1.5}}>{cap.text}</span>
      </div> : null}
      {pop && f >= s(pop.at) ? <AbsoluteFill style={{...center, justifyContent: 'flex-start', paddingTop: 40}}>
        <div style={{fontFamily: 'Anton', fontSize: 170, color: '#ffe600', WebkitTextStroke: '8px #000', transform: `rotate(-6deg) scale(${pz}) ${shake(f, s(pop.at), 10, 20)}`, textShadow: '0 10px 0 #000'}}>{pop.text}</div>
      </AbsoluteFill> : null}
      {tag ? <div style={{position: 'absolute', left: 60, top: 60, background: GOLD, color: INK, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 24, letterSpacing: 4, padding: '6px 14px'}}>{tag}</div> : null}
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: interpolate(f, [dur - 3, dur], [0, 1], {extrapolateLeft: 'clamp'})}} />
    </AbsoluteFill>
  );
};

export const Joao: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const vas = findMedia('media/joao/vaschopp');
  const jum = findMedia('media/joao/jumentus');
  const titles = [
    {t: 'Pai do Vaschopp.', at: s(2.2), img: vas, label: 'vaschopp.jpg'},
    {t: 'Pai do Jumentus.', at: s(4.0), img: jum, label: 'jumentus.jpg'},
    {t: 'E agora, pai do sino.', at: s(5.8)},
  ];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 60% 40%, #4a3200, #0b0700 72%)'}}>
      <AbsoluteFill style={{background: `repeating-conic-gradient(from ${f * 0.6}deg at 70% 45%, rgba(255,210,100,.10) 0deg 7deg, rgba(0,0,0,0) 7deg 19deg)`}} />
      <GoldRain count={70} seed="j" opacity={0.7} />
      <PhotoStack folder="media/joao/" exclude={['lula', 'vaschopp', 'jumentus']} per={s(1.8)} label="joao_01.jpg ... joao_06.jpg" style={{left: 1080, top: 110, width: 700, height: 860, border: `6px solid ${GOLD}`, boxShadow: '0 0 80px rgba(242,193,78,.5)'}} />
      <div style={{position: 'absolute', left: 120, top: 140, width: 900}}>
        <Pop from={0.3}><div style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 40, color: '#f3dca0', letterSpacing: 10}}>SUA MAJESTADE</div></Pop>
        <Pop delay={6} from={0.3}><GoldText size={170}>JOÃO BORGES</GoldText></Pop>
        {titles.map((t, i) => (
          <Pop key={i} delay={t.at} y={0} from={0.5}>
            <div style={{display: 'flex', alignItems: 'center', gap: 24, marginTop: 26}}>
              {t.label ? <div style={{position: 'relative', width: 120, height: 120, borderRadius: 60, overflow: 'hidden', border: `4px solid ${GOLD}`}}>
                {t.img ? <Img src={staticFile(t.img.path)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <div style={{width: '100%', height: '100%', background: '#222', color: GOLD, fontFamily: 'Montserrat', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>{t.label}</div>}
              </div> : <svg width={120} height={120} viewBox="0 0 24 24"><path fill={GOLD} d="M12 2a1.5 1.5 0 0 1 1.5 1.5v.6A6 6 0 0 1 18 10v4.5l2 2.5v1H4v-1l2-2.5V10a6 6 0 0 1 4.5-5.9v-.6A1.5 1.5 0 0 1 12 2Zm-2.5 17h5a2.5 2.5 0 0 1-5 0Z"/></svg>}
              <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 58, color: '#fff'}}>{t.t}</div>
            </div>
          </Pop>
        ))}
      </div>
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

export const LulaLaugh: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const imgs = imagesIn('media/joao/lula/');
  const per = s(1.2);
  const i = Math.floor(f / per);
  const k = f % per;
  const sc = 1 + (k / per) * (0.25 + i * 0.12);
  const rot = (i % 2 ? 1 : -1) * (2 + i);
  return (
    <AbsoluteFill style={{background: '#000', ...center}}>
      {imgs.length ? (
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
          <Img src={staticFile(imgs[i % imgs.length].path)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(40px) brightness(0.45)', transform: 'scale(1.2)'}} />
          <Img src={staticFile(imgs[i % imgs.length].path)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${1 + (k / per) * 0.08}) rotate(${(rot * k / per) * 0.4}deg)`}} />
        </div>
      ) : <div style={{position: 'absolute', inset: 80}}><Placeholder label="joao/lula/lula_01.jpg ... lula_04.jpg" hint="fotos do Lula rindo" /></div>}
      {['KKKKKK', 'KKKKKKK', 'KAKAKA', 'KKKKKKK'].map((t, j) => (
        <div key={j} style={{position: 'absolute', left: j % 2 ? 1420 : 80, top: 120 + j * 220, fontFamily: 'Anton', fontSize: 100, color: '#ffe600', WebkitTextStroke: '5px #000',
          opacity: f > j * s(0.9) ? 1 : 0, transform: `rotate(${(j % 2 ? 6 : -6)}deg) scale(${1 + 0.05 * Math.sin(f / 2 + j)})`}}>{t}</div>
      ))}
      <AbsoluteFill style={{background: '#fff', opacity: interpolate(k, [0, 3], [0.6, 0], {extrapolateRight: 'clamp'})}} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ ATO 5: FECHAMENTO */

const ENTREGAVEIS: [string, string][] = [
  ['entregavel_01', 'Análise de Mercado'],
  ['entregavel_04', 'Tendências do setor'],
  ['entregavel_05', 'PESTALD'],
  ['entregavel_06', 'TAM SAM SOM'],
  ['entregavel_03', 'Estudo de mercado interativo'],
  ['entregavel_07', 'Funil de mercado'],
  ['entregavel_02', 'Matriz CSD interativa'],
  ['entregavel_14', 'Matriz CSD: síntese'],
  ['entregavel_08', 'Curva de valor'],
  ['entregavel_09', 'Curva de valor: notas'],
  ['entregavel_10', 'Matriz ERAC'],
  ['entregavel_11', 'Matriz de Stakeholders'],
  ['entregavel_12', 'Stakeholders interativo'],
  ['entregavel_13', 'SWOT'],
  ['entregavel_16', 'Jornada do cliente (BPMN)'],
  ['entregavel_15', 'Plano Operacional'],
];

export const Montage: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const list = ENTREGAVEIS.map(([k, label]) => ({im: findMedia(`media/projeto/${k}`), label})).filter((x) => x.im);
  const per = Math.floor((dur - s(3.1)) / Math.max(1, list.length));
  const cur = Math.min(list.length - 1, Math.floor(f / per));
  const count = Math.min(list.length, Math.floor(f / per) + 1);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #10224a, ${INK} 75%)`}}>
      <GoldRain count={40} seed="m" opacity={0.35} />
      {list.map((x, i) => {
        const at = i * per; if (f < at || i < cur - 3) return null;
        const k = f - at; const r = (random(`r${i}`) - 0.5) * 10;
        const x0 = 330 + (random(`x${i}`) - 0.5) * 260; const y0 = 120 + (random(`y${i}`) - 0.5) * 70;
        const sp = interpolate(k, [0, 7], [1.5, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.6))});
        const op = interpolate(k, [0, 4], [0, 1], {extrapolateRight: 'clamp'});
        const dim = i < cur ? 0.55 : 1;
        return (
          <div key={i} style={{position: 'absolute', left: x0, top: y0, width: 1260, height: 788, background: '#fff', padding: 10, borderRadius: 10, opacity: op,
            boxShadow: '0 30px 70px rgba(0,0,0,.7)', transform: `rotate(${r}deg) scale(${sp})`, filter: `brightness(${dim})`}}>
            <Img src={staticFile(x.im!.path)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', borderRadius: 6}} />
          </div>
        );
      })}
      {list[cur] && f <= list.length * per ? <div key={cur} style={{position: 'absolute', left: 90, bottom: 70, background: GOLD, color: INK, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 40, padding: '10px 22px',
        transform: `translateX(${interpolate(f - cur * per, [0, 6], [-40, 0], {extrapolateRight: 'clamp'})}px)`}}>{list[cur].label}</div> : null}
      <div style={{position: 'absolute', right: 90, top: 60, textAlign: 'right', opacity: f > list.length * per ? 0 : 1}}>
        <div style={{fontFamily: 'Anton', fontSize: 120, color: GOLD, lineHeight: 1, textShadow: '0 6px 30px rgba(0,0,0,.8)'}}>{count}</div>
        <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 26, color: '#fff', letterSpacing: 3}}>ENTREGÁVEIS</div>
      </div>
      {f > list.length * per ? <AbsoluteFill style={{...center, background: 'rgba(0,0,0,.6)'}}>
        <Pop><div style={{fontFamily: 'Anton', fontSize: 150, color: '#fff', textShadow: '0 8px 30px #000', lineHeight: 1.05}}>INÚMEROS ENTREGÁVEIS</div></Pop>
        <Pop delay={24}><div style={{fontFamily: 'Anton', fontSize: 120, color: GOLD, textShadow: '0 8px 30px #000', lineHeight: 1.1, marginTop: 10, transform: `rotate(-2deg) ${shake(f, list.length * per + 24, 10, 18)}`}}>E DEU UM BANHO NA CONCORRÊNCIA.</div></Pop>
      </AbsoluteFill> : null}
    </AbsoluteFill>
  );
};

export const MissionPassed: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const eq = findMedia('media/equipe/equipe_01');
  const o = interpolate(f, [0, 6], [0, 1], {extrapolateRight: 'clamp'});
  const resp = interpolate(f, [s(1.6), s(1.8)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const st = [[-4,-4],[4,-4],[-4,4],[4,4],[0,-5],[0,5],[-5,0],[5,0],[6,8]].map(([x, y]) => `${x}px ${y}px 0 #000`).join(',');
  const gta: React.CSSProperties = {fontFamily: 'Anton', fontStyle: 'italic', letterSpacing: 2, textShadow: st};
  return (
    <AbsoluteFill style={{background: '#000', ...center}}>
      {eq ? <Img src={staticFile(eq.path)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(0.35) saturate(1.3) brightness(0.45) contrast(1.1)', transform: `scale(${1.05 + f / dur * 0.05})`}} /> : null}
      <div style={{opacity: o, ...gta, fontSize: 190, color: '#E8A33D', transform: `scale(${1 + 0.02 * Math.sin(f / 5)})`}}>MISSION PASSED!</div>
      <div style={{opacity: resp, ...gta, fontSize: 110, color: '#fff', marginTop: 10}}>RESPECT +</div>
      <div style={{opacity: interpolate(f, [s(2.4), s(2.8)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), ...gta, fontSize: 56, color: '#9fd3ff', marginTop: 30}}>Projeto trainee concluído: GOLDEN SHOWER</div>
    </AbsoluteFill>
  );
};

export const Final: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #3a2600, #050300 72%)', ...center}}>
      <GoldRain count={180} seed="f" />
      <Pop><GoldText size={260}>GOLDEN SHOWER</GoldText></Pop>
      <Pop delay={s(1.2)}><div style={{...W, fontWeight: 800, fontSize: 70, marginTop: 30}}>Molhou a concorrência.</div></Pop>
      <Pop delay={s(2.6)}><div style={{marginTop: 40, background: GOLD, color: INK, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 48, padding: '14px 40px', letterSpacing: 4, transform: `rotate(-2deg) scale(${1 + 0.03 * Math.sin(f / 4)})`}}>VOTE COM CONSCIÊNCIA</div></Pop>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

export const Credits: React.FC<{dur: number}> = ({dur}) => (
  <AbsoluteFill style={{background: '#000', ...center, gap: 22}}>
    <Fade><div style={{...W, fontWeight: 800, fontSize: 40, color: GOLD, letterSpacing: 8}}>GOLDEN SHOWER</div></Fade>
    <Fade delay={10}><div style={{...W, fontSize: 30, color: '#ccc'}}>Caio · Chico · Davi · João</div></Fade>
    <Fade delay={20}><div style={{...W, fontSize: 26, color: '#888'}}>Programa Trainee 26.2 · Esag Jr. Consultoria</div></Fade>
    <Fade delay={s(1.6)}><div style={{...W, fontSize: 26, color: '#666', fontStyle: 'italic', marginTop: 40}}>Nenhum trainee de outro grupo foi ferido na produção deste vídeo. Só o ego.</div></Fade>
  </AbsoluteFill>
);
