import React from 'react'
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion'
import { ProductScene } from './components/ProductScene'
import { look, onStage, pose, project } from './components/stage'
import { BrowserMockup, Clip, KineticTypography, LightingSweep, MobileMockup, Note, SoundWave, Still, TechnicalAnnotation } from './components/ui'
import { C, display, HANDLE, mono, Symbol, Wordmark } from './theme/brand'
import { ease, gate, hit, lin, move, pan, pop, smooth, track } from './theme/motion'

/** Cyan and violet lamps behind everything. They follow the 3D lights, so the room and product agree. */
const Atmosphere: React.FC = () => {
  const f = useCurrentFrame()
  const p = pose(f)
  const web = f >= 400 && f < 1080 ? 0.5 : f >= 1320 && f < 1740 ? 0.8 : 0
  const c = Math.max(web, Math.min(1, p.cyan / 18) * (f < 180 ? 0.35 : 0.85))
  const v = Math.max(web, Math.min(1, p.violet / 18))
  return (
    <AbsoluteFill style={{ background: '#030304' }}>
      <AbsoluteFill style={{ background: C.obsidian, opacity: f < 180 ? lin(f, 60, 180, 0, 0.6) : f > 2040 ? lin(f, 2040, 2098, 1, 0) : 1 }} />
      <div style={{ position: 'absolute', left: 260, top: 180 + Math.sin(f * 0.01) * 60, width: 1300, height: 1300, opacity: c * 0.3, background: `radial-gradient(closest-side, ${C.cyan}, transparent)` }} />
      <div style={{ position: 'absolute', left: -520, top: 620 - Math.sin(f * 0.012) * 60, width: 1300, height: 1300, opacity: v * 0.42, background: `radial-gradient(closest-side, ${C.violet}, transparent)` }} />
    </AbsoluteFill>
  )
}

/** 01: a rim of light finds the product. Type sits behind it. */
const Hook: React.FC = () => {
  const f = useCurrentFrame()
  if (f >= 186) return null
  return (
    <>
      <KineticTypography lines={['Sound.']} from={42} to={106} x={0} width={1080} align="center" y={270} size={290} upper />
      <KineticTypography lines={['Redefined.']} from={108} to={180} x={0} width={1080} align="center" y={290} size={186} upper />
    </>
  )
}
const HookPulse: React.FC = () => {
  const f = useCurrentFrame()
  if (f > 180) return null
  const amp = Math.max(hit(f, 30, 40), hit(f, 60, 40), hit(f, 108, 60), hit(f, 150, 34)) * 70
  return (
    <svg width={1080} height={300} style={{ position: 'absolute', top: 1400, opacity: gate(f, 14, 178, 24) * 0.9 }} fill="none">
      <path d={Array.from({ length: 181 }, (_, i) => { const u = i / 180; return `${i ? 'L' : 'M'}${u * 1080} ${150 + Math.exp(-Math.pow((u - 0.5) / 0.16, 2)) * amp * Math.sin(u * 95 - f * 0.5)}` }).join('')} stroke={C.cyan} strokeWidth={3} />
    </svg>
  )
}

