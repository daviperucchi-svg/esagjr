import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile} from 'remotion';
import {fontCss, findMedia, s} from './lib';
import * as S from './scenes';
import {AUDIO} from './audio';
import FBA from './fbaudio.json';

type Sfx = {f: string; at: number; vol?: number; from?: number; len?: number};
type Scene = {id: string; dur: number; el: (dur: number) => React.ReactNode; sfx?: Sfx[]};

/** duração de um slot de vídeo: real (limitada) se existir, senão a reservada */
const vdur = (prefix: string, reserved: number, cap: number, startFrom = 0) => {
  const e = findMedia(prefix);
  return e && e.kind === 'video' && e.duration ? Math.min(cap, e.duration - startFrom) : reserved;
};

// Ajustes finos depois de ver as mídias: ponto de início (s) e limite de cada vídeo
export const TRIM: Record<string, {start: number; cap: number}> = {
  'media/feedbacks/feedback_01': {start: 0, cap: 12},
  'media/feedbacks/feedback_02': {start: 0, cap: 12},
  'media/feedbacks/feedback_03': {start: 0, cap: 9},
  'media/joao/joao_sino': {start: 0, cap: 9},
  'media/joao/joao_sabatina_lula': {start: 0, cap: 16},
};
const tv = (p: string, reserved: number) => vdur(p, reserved, TRIM[p].cap, TRIM[p].start);

// Legendas dos depoimentos (Reunião Final, 27/11, gravação do Fathom)
const FB_CAPS: Record<number, S.FbCap[]> = {
  1: [
    {from: 0, to: 1.9, text: 'Eu queria primeiro agradecer a vocês.'},
    {from: 1.9, to: 5.4, text: 'Nossa, foi um trabalho incrível.'},
    {from: 5.4, to: 9.4, text: 'SUPEROU 100% DAS MINHAS EXPECTATIVAS.', hl: true},
    {from: 9.4, to: 11.3, text: 'De verdade mesmo. Estou muito feliz.'},
  ],
  2: [
    {from: 0, to: 2.6, text: 'O apoio de vocês, nossa, foi essencial.'},
    {from: 2.6, to: 5.9, text: 'Senão a gente ia demorar muito mais.'},
    {from: 5.9, to: 8.4, text: 'O que vocês conseguiram entregar pra gente foi...'},
    {from: 8.4, to: 11.8, text: 'MIL VEZES MELHOR DO QUE A GENTE ESPERAVA.', hl: true},
  ],
};
const fb = (n: number, shown: number): Scene => {
  const p = `media/feedbacks/feedback_0${n}`;
  return {id: `fb${n}`, dur: tv(p, 8), el: (d) => <S.Feedback prefix={p} n={shown} label={`feedbacks/feedback_0${n}.mp4`} startFrom={TRIM[p].start} dur={d}
    caps={FB_CAPS[n]} who={FB_CAPS[n] ? 'Bruna Ferraz, fundadora da WEEK' : undefined} when={FB_CAPS[n] ? 'Reunião final do projeto · 27/11' : undefined} />};
};

// Depoimentos só em áudio (gravações do Fathom do Davi, sem vídeo)
const AFB: Record<number, {when: string; context: string; caps: S.FbCap[]}> = {
  1: {when: '19/10', context: 'Sobre a análise de concorrentes', caps: [
    {from: 0, to: 2.6, text: 'Eu li tudo agora na hora do almoço.'},
    {from: 2.6, to: 4.6, text: 'Achei muito bom, muito completo.'},
    {from: 4.6, to: 6.4, text: 'Adorei também o visual que vocês fizeram.'},
    {from: 6.4, to: 8.2, text: 'FICOU MUITO PROFISSIONAL.', hl: true},
  ]},
  2: {when: '19/10', context: 'Fim da apresentação da análise de mercado', caps: [
    {from: 0, to: 4.6, text: 'Nossa, cada dia que passa vocês surpreendem a gente.'},
    {from: 4.6, to: 8.8, text: 'A gente tá muito feliz mesmo com o serviço de vocês.'},
    {from: 8.8, to: 11.5, text: 'TÁ SUPERANDO TODAS AS EXPECTATIVAS.', hl: true},
  ]},
  3: {when: '23/10', context: 'Apresentação da pesquisa de mercado', caps: [
    {from: 0, to: 3.9, text: 'Falando por mim e com certeza pela gente também:'},
    {from: 3.9, to: 5.9, text: 'a gente tá muito feliz.'},
    {from: 5.9, to: 8.6, text: 'SUPEROU MUITO AS NOSSAS EXPECTATIVAS.', hl: true},
    {from: 8.6, to: 12.7, text: 'Cada reunião é uma expectativa alcançadíssima. Até superando.'},
  ]},
};
const afb = (n: number): Scene => {
  const a = (FBA as Record<string, {dur: number; env: number[]}>)[String(n)];
  return {id: `afb${n}`, dur: a.dur + 0.3, el: (d) => <S.AudioFeedback src={`media/feedbacks/audio_0${n}.wav`} env={a.env} n={n} when={AFB[n].when} context={AFB[n].context} caps={AFB[n].caps} dur={d} />};
};

