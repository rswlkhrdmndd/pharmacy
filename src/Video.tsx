import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {loadFont as loadBody} from '@remotion/google-fonts/Vazirmatn';
import {loadFont as loadDisplay} from '@remotion/google-fonts/Lalezar';
import type {Content} from './content';

const body = loadBody('normal', {
  weights: ['400', '600', '800'],
  subsets: ['arabic', 'latin'],
}).fontFamily;
const display = loadDisplay('normal', {
  weights: ['400'],
  subsets: ['arabic', 'latin'],
}).fontFamily;

const C = {
  ink: '#0B3C3A',
  ink2: '#12534F',
  mint: '#BFE8D6',
  paper: '#F4F8F5',
  amber: '#F2A33A',
  alert: '#E5484D',
  ok: '#1E9E6A',
  blister: '#D9E6E0',
};

const S: Record<string, React.CSSProperties> = {
  kicker: {margin: 0, fontFamily: body, fontWeight: 600, fontSize: 54, color: C.mint},
  big: {margin: 0, fontFamily: display, fontWeight: 400, fontSize: 518, lineHeight: 0.78, color: C.amber},
  hook: {margin: 0, fontFamily: display, fontWeight: 400, fontSize: 184, lineHeight: 1, color: '#fff'},
  hookSub: {margin: 0, fontFamily: body, fontWeight: 600, fontSize: 76, color: C.mint},
  tag: {fontFamily: body, fontWeight: 800, fontSize: 65, color: C.alert},
  num: {fontFamily: display, fontWeight: 400, fontSize: 238, lineHeight: 0.9, color: C.alert},
  mtitle: {margin: 0, fontFamily: display, fontWeight: 400, fontSize: 113, lineHeight: 1.15, color: C.ink},
  msub: {margin: 0, fontFamily: body, fontWeight: 600, fontSize: 56, lineHeight: 1.55, color: C.ink2},
  ctaTop: {margin: 0, fontFamily: body, fontWeight: 600, fontSize: 76, color: C.mint},
  cta: {margin: 0, fontFamily: display, fontWeight: 400, fontSize: 184, lineHeight: 1.05, color: C.amber},
  disc: {margin: 0, fontFamily: body, fontWeight: 400, fontSize: 41, color: C.mint, opacity: 0.75},
};

// Text inside SVG drawings
const T: React.CSSProperties = {
  fontFamily: body,
  fontWeight: 800,
  textAnchor: 'middle',
  direction: 'rtl',
};

/* ---------- Motion helpers ---------- */