/** 02: the product turns into full light with the campaign line behind it. */
const RevealType: React.FC = () => <KineticTypography lines={['Feel every', 'frequency.']} from={184} to={358} x={40} width={1060} y={236} size={196} upper leading={0.88} />
const RevealFront: React.FC = () => {
  const f = useCurrentFrame()
  if (f < 206 || f >= 356) return null
  const o = gate(f, 206, 356, 18)
  return (
    <div style={{ position: 'absolute', left: 80, right: 120, top: 1496, opacity: o, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
      <Wordmark width={340} p={lin(f, 206, 262)} />
      <div style={{ ...display, fontSize: 60, fontWeight: 500, lineHeight: '56px' }}>X1</div>
    </div>
  )
}

/** 03: the 3D product lands exactly where it sits on the real homepage, and the browser forms around it. */
const WebsiteReveal: React.FC = () => {
  const f = useCurrentFrame()
  if (f < 378 || f >= 606) return null
  const inn = move(f, 380, 408)
  const z = track(f, [[408, 1], [470, 1.06], [548, 1.36], [604, 2.1]])
  const tilt = track(f, [[408, 0], [452, 9], [540, -7], [600, 0]])
  const up = track(f, [[408, 0], [548, -40], [604, -60]])
  return (
    <AbsoluteFill style={{ perspective: 2600 }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '540px 960px', transform: `translateY(${up}px) scale(${z}) rotateY(${tilt}deg) rotateX(${tilt * 0.35}deg)` }}>
        <BrowserMockup x={60} y={660} w={960} chrome={inn} style={{ opacity: inn }}><Clip name="hero" start={396} style={{ opacity: lin(f, 396, 406) }} /></BrowserMockup>
      </div>
    </AbsoluteFill>
  )
}
const WebsiteType: React.FC = () => (
  <>
    <KineticTypography lines={['Beyond a website.', 'An experience.']} from={404} to={556} y={268} size={104} weight={500} />
    <Note y={1390} from={424} to={548}>The real homepage, recorded live</Note>
  </>
)

/** 04: the site's own scroll story, full frame. */
const ScrollExperience: React.FC = () => {
  const f = useCurrentFrame()
  if (f < 590 || f >= 862) return null
  const s = track(f, [[590, 1.22], [640, 1.02], [840, 1.1]], smooth)
  return (
    <AbsoluteFill style={{ opacity: lin(f, 590, 606) * lin(f, 842, 862, 1, 0) }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${s})` }}><Clip name="angles" start={590} skip={0} rate={0.93} /></div>
      <AbsoluteFill style={{ background: 'linear-gradient(#09090b 2%, transparent 16%, transparent 52%, #09090b 63%)' }} />
    </AbsoluteFill>
  )
}

/** 05: labels track the parts as they separate. */
const PARTS: [string, [number, number, number], [number, number], number][] = [
  ['Outer shell', [3.62, 1.05, 0.1], [80, 300], 914],
  ['Housing', [2.62, 1.02, 0.1], [80, 420], 922],
  ['Acoustic driver', [1.72, 0.72, 0.2], [80, 540], 930],
  ['Ear cushion', [-0.85, 0.9, 0.5], [80, 1190], 938],
  ['Headband', [-0.5, 3.35, 0.2], [80, 1060], 946],
]
const ExplodedView: React.FC = () => {
  const f = useCurrentFrame()
  if (f < 846 || f >= 1080) return null
  return (
    <>
      {PARTS.map(([label, p, at, from]) => <TechnicalAnnotation key={label} label={label} to={project(p, f)} at={at} from={from} until={1024} />)}
      <KineticTypography lines={['Precision', 'in every layer.']} from={852} to={1074} y={1350} size={108} weight={500} />
    </>
  )
}

/** 06: colour changes on the beat, matched by the real configurator below. */
const SWATCH: [string, string, string][] = [['obsidian', 'Obsidian Black', '#2b2b31'], ['silver', 'Arctic Silver', '#cfd3d8'], ['violet', 'Electric Violet', '#7c4df0'], ['cyan', 'Neon Cyan', '#12cdb6']]
const ConfiguratorType: React.FC = () => <KineticTypography lines={['Make it yours.']} from={1084} to={1314} x={60} width={1010} y={236} size={136} upper />
const Configurator: React.FC = () => {
  const f = useCurrentFrame()
  if (f < 1070 || f >= 1330) return null
  const a = look(f).active
  const i = SWATCH.findIndex(([id]) => id === a)
  const inn = move(f, 1092, 1130)
  const out = pan(f, 1304, 1328)
  const glide = [1110, 1170, 1230].reduce((x, at) => x + move(f, at, at + 18), 0)
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 1004, opacity: inn * (1 - out), display: 'flex', alignItems: 'center', gap: 26 }}>
        <div style={{ position: 'absolute', left: -9 + glide * 88, width: 80, height: 80, borderRadius: 99, boxShadow: `inset 0 0 0 4px ${C.platinum}` }} />
        {SWATCH.map(([id, , hex]) => <div key={id} style={{ width: 62, height: 62, borderRadius: 99, background: hex, boxShadow: 'inset 0 0 0 1.5px #ffffff40' }} />)}
        <div style={{ ...display, fontSize: 44, fontWeight: 500, marginLeft: 22, letterSpacing: '-0.02em' }}>{SWATCH[i][1]}</div>
      </div>
      <div style={{ position: 'absolute', inset: 0, perspective: 2200 }}>
        <BrowserMockup x={80} y={1126 + (1 - inn) * 500 + out * 400} w={700} style={{ transform: `rotateX(${(1 - inn) * 30 + 4}deg)`, opacity: inn * (1 - out) }}><Clip name="config" start={1070} skip={16} /></BrowserMockup>
      </div>
    </>
  )
}

/** 07: the live spectrum and the listening modes. */
const SoundExperience: React.FC = () => {
  const f = useCurrentFrame()
  if (f < 1312 || f >= 1512) return null
  const inn = move(f, 1318, 1356)
  const out = pan(f, 1490, 1512)
  const beat = Math.pow(1 - (((f % 30) + 30) % 30) / 30, 2)
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <SoundWave y={300} h={640} level={0.55 + beat * 0.5} opacity={inn * 0.95} />
      <KineticTypography lines={['Sound,', 'visualized.']} from={1322} to={1500} y={250} size={168} weight={500} />
      <div style={{ position: 'absolute', inset: 0, perspective: 2200 }}>
        <BrowserMockup x={80} y={870 + (1 - inn) * 600} w={880} style={{ transform: `rotateX(${(1 - inn) * 26}deg)`, opacity: 1 - lin(f, 1404, 1418) }}><Clip name="sound" start={1318} skip={10} /></BrowserMockup>
        {f >= 1402 && <BrowserMockup x={80} y={870} w={880} style={{ opacity: lin(f, 1402, 1416), transform: `scale(${move(f, 1402, 1440, 1.05, 1)})` }}><Clip name="anc" start={1402} skip={14} /></BrowserMockup>}
      </div>
      <Note y={1456} from={1340} to={1404}>Live spectrum and equaliser</Note>
      <Note y={1456} from={1410} to={1494}>Listening modes, illustrated</Note>
    </AbsoluteFill>
  )
}

/** 08: five pages in perspective, a phone alongside. Cuts every 45 frames. */
const PAGES: [string, string][] = [['shop', 'Collection'], ['product', 'Product'], ['specs', 'Specifications'], ['compare', 'Comparison'], ['cart', 'Bag']]
const WebsiteShowcase: React.FC = () => {
  const f = useCurrentFrame()
  if (f < 1494 || f >= 1752) return null
  const out = pan(f, 1728, 1750)
  const phone = move(f, 1560, 1606)
  return (
    <AbsoluteFill style={{ opacity: 1 - out, perspective: 2400 }}>
      {PAGES.map(([name], i) => {
        const a = 1498 + i * 45
        const q = move(f, a, a + 34)
        const gone = i < 4 ? move(f, a + 45, a + 79) : 0
        if (f < a || gone === 1) return null
        return <BrowserMockup key={name} x={60} y={600} w={960} style={{ transform: `translateY(${(1 - q) * 900 - gone * 190}px) translateZ(${-gone * 520}px) rotateX(${(1 - q) * 34 + gone * 12}deg) rotateY(${-6 + q * 3}deg)`, opacity: 1 - gone * 0.9 }}><Clip name={name} start={a} style={name === 'specs' ? {} : {}} /></BrowserMockup>
      })}
      <MobileMockup x={610} y={830 + (1 - phone) * 900} w={332} style={{ transform: `rotateY(${(1 - phone) * -40 - 8}deg) rotateZ(${(1 - phone) * 8}deg)`, opacity: phone }}>
        <Clip name="phone" start={1560} rate={0.9} />
      </MobileMockup>
      <KineticTypography lines={['Designed for', 'every interaction.']} from={1502} to={1738} y={262} size={104} weight={500} />
      {PAGES.map(([name, label], i) => <Note key={name} y={1280} from={1506 + i * 45} to={i < 4 ? 1553 + i * 45 : 1734}>{label}</Note>)}
    </AbsoluteFill>
  )
}

/** 09: everything in one frame. */
const FinaleType: React.FC = () => <KineticTypography lines={['Beyond sound.', 'Beyond ordinary.']} from={1746} to={1916} x={60} width={1010} y={250} size={118} upper leading={0.96} />
const GrandFinale: React.FC = () => {
  const f = useCurrentFrame()
  if (f < 1740 || f >= 1924) return null
  const q = move(f, 1776, 1822)
  const out = pan(f, 1898, 1922)
  return (
    <AbsoluteFill style={{ opacity: 1 - out, perspective: 2200 }}>
      <BrowserMockup x={80} y={1130 + (1 - q) * 500} w={500} style={{ transform: `rotateY(12deg) rotateX(${(1 - q) * 30}deg)`, opacity: q }}><Clip name="hero" start={1770} /></BrowserMockup>
      {['violet', 'silver', 'cyan'].map((c, i) => { const r = pop(f, 1796 + i * 8); return <Still key={c} src={`variants/${c}.webp`} style={{ position: 'absolute', left: 84 + i * 132, top: 1452, width: 124, opacity: Math.min(1, r), transform: `translateY(${(1 - r) * 90}px)` }} /> })}
    </AbsoluteFill>
  )
}

/** 10: credit, then back to black for the loop. */
const Outro: React.FC = () => {
  const f = useCurrentFrame()
  if (f < 1916) return null
  const out = 1 - pan(f, 2058, 2094)
  const rise = (a: number) => ({ opacity: move(f, a, a + 26), transform: `translateY(${move(f, a, a + 34, 26, 0)}px)` })
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ background: 'radial-gradient(60% 40% at 50% 46%, #030304d9, transparent)' }} />
      <div style={{ position: 'absolute', left: 0, right: 40, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <Symbol size={110} p={lin(f, 1922, 1952)} />
        <div style={{ marginTop: 54 }}><Wordmark width={560} p={lin(f, 1932, 1990)} /></div>
        <div style={{ ...mono, fontSize: 32, marginTop: 54, ...rise(1968) }}>PROJECT 003</div>
        <div style={{ ...display, fontSize: 40, lineHeight: '50px', fontWeight: 500, letterSpacing: '-0.02em', marginTop: 120, color: C.titanium, ...rise(1976) }}>Designed &amp; Developed by</div>
        <div style={{ ...display, fontSize: 76, lineHeight: '86px', ...rise(1982) }}>Harsh Gahankar</div>
        <div style={{ ...display, fontSize: 42, lineHeight: '54px', fontWeight: 500, letterSpacing: '-0.01em', color: C.cyan, marginTop: 22, ...rise(1990) }}>{HANDLE}</div>
        <div style={{ ...mono, fontSize: 30, marginTop: 60, ...rise(1998) }}>Creative Development / 3D Web / UI/UX</div>
      </div>
    </AbsoluteFill>
  )
}

export const SoniqReel: React.FC<{ sound?: boolean }> = ({ sound = true }) => {
  const f = useCurrentFrame()
  const fade = f < 200 ? 1 : lin(f, 396, 410, 1, 0)
  const dim = f >= 1924 ? track(f, [[1924, 1], [1960, 0.34], [2060, 0.34], [2096, 0]], ease) : f >= 1306 && f < 1330 ? lin(f, 1306, 1322, 1, 0) : f >= 838 && f < 1000 ? lin(f, 838, 858) : f < 840 ? fade : 1
  return (
    <AbsoluteFill style={{ background: '#030304', overflow: 'hidden' }}>
      <Atmosphere />
      <Hook />
      <RevealType />
      <ConfiguratorType />
      <FinaleType />
      {/* Kept mounted throughout so the GPU context and compiled shaders survive every cut. */}
      <AbsoluteFill style={{ opacity: onStage(f) ? dim : 0 }}><ProductScene /></AbsoluteFill>
      <HookPulse />
      <RevealFront />
      <WebsiteReveal />
      <WebsiteType />
      <ScrollExperience />
      <KineticTypography lines={['Every angle.', 'Every detail.']} from={612} to={836} y={1262} size={128} weight={500} />
      <ExplodedView />
      <Configurator />
      <SoundExperience />
      <WebsiteShowcase />
      <GrandFinale />
      <Outro />
      {[180, 600, 840, 1080, 1740].map((at) => <LightingSweep key={at} at={at} color={at === 1080 || at === 1740 ? C.violet : C.cyan} />)}
      {sound && <Audio src={staticFile('audio/Soniq.wav')} />}
    </AbsoluteFill>
  )
}

/** Poster. The title and product sit inside the centre that the profile grid keeps. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: C.obsidian }}>
    <div style={{ position: 'absolute', left: 260, top: 200, width: 1300, height: 1300, opacity: 0.32, background: `radial-gradient(closest-side, ${C.cyan}, transparent)` }} />
    <div style={{ position: 'absolute', left: -520, top: 620, width: 1300, height: 1300, opacity: 0.45, background: `radial-gradient(closest-side, ${C.violet}, transparent)` }} />
    <div style={{ ...display, position: 'absolute', left: 0, width: 1080, top: 330, textAlign: 'center', fontSize: 196, lineHeight: '172px', textTransform: 'uppercase' }}>Sound.<br />Redefined.</div>
    <div style={{ position: 'absolute', inset: 0, transform: 'translateY(170px)' }}><ProductScene /></div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1570, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
      <Wordmark width={320} /><div style={mono}>PROJECT 003 / WEB IN MOTION</div>
    </div>
    <div style={{ ...mono, position: 'absolute', left: 0, width: 1080, top: 1780, textAlign: 'center', fontSize: 24 }}>Harsh Design Studio</div>
  </AbsoluteFill>
)