export const SCENES: Scene[] = [
  // ATO 1: SUSPENSE
  {id: 'open', dur: 5, el: (d) => <S.SuspenseText dur={d} lines={[
    {t: 'ESAG JR. CONSULTORIA', size: 34, weight: 700, delay: 6, color: '#888'},
    {t: 'Programa Trainee 26.2', size: 72, weight: 300, delay: 30},
  ]} />, sfx: [{f: 'boom.wav', at: 0.1, vol: 0.6}]},
  {id: 'oito', dur: 4.5, el: (d) => <S.SuspenseText dur={d} lines={[
    {t: '6 grupos.', size: 80, weight: 300, delay: 4},
    {t: '8 semanas.', size: 80, weight: 300, delay: 40},
  ]} />},
  {id: 'sonho', dur: 6, el: (d) => <S.SuspenseText dur={d} lines={[
    {t: 'Uma cliente com um sonho:', size: 56, weight: 400, delay: 4, color: '#aaa'},
    {t: 'shampoo premium em sachê biodegradável.', size: 72, weight: 700, delay: 40},
  ]} />},
  {id: 'flash', dur: 5.6, el: () => <S.FlashWords per={24} words={['MATRIZ CSD', 'PESTALD', 'TAM SAM SOM', 'CURVA DE VALOR', 'PESQUISA', 'PLANO FINANCEIRO', 'E MUITO CAFÉ']} />,
    sfx: [0, 0.8, 1.6, 2.4, 3.2, 4.0, 4.8].map((at, i) => ({f: i === 6 ? 'impact-heavy-hard.wav' : 'digital-glitch-clear.wav', at, vol: 0.55}))},
  {id: 'pergunta', dur: 5, el: (d) => <S.SuspenseText dur={d} lines={[
    {t: 'Mas ficou a pergunta que ninguém teve coragem de fazer...', size: 54, weight: 400, delay: 6, italic: true},
  ]} />, sfx: [{f: 'riser_long.wav', at: 0, vol: 0.7, len: 5}]},
  {id: 'big', dur: 4, el: (d) => <S.BigQuestion dur={d} />, sfx: [{f: 'dramatic_sting.wav', at: 0, vol: 0.9}]},
  afb(1),
  {id: 'sorte', dur: 2.6, el: (d) => <S.SuspenseText dur={d} lines={[{t: 'Será que foi sorte?', size: 90, weight: 800, delay: 2}]} />, sfx: [{f: 'heartbeat.wav', at: 0, vol: 0.8, len: 2.6}]},
  afb(2),
  {id: 'ouseraque', dur: 2.6, el: (d) => <S.SuspenseText dur={d} lines={[{t: 'Ou será que...', size: 90, weight: 800, delay: 2}]} />, sfx: [{f: 'heartbeat.wav', at: 0, vol: 0.9, len: 2.6}]},
  afb(3),
  {id: 'nofinal', dur: 3, el: (d) => <S.SuspenseText dur={d} lines={[{t: 'E na reunião final...', size: 90, weight: 800, delay: 2}]} />},
  fb(1, 4),
  fb(2, 5),
  {id: 'silencio', dur: 1, el: () => <AbsoluteFill style={{background: '#000'}} />},
  // ATO 2: VIRADA
  {id: 'poise', dur: 2.8, el: () => <S.PoisE />, sfx: [{f: 'record_scratch.wav', at: 0, vol: 0.9}, {f: 'boom.wav', at: 0.6, vol: 0.9}]},
  {id: 'title', dur: 6.5, el: (d) => <S.GoldenTitle dur={d} />, sfx: [{f: 'airhorn.wav', at: 0, vol: 0.4}, {f: 'choir.wav', at: 0.15, vol: 0.8}, {f: 'celebration-confetti.wav', at: 0.1, vol: 0.7}, {f: 'shimmer-long-sparkle.wav', at: 1.4, vol: 0.6}]},
  // ATO 3: OUTROS GRUPOS
  {id: 'enquanto', dur: 2.8, el: () => <S.Enquanto />, sfx: [{f: 'whoosh-fast-hard.wav', at: 0, vol: 0.7}]},
  {id: 'g1', dur: 6, el: (d) => <S.Ocorrencia dur={d} n={1} group="Caixa Preta" stamp="ACIDENTE CONFIRMADO"
    lines={['Igual à de avião:', 'só abrem depois que tudo deu errado.']} />,
    sfx: [{f: 'swipe-fast-firm.wav', at: 0, vol: 0.6}, {f: 'impact-heavy-hard.wav', at: 4.1, vol: 0.8}, {f: 'fahh.mp3', at: 4.2, vol: 0.8}]},
  {id: 'g2', dur: 6, el: (d) => <S.Ocorrencia dur={d} n={2} group="Remando Histórias" stamp="NAUFRAGOU" stampColor="#1d5fbf"
    lines={['Remaram, remaram, remaram...', 'e morreram na praia.', 'O Titanic também tinha um plano.']} />,
    sfx: [{f: 'swipe-fast-firm.wav', at: 0, vol: 0.6}, {f: 'props-splash.wav', at: 4.0, vol: 0.8}, {f: 'sad_trombone.wav', at: 4.2, vol: 0.75}]},
  {id: 'g3', dur: 6, el: (d) => <S.Ocorrencia dur={d} n={3} group="I Am" stamp="IDENTIDADE DESCONHECIDA" stampColor="#6b2fbf"
    lines={['I am atrasado.', 'I am sem entregável.', 'I am... ninguém sabe.']} />,
    sfx: [{f: 'swipe-fast-firm.wav', at: 0, vol: 0.6}, {f: 'impact-medium-hard.wav', at: 4.1, vol: 0.7}, {f: 'bruh.mp3', at: 4.25, vol: 0.9}]},
  {id: 'g4', dur: 6, el: (d) => <S.Ocorrencia dur={d} n={4} group="Pintura com Dedinho" stamp="NÍVEL MATERNAL II" stampColor="#d4600f"
    lines={['Projeto aprovado pela tia do maternal.', 'Nota: carinha feliz.']} />,
    sfx: [{f: 'swipe-fast-firm.wav', at: 0, vol: 0.6}, {f: 'impact-medium-hard.wav', at: 4.1, vol: 0.7}, {f: 'notification-failure-wobble.wav', at: 4.2, vol: 0.9}]},
  {id: 'g5', dur: 6.5, el: (d) => <S.Ocorrencia dur={d} n={5} group="À Espera de um Espeto" stamp="AGUARDANDO..." stampColor="#555"
    lines={['Ainda esperando o espeto, o cliente e o resultado.', 'Previsão de entrega: churrasco de 2027.']} extra={<S.LoadingDots />} />,
    sfx: [{f: 'swipe-fast-firm.wav', at: 0, vol: 0.6}, {f: 'time-clock.wav', at: 0.8, vol: 0.5}, {f: 'crickets.wav', at: 3.5, vol: 0.8}, {f: 'impact-medium-hard.wav', at: 4.6, vol: 0.7}]},
  {id: 'g6', dur: 6.5, el: (d) => <S.GoldenOcorrencia dur={d} />, sfx: [{f: 'choir.wav', at: 0, vol: 0.9}, {f: 'shimmer-long-bright.wav', at: 0.2, vol: 0.6}, {f: 'airhorn.wav', at: 2.4, vol: 0.45}]},
  {id: 'podium', dur: 6.5, el: () => <S.Podium />, sfx: [{f: 'celebration-fireworks.wav', at: 0.4, vol: 0.7}, {f: 'crickets.wav', at: 2.4, vol: 0.9}, {f: 'notification-failure-thud.wav', at: 3.7, vol: 0.8}]},
  // ATO 4: EQUIPE
  {id: 'team', dur: 3.5, el: () => <S.TeamIntro />, sfx: [{f: 'boxing_bell.wav', at: 0, vol: 0.8}, {f: 'impact-deep-hard.wav', at: 0.4, vol: 0.9}]},
  {id: 'caio', dur: 9.5, el: (d) => <S.Caio dur={d} />, sfx: [0, 3.2, 6.4].flatMap((at) => [{f: 'cinematic-thunder-big.wav', at, vol: 0.8}, {f: 'zap.wav', at, vol: 0.5}])},
  {id: 'caio2', dur: vdur('media/caio/caio_sensual', 5, 6), el: (d) => <S.CaioSensual dur={d} />, sfx: [{f: 'zap.wav', at: 0, vol: 0.6}, {f: 'choir.wav', at: 0.2, vol: 0.35}]},
  {id: 'chico', dur: 11, el: (d) => <S.Chico dur={d} />, sfx: [{f: 'whoosh-medium-hard.wav', at: 0, vol: 0.6}, {f: 'pop-large-in.wav', at: 3.6, vol: 0.7}, {f: 'pop-large-in.wav', at: 4.5, vol: 0.7}, {f: 'notification-failure-pluck.wav', at: 5.4, vol: 0.8}]},
  {id: 'davi', dur: 13.3, el: (d) => <S.Davi dur={d} />, sfx: [{f: 'digital-hacker.wav', at: 0, vol: 0.6}, {f: 'keyboard-typing-quick-long.wav', at: 0.1, vol: 0.6, len: 4}, {f: 'digital-decrypt.wav', at: 3.6, vol: 0.6}, {f: 'boom.wav', at: 4.6, vol: 1}, {f: 'celebration-applause-big.wav', at: 4.7, vol: 0.8}, {f: 'pop-small-bubble.wav', at: 8.8, vol: 0.6}]},
  {id: 'jq', dur: 5.5, el: (d) => <S.JoaoQuestion dur={d} />, sfx: [{f: 'heartbeat.wav', at: 0, vol: 0.8, len: 2.4}, {f: 'drumroll_crash.wav', at: 2.0, vol: 0.9, len: 3.5}]},
  {id: 'sino', dur: tv('media/joao/joao_sino', 8), el: (d) => <S.FullVideo dur={d} prefix="media/joao/joao_sino" label="joao/joao_sino.mp4" tag="ARQUIVO HISTÓRICO" startFrom={TRIM['media/joao/joao_sino'].start} />, sfx: [{f: 'airhorn.wav', at: 2.8, vol: 0.45}]},
  {id: 'joao', dur: 8, el: (d) => <S.Joao dur={d} />, sfx: [{f: 'choir.wav', at: 0, vol: 0.8}, {f: 'impact-heavy-firm.wav', at: 2.2, vol: 0.7}, {f: 'impact-heavy-firm.wav', at: 4.0, vol: 0.7}, {f: 'cinematic-slam-big.wav', at: 5.8, vol: 0.8}]},
  {id: 'lulaq', dur: 4, el: (d) => <S.SuspenseText dur={d} lines={[
    {t: 'Mas o momento mais histórico da sabatina', size: 58, weight: 500, delay: 4},
    {t: 'ainda estava por vir...', size: 58, weight: 800, delay: 30, color: GOLDc()},
  ]} />, sfx: [{f: 'riser-4s-soft.wav', at: 0, vol: 0.6}]},
  {id: 'lulav', dur: tv('media/joao/joao_sabatina_lula', 10), el: (d) => <S.FullVideo dur={d} prefix="media/joao/joao_sabatina_lula" label="joao/joao_sabatina_lula.mp4" tag="SABATINA · AO VIVO" startFrom={TRIM['media/joao/joao_sabatina_lula'].start}
    caps={[
      {from: 0.4, to: 3.4, text: 'Aí, na parte política...'},
      {from: 3.4, to: 6.4, text: 'eu vejo muito, tendo em vista o cenário atual,'},
      {from: 6.4, to: 9.4, text: 'com o atual presidente Luiz...'},
      {from: 9.4, to: 10.8, text: 'Inácio Lula da Silva'},
      {from: 10.8, to: 12.5, text: 'assumindo ANO QUE VEM', hl: true},
      {from: 12.5, to: 15.6, text: 'e aumentando os impostos, as taxas.'},
    ]} pop={{at: 11.2, text: 'ANO QUE VEM???'}} zoom={{x: 1440, y: 425, scale: 2.6, in: [7.5, 9.0], out: [14.6, 15.6]}} />, sfx: [{f: 'record_scratch.wav', at: 11.1, vol: 0.8}, {f: 'boom.wav', at: 11.2, vol: 0.9}]},
  {id: 'lula', dur: 7.5, el: (d) => <S.LulaLaugh dur={d} />, sfx: [{f: 'laugh-1.mp3', at: 0, vol: 1}, {f: 'boom.wav', at: 0, vol: 0.7}]},
  // ATO 5: FECHAMENTO
  {id: 'montage', dur: 11.5, el: (d) => <S.Montage dur={d} />, sfx: [0, 1.1, 2.2, 3.3, 4.4, 5.5].map((at) => ({f: 'mechanical-shutter-light.wav', at, vol: 0.6}))},
  {id: 'gta', dur: 5, el: (d) => <S.MissionPassed dur={d} />},
  {id: 'final', dur: 6, el: (d) => <S.Final dur={d} />, sfx: [{f: 'airhorn.wav', at: 0, vol: 0.6}, {f: 'choir.wav', at: 0.1, vol: 0.8}, {f: 'celebration-applause-big.wav', at: 1.2, vol: 0.7}]},
  {id: 'credits', dur: 5, el: (d) => <S.Credits dur={d} />},
];
function GOLDc() { return '#F2C14E'; }