const Appear: React.FC<{
  delay?: number;
  pop?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({delay = 0, pop = false, style, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({
    frame: f - Math.round(delay * fps),
    fps,
    config: pop ? {damping: 11, stiffness: 140} : {damping: 200},
  });
  const move = pop
    ? {transform: `scale(${0.4 + 0.6 * s})`}
    : {transform: `translateY(${(1 - s) * 44}px)`};
  return (
    <div style={{opacity: Math.min(1, s * 2), ...move, ...style}}>{children}</div>
  );
};

const SvgPop: React.FC<{delay: number; children: React.ReactNode}> = ({delay, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({
    frame: f - Math.round(delay * fps),
    fps,
    config: {damping: 11, stiffness: 140},
  });
  return (
    <g
      style={{
        opacity: Math.min(1, s * 2),
        transform: `scale(${0.4 + 0.6 * s})`,
        transformBox: 'fill-box',
        transformOrigin: 'center',
      }}
    >
      {children}
    </g>
  );
};

const DrawPath: React.FC<{delay: number; d: string; stroke: string; width: number}> = ({
  delay,
  d,
  stroke,
  width,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const start = delay * fps;
  const p = interpolate(f, [start, start + 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  return (
    <path
      d={d}
      pathLength={1}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={1}
      strokeDashoffset={1 - p}
      opacity={p > 0 ? 1 : 0}
    />
  );
};

const Wobble: React.FC<{delay: number; children: React.ReactNode}> = ({delay, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = (f - delay * fps) / fps;
  const a = t > 0 && t < 1.4 ? Math.sin((t / 0.7) * Math.PI * 2) * 4 : 0;
  return (
    <g
      style={{
        transform: `rotate(${a}deg)`,
        transformBox: 'fill-box',
        transformOrigin: 'center',
      }}
    >
      {children}
    </g>
  );
};

const Svg: React.FC<{label: string; children: React.ReactNode}> = ({label, children}) => (
  <svg
    viewBox="0 0 400 200"
    role="img"
    aria-label={label}
    style={{width: '100%', height: 'auto', display: 'block'}}
  >
    {children}
  </svg>
);

/* ---------- Scene frame ---------- */

const FADE = 8;

const Scene: React.FC<{
  dur: number;
  bg: string;
  color: string;
  first?: boolean;
  last?: boolean;
  children: React.ReactNode;
}> = ({dur, bg, color, first, last, children}) => {
  const f = useCurrentFrame();
  const a = first ? 1 : interpolate(f, [0, FADE], [0, 1], {extrapolateRight: 'clamp'});
  const b = last ? 1 : interpolate(f, [dur - FADE, dur], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill
      style={{
        background: bg,
        color,
        opacity: Math.min(a, b),
        direction: 'rtl',
        textAlign: 'right',
        justifyContent: 'center',
        gap: 43,
        padding: '292px 86px 324px',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/* ---------- Scene 0: hook ---------- */

const Hook: React.FC<{c: Content['hook']; dur: number}> = ({c, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = interpolate(f, [0.45 * fps, 0.45 * fps + 30], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const half = (dir: number): React.CSSProperties => ({
    opacity: Math.min(1, e * 4),
    transform: `translateX(${dir * 16 * e}px) rotate(${dir * 8 * e}deg)`,
    transformBox: 'fill-box',
    transformOrigin: 'center',
  });
  return (
    <Scene dur={dur} bg={C.ink} color="#fff" first>
      <Appear delay={0.1}>
        <p style={S.kicker}>{c.kicker}</p>
      </Appear>
      <Appear delay={0.15} pop style={{transformOrigin: 'right center'}}>
        <h1 style={S.big}>{c.number}</h1>
      </Appear>
      <Appear delay={0.4}>
        <h2 style={S.hook}>{c.title}</h2>
      </Appear>
      <Appear delay={0.65}>
        <p style={S.hookSub}>{c.subtitle}</p>
      </Appear>
      <svg viewBox="0 0 400 120" aria-hidden="true" style={{width: '100%', height: 'auto', display: 'block'}}>
        <g style={half(-1)}>
          <path d="M204 22 H114 a38 38 0 0 0 0 76 H204 Z" fill={C.paper} />
          <path d="M118 36 H188" fill="none" stroke="#CFE0D8" strokeWidth={7} strokeLinecap="round" />
        </g>
        <g style={half(1)}>
          <path d="M196 22 H286 a38 38 0 0 1 0 76 H196 Z" fill={C.amber} />
          <path d="M212 36 H282" fill="none" stroke="#FFD28A" strokeWidth={7} strokeLinecap="round" />
        </g>
      </svg>
    </Scene>
  );
};

/* ---------- Mistake scenes ---------- */

const Mistake: React.FC<{
  tag: string;
  n: string;
  title: string;
  sub: string;
  dur: number;
  subDelay: number;
  children: React.ReactNode;
}> = ({tag, n, title, sub, dur, subDelay, children}) => (
  <Scene dur={dur} bg={C.paper} color={C.ink}>
    <div style={{display: 'flex', alignItems: 'baseline', gap: 32}}>
      <Appear delay={0.15}>
        <span style={S.tag}>{tag}</span>
      </Appear>
      <Appear delay={0.25}>
        <span style={S.num}>{n}</span>
      </Appear>
    </div>
    <Appear delay={0.35}>
      <h2 style={S.mtitle}>{title}</h2>
    </Appear>
    {children}
    <Appear delay={subDelay}>
      <p style={S.msub}>{sub}</p>
    </Appear>
  </Scene>
);

const Blister: React.FC<{better: string; keepGoing: string}> = ({better, keepGoing}) => {
  const taken = [358, 306, 254];
  const rest = [202, 150, 98, 46];
  return (
    <Svg label="ورق آنتی‌بیوتیک: سه قرص مصرف شده و چهار قرص باقی مانده">
      <rect x={14} y={66} width={372} height={86} rx={22} fill={C.blister} stroke={C.ink} strokeWidth={4} />
      {taken.map((cx, i) => (
        <React.Fragment key={cx}>
          <SvgPop delay={0.5 + i * 0.15}>
            <circle cx={cx} cy={109} r={21} fill={C.mint} stroke={C.ink} strokeWidth={4} />
          </SvgPop>
          <DrawPath delay={1 + i * 0.15} d={`M${cx - 10} 109 l8 8 l14 -16`} stroke={C.ink} width={5} />
        </React.Fragment>
      ))}
      {rest.map((cx, i) => (
        <SvgPop key={cx} delay={0.95 + i * 0.15}>
          <circle cx={cx} cy={109} r={21} fill={C.amber} stroke={C.ink} strokeWidth={4} />
          <path
            d={`M${cx - 11} 103 a12 12 0 0 1 10 -7`}
            fill="none"
            stroke="#fff"
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={0.85}
          />
        </SvgPop>
      ))}
      <DrawPath delay={1.5} d="M24 56 V42 H224 V56" stroke={C.alert} width={5} />
      <SvgPop delay={1.9}>
        <text x={124} y={30} fontSize={22} fill={C.alert} style={T}>
          {keepGoing}
        </text>
      </SvgPop>
      <SvgPop delay={1.2}>
        <text x={306} y={188} fontSize={20} fill={C.ink2} style={T}>
          {better}
        </text>
      </SvgPop>
    </Svg>
  );
};

const Bottle: React.FC<{tag: string}> = ({tag}) => (
  <Svg label="شیشه‌ی داروی قدیمی با علامت ممنوع">
    <SvgPop delay={0.45}>
      <rect x={150} y={22} width={100} height={34} rx={8} fill={C.ink} />
      <rect x={140} y={52} width={120} height={130} rx={14} fill={C.amber} stroke={C.ink} strokeWidth={4} />
      <rect x={152} y={88} width={96} height={62} rx={6} fill={C.paper} stroke={C.ink} strokeWidth={3} />
      <rect x={162} y={100} width={76} height={7} rx={3.5} fill={C.ink} />
      <rect x={162} y={116} width={52} height={7} rx={3.5} fill={C.ink} />
      <rect x={162} y={132} width={64} height={7} rx={3.5} fill={C.ink} />
      <rect x={58} y={158} width={42} height={18} rx={9} fill={C.paper} stroke={C.ink} strokeWidth={3.5} transform="rotate(-18 79 167)" />
      <rect x={92} y={172} width={42} height={18} rx={9} fill={C.paper} stroke={C.ink} strokeWidth={3.5} transform="rotate(10 113 181)" />
    </SvgPop>
    <DrawPath delay={1.1} d="M288 104 A88 88 0 1 1 112 104 A88 88 0 1 1 288 104" stroke={C.alert} width={12} />
    <DrawPath delay={1.6} d="M138 42 L262 166" stroke={C.alert} width={12} />
    <SvgPop delay={2}>
      <rect x={258} y={152} width={134} height={38} rx={19} fill={C.ink} />
      <text x={325} y={177} fontSize={18} fill={C.mint} style={T}>
        {tag}
      </text>
    </SvgPop>
  </Svg>
);

const Prescription: React.FC<{tag: string}> = ({tag}) => (
  <Svg label="نسخه‌ی پزشک با مهر تایید و برچسب بدون نسخه">
    <SvgPop delay={0.45}>
      <rect x={214} y={14} width={170} height={176} rx={10} fill="#fff" stroke={C.ink} strokeWidth={4} />
      <text x={238} y={74} fontSize={46} fontWeight={800} fontStyle="italic" fill={C.ink} style={{fontFamily: body, direction: 'ltr'}}>
        Rx
      </text>
      <rect x={238} y={92} width={122} height={7} rx={3.5} fill={C.ink} opacity={0.75} />
      <rect x={238} y={108} width={90} height={7} rx={3.5} fill={C.ink} opacity={0.75} />
      <rect x={238} y={124} width={104} height={7} rx={3.5} fill={C.ink} opacity={0.75} />
      <path d="M240 170 q12 -24 24 0 t24 0 t24 0" fill="none" stroke={C.ink} strokeWidth={3.5} strokeLinecap="round" />
    </SvgPop>
    <SvgPop delay={1.4}>
      <g transform="rotate(-12 336 150)">
        <circle cx={336} cy={150} r={24} fill="none" stroke={C.ok} strokeWidth={5} />
        <path d="M325 150 l8 8 l14 -17" fill="none" stroke={C.ok} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </SvgPop>
    <SvgPop delay={0.9}>
      <Wobble delay={1.8}>
        <rect x={12} y={62} width={190} height={76} rx={38} fill={C.alert} />
        <circle cx={170} cy={100} r={20} fill="#fff" />
        <path d="M161 91 L179 109 M179 91 L161 109" fill="none" stroke={C.alert} strokeWidth={5} strokeLinecap="round" />
        <text x={84} y={110} fontSize={28} fill="#fff" style={T}>
          {tag}
        </text>
      </Wobble>
    </SvgPop>
  </Svg>
);

/* ---------- Final scene ---------- */

const Cta: React.FC<{c: Content['cta']; dur: number}> = ({c, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = (f - 1.5 * fps) / fps;
  const beat = t > 0 && t < 1.4 ? 1 + 0.06 * Math.sin((t / 0.7) * Math.PI * 2) : 1;
  return (
    <Scene dur={dur} bg={C.ink} color="#fff" last>
      <Appear delay={0.1}>
        <p style={S.ctaTop}>{c.top}</p>
      </Appear>
      <Appear delay={0.25}>
        <h2 style={S.cta}>{c.title}</h2>
      </Appear>
      <Appear delay={0.6} style={{alignSelf: 'flex-start'}}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 32,
            background: C.amber,
            color: C.ink,
            borderRadius: 999,
            padding: '32px 65px',
            fontFamily: body,
            fontWeight: 800,
            fontSize: 60,
            transform: `scale(${beat})`,
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" style={{width: 65, height: 65}}>
            <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" fill="currentColor" />
          </svg>
          <span>{c.button}</span>
        </div>
      </Appear>
      <Appear delay={0.9}>
        <p style={S.disc}>{c.disclaimer}</p>
      </Appear>
    </Scene>
  );
};

/* ---------- Brand tag (all scenes) ---------- */

const Brand: React.FC<{name: string; handle: string}> = ({name, handle}) => (
  <div style={{position: 'absolute', top: 130, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 5}}>
    <div
      style={{
        display: 'flex',
        gap: 26,
        alignItems: 'center',
        direction: 'rtl',
        background: C.ink2,
        color: C.mint,
        border: '4px solid rgba(191,232,214,0.35)',
        borderRadius: 999,
        padding: '15px 43px',
        fontFamily: body,
        fontSize: 40,
        fontWeight: 600,
        whiteSpace: 'nowrap',
      }}
    >
      <b style={{fontWeight: 800}}>{name}</b>
      <span style={{direction: 'ltr', opacity: 0.8}}>{handle}</span>
    </div>
  </div>
);

/* ---------- Timeline ---------- */

export const Video: React.FC<{content: Content}> = ({content: c}) => {
  const {fps} = useVideoConfig();
  const hook = Math.round(c.timing.hook * fps);
  const m = Math.round(c.timing.mistake * fps);
  const cta = Math.round(c.timing.cta * fps);

  return (
    <AbsoluteFill style={{background: C.ink}}>
      <Sequence from={0} durationInFrames={hook}>
        <Hook c={c.hook} dur={hook} />
      </Sequence>

      <Sequence from={hook} durationInFrames={m}>
        <Mistake tag={c.mistakeTag} n={c.m1.number} title={c.m1.title} sub={c.m1.sub} dur={m} subDelay={1.6}>
          <Blister better={c.m1.better} keepGoing={c.m1.keepGoing} />
        </Mistake>
      </Sequence>

      <Sequence from={hook + m} durationInFrames={m}>
        <Mistake tag={c.mistakeTag} n={c.m2.number} title={c.m2.title} sub={c.m2.sub} dur={m} subDelay={1.5}>
          <Bottle tag={c.m2.tag} />
        </Mistake>
      </Sequence>

      <Sequence from={hook + 2 * m} durationInFrames={m}>
        <Mistake tag={c.mistakeTag} n={c.m3.number} title={c.m3.title} sub={c.m3.sub} dur={m} subDelay={1.5}>
          <Prescription tag={c.m3.tag} />
        </Mistake>
      </Sequence>

      <Sequence from={hook + 3 * m} durationInFrames={cta}>
        <Cta c={c.cta} dur={cta} />
      </Sequence>

      <Brand name={c.brand.name} handle={c.brand.handle} />
    </AbsoluteFill>
  );
};