export const timeline = () => {
  let t = 0;
  return SCENES.map((sc) => { const r = {...sc, start: t}; t += sc.dur; return r; });
};
export const totalSeconds = () => SCENES.reduce((a, b) => a + b.dur, 0);
const at = (id: string) => timeline().find((x) => x.id === id)!.start;
const end = (id: string) => { const x = timeline().find((y) => y.id === id)!; return x.start + x.dur; };

/** trilhas: [arquivo, início, fim, volume, fade] */
const beds = () => {
  const b: [string, number, number, number][] = [
    ['drone_suspense.wav', 0, at('big') + 1, 0.55],
    ['bed_comedy.wav', at('enquanto'), end('podium'), 0.5],
    ['bed_trap.wav', at('team'), end('caio'), 0.5],
    ['bed_trap.wav', at('chico'), end('davi'), 0.5],
    ['bed_epic.wav', at('joao'), end('joao'), 0.45],
    ['bed_epic.wav', at('montage'), end('final') + 1, 0.4],
  ];
  return b;
};

export const Main: React.FC = () => {
  const tl = timeline();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{fontCss}</style>
      {tl.map((sc) => (
        <Sequence key={sc.id} from={s(sc.start)} durationInFrames={s(sc.dur)} name={sc.id}>
          {sc.el(s(sc.dur))}
        </Sequence>
      ))}
      {tl.flatMap((sc) => (AUDIO[sc.id] ?? sc.sfx ?? []).map((x, i) => {
        const len = x.len ? s(x.len) : undefined;
        return (
          <Sequence key={`${sc.id}-sfx${i}`} from={s(sc.start + x.at)} durationInFrames={len} name={`sfx ${x.f}`} layout="none">
            <Audio src={staticFile(`sfx/${x.f}`)} startFrom={s(x.from ?? 0)}
              volume={(fr) => (x.vol ?? 1) * (len ? interpolate(fr, [len - 8, len], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1)} />
          </Sequence>
        );
      }))}
      {[].map(([f, a, b, v], i) => {
        const len = s(b - a);
        return (
          <Sequence key={`bed${i}`} from={s(a)} durationInFrames={len} name={`bed ${f}`} layout="none">
            <Audio src={staticFile(`sfx/${f}`)} loop volume={(fr) => v * interpolate(fr, [0, 12, len - 18, len], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
