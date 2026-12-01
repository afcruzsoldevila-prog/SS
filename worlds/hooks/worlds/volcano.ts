// Magma: a volcano at dusk, drawn in silhouette against fire. A couple, two
// black figures, her hair streaming, play by the lava: they hug, hop from
// block to block hand in hand, dance. When the volcano throws up a magma bomb
// they run, slide down the slope into a cave, wait it out, peek, and climb back.

import type { ThemeStyle } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { Motion } from '../motion.js'
import type { Pulse, World } from '../world.js'
import { line, r, ridge, seeded, svg, under } from '../world.js'

const BLACK = '#0d0606'
const LAVA = '#ff5a1a'
const GLOW = '#ffb02a'

const { theme, problems } = makeColors({
  label: 'Magma',
  only: 'dark',
  roles: { accent: '#ff8a3a', danger: '#ff4a3a', success: '#8ad46a', warning: GLOW, pro: '#d08aff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#140b0a',
        'surface-1': '#1b0f0d',
        'surface-2': '#211311',
        'surface-3': '#281714',
        'text-primary': '#fbefe6',
        'text-secondary': '#dccabd',
        'text-muted': '#b39f92',
      },
    },
  },
})

const STYLE: ThemeStyle = {
  Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24 },
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', letterSpacing: 2, color: GLOW },
  // Yours: basalt with a molten crack along the bottom.
  UserMessage: {
    backgroundColor: '#231512',
    color: '#fbefe6',
    radius: 14,
    padding: 16,
    paddingBottom: 20,
    shadow: { x: 0, y: 6, blur: 18, color: '#ff5a1a55' },
    fill: {
      vector: {
        viewBox: 64,
        slice: 20,
        paths: [
          { d: 'M0 0H64V64H0Z', color: '#231512' },
          { d: 'M0 58L10 56L18 60L30 55L40 59L52 56L64 58V64H0Z', color: LAVA },
          { d: 'M0 60L10 58L18 62L30 57L40 61L52 58L64 60V64H0Z', color: GLOW },
        ],
      },
    },
  },
  AssistantMessage: {
    backgroundColor: '#160c0b',
    color: '#fbefe6',
    radius: 14,
    padding: 18,
    borderColor: '#ff8a3a66',
    borderWidth: 1,
    shadow: { x: 0, y: 8, blur: 24, color: '#000000aa' },
  },
  ToolUse: { fontFamily: ['mono'], color: '#dccabd', backgroundColor: '#140b0aee', radius: 8, paddingX: 8 },
}

// ---- the two figures ------------------------------------------------------------

const MAN =
  'M-5 -108a11 11 0 1 1 10 0l2 6h12c6 0 9 4 9 10l-2 34c0 4 -6 4 -6 0l1 -28l-3 2v30l4 54h-10l-6 -46l-6 46h-10l4 -54v-30l-3 -2l1 28c0 4 -6 4 -6 0l-2 -34c0 -6 3 -10 9 -10h12z'
const WOMAN =
  'M-4 -100a10 10 0 1 1 8 0l1 5h6c5 0 8 3 8 8l-2 24c0 4 -5 4 -5 0l0 -18l-2 1c0 8 -2 14 -6 18c10 10 14 24 16 38h-12l-4 54h-8l-1 -54h-0l-1 54h-8l-4 -54h-12c2 -14 6 -28 16 -38c-4 -4 -6 -10 -6 -18l-2 -1l0 18c0 4 -5 4 -5 0l-2 -24c0 -5 3 -8 8 -8h6z'
// Her hair, streaming behind her head in the hot wind.
const HAIR = 'M-8 -116c-6 -6 2 -18 12 -16c8 2 10 8 8 14c10 6 22 8 34 4c-10 10 -24 12 -36 10c4 8 0 18 -8 22c2 -10 -2 -18 -10 -20z'

// Where they are over the loop: [seconds, x, y, facing, tilt in degrees].
type Key = readonly [number, number, number, 1 | -1, number]

const LOOP = 64
const PATH: readonly Key[] = [
  [0, 1330, 800, -1, 0],
  [8, 1330, 800, -1, 0],
  [8.5, 1240, 730, -1, 0],
  [9, 1150, 840, -1, 0],
  [10.5, 1150, 840, -1, 0],
  [11, 1050, 760, -1, 0],
  [11.5, 950, 820, -1, 0],
  [13, 950, 820, -1, 0],
  [13.5, 840, 750, -1, 0],
  [14, 730, 850, -1, 0],
  [22, 730, 850, -1, 0],
  // The volcano goes: they run for the slope and slide down into the cave.
  [26, 440, 800, -1, 0],
  [26.5, 430, 800, -1, -24],
  [29, 270, 880, -1, -24],
  [29.5, 250, 882, -1, 0],
  [40, 250, 882, 1, 0],
  // Out again, and back up, and home to the far rock.
  [44, 440, 800, 1, 0],
  [48, 730, 850, 1, 0],
  [49, 840, 750, 1, 0],
  [49.5, 950, 820, 1, 0],
  [51, 950, 820, 1, 0],
  [51.5, 1050, 760, 1, 0],
  [52, 1150, 840, 1, 0],
  [53.5, 1150, 840, 1, 0],
  [54, 1240, 730, 1, 0],
  [54.5, 1330, 800, 1, 0],
  [64, 1330, 800, -1, 0],
]

function couple(m: Motion): string {
  const move = PATH.map(([t, x, y, f, tilt]) => `${r((t / LOOP) * 100, 3)}%{transform:translate(${x}px,${y}px) scaleX(${f}) rotate(${tilt}deg)}`).join('')
  m.keyframes('couple', move)

  // How far apart they stand: close for a hug at the start and end, a hand's reach otherwise.
  const apart = m.show('apart', LOOP, 0, [
    [0, 'transform:translateX(16px)'],
    [7, 'transform:translateX(16px)'],
    [8, 'transform:translateX(38px)'],
    [56, 'transform:translateX(38px)'],
    [57, 'transform:translateX(16px)'],
  ])
  // During the hug she turns to face him.
  const turn = m.show('turn', LOOP, 0, [
    [0, 'transform:scaleX(-1)'],
    [7.5, 'transform:scaleX(-1)'],
    [8, 'transform:scaleX(1)'],
    [56.5, 'transform:scaleX(1)'],
    [57, 'transform:scaleX(-1)'],
  ])
  // They dance on the middle block: a spin and a bounce.
  const dance = m.show('dance', LOOP, 0, [
    [0, 'transform:translateY(0)'],
    [15, 'transform:translateY(0)'],
    [15.4, 'transform:translateY(-26px)'],
    [15.8, 'transform:translateY(0)'],
    [17.4, 'transform:translateY(0)'],
    [17.8, 'transform:translateY(-26px)'],
    [18.2, 'transform:translateY(0)'],
    [19.8, 'transform:translateY(0)'],
    [20.2, 'transform:translateY(-26px)'],
    [20.6, 'transform:translateY(0)'],
  ])
  // Hidden in the cave while the bomb falls.
  const hide = m.show('hide', LOOP, 0, [
    [0, 'opacity:1'],
    [29.4, 'opacity:1'],
    [29.6, 'opacity:0'],
    [39.8, 'opacity:0'],
    [40.4, 'opacity:1'],
  ])
  const hair = `<path d="${HAIR}" fill="${BLACK}" style="transform-origin:0 -112px;${m.loop('hair', 1.8, '0%,100%{transform:rotate(0) scaleX(1)}50%{transform:rotate(6deg) scaleX(1.15)}', 0, 'ease-in-out')}"/>`
  const her = `<g style="${apart}"><g style="${turn}"><g transform="scale(.94)">${hair}<path d="${WOMAN}" fill="${BLACK}"/></g></g></g>`
  const hands = `<path d="M10 -64h28" stroke="${BLACK}" stroke-width="5" stroke-linecap="round" style="${m.show('hands', LOOP, 0, [
    [0, 'opacity:0'],
    [7.8, 'opacity:0'],
    [8, 'opacity:1'],
    [56, 'opacity:1'],
    [56.2, 'opacity:0'],
  ])}"/>`
  const heart = `<path d="M8 -150c-8 -10 -22 -2 -14 10l14 12l14 -12c8 -12 -6 -20 -14 -10z" fill="${LAVA}" style="${m.show('heart', LOOP, 0, [
    [0, 'opacity:0;transform:translateY(0)'],
    [2, 'opacity:1;transform:translateY(-10px)'],
    [6, 'opacity:0;transform:translateY(-40px)'],
    [58, 'opacity:0;transform:translateY(0)'],
    [60, 'opacity:1;transform:translateY(-10px)'],
    [63.9, 'opacity:0;transform:translateY(-40px)'],
  ])}"/>`

  return `<g style="animation:couple ${LOOP}s linear infinite;animation-delay:${m.at(LOOP)}"><g style="${hide}"><g style="${dance}"><g transform="scale(1.35)"><path d="${MAN}" fill="${BLACK}"/>${hands}${her}${heart}</g></g></g></g>`
}

// ---- the volcano and the lava ----------------------------------------------------

/** A meandering lava channel from (x, y) down the flank, as a list of points. */
function channel(seed: number, x: number, y: number, drift: number, bottom: number): [number, number][] {
  const rand = seeded(seed)
  const pts: [number, number][] = [[x, y]]
  let cx = x
  let cy = y

  while (cy < bottom) {
    cy += 18 + rand() * 14
    cx += drift * 9 + (rand() - 0.5) * 22
    pts.push([cx, Math.min(cy, bottom)])
  }

  return pts
}

function mountain(m: Motion): string {
  // The cone: rough flanks up to a broken crater rim.
  const left = ridge(51, 300, 690, 700, 262, 60, 0.55, 6)
  const rim = ridge(52, 690, 830, 262, 256, 26, 0.6, 4)
  const right = ridge(53, 830, 1240, 256, 700, 60, 0.55, 6)
  const outline = [...left, ...rim.slice(1), ...right.slice(1)]
  const cone = `<path d="${under(outline, 720)}" fill="url(#rockcone)"/>`
  // Rim light along the crater edge, and gullies running down.
  const rimLight = `<path d="${line(rim)}" stroke="#ff9a3a" stroke-width="4" fill="none" filter="url(#hot)"/>`
  const rand = seeded(54)
  let gullies = ''

  for (let i = 0; i < 14; i++) {
    const t = rand()
    const top = outline[Math.floor(t * (outline.length - 1))] ?? [760, 260]
    const len = 80 + rand() * 260
    const lean = (top[0] - 760) / 400
    gullies += `M${r(top[0])} ${r(top[1] + 6)}q${r(lean * 30 + (rand() - 0.5) * 20)} ${r(len / 2)} ${r(lean * 80)} ${r(len)}`
  }

  // Lava flows: a blurred red glow, an orange body, a yellow core, and dark crust drifting down them.
  const flows = [
    channel(55, 742, 270, -0.9, 700),
    channel(56, 790, 268, 1.1, 700),
    channel(57, 770, 280, 0.1, 680),
  ]
    .map(line)
    .join('')
  const flow =
    `<path d="${flows}" stroke="#ff2a0a" stroke-width="24" fill="none" stroke-linejoin="round" opacity=".55" filter="url(#glowwide)" style="${m.loop('flowglow', 7, '0%,100%{opacity:.6}50%{opacity:.35}', 0, 'ease-in-out')}"/>` +
    `<path d="${flows}" stroke="#ff6a14" stroke-width="10" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="${flows}" stroke="#ffd24a" stroke-width="3.5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="${flows}" stroke="#3a1208" stroke-width="5" fill="none" stroke-linejoin="round" stroke-dasharray="3 19 9 33" opacity=".4" style="${m.loop('crustflow', 9, 'from{stroke-dashoffset:0}to{stroke-dashoffset:-64}')}"/>`

  // The crater's glow, thrown up onto the plume.
  const crater = `<ellipse cx="760" cy="262" rx="120" ry="40" fill="url(#craterglow)" style="${m.loop('crater', 5, '0%,100%{opacity:1}50%{opacity:.7}', 0, 'ease-in-out')}"/>`

  // The plume: billows of ash, lit orange from below, rolling up and leaning with the wind.
  const prand = seeded(58)
  const plume = Array.from({ length: 16 }, (_, i) => {
    const rx = 70 + prand() * 50
    const ry = rx * (0.6 + prand() * 0.3)

    return `<ellipse cx="${r(760 + (prand() - 0.5) * 40)}" cy="240" rx="${r(rx)}" ry="${r(ry)}" fill="url(#ash)" opacity="0" filter="url(#billow)" style="${m.loop('plume', 32, '0%{transform:translate(0,0) scale(.4);opacity:0}8%{opacity:.85}60%{opacity:.6}100%{transform:translate(340px,-360px) scale(2.8);opacity:0}', i * 2)}"/>`
  }).join('')
  // Now and then, lightning flickers inside the ash cloud.
  const bolt = `<path d="M870 60l-24 40l18 4l-30 52l12 2l-20 40" stroke="#efe6ff" stroke-width="3" fill="none" filter="url(#hot)" opacity="0" style="${m.show('ashbolt', 37, 9, [
    [0, 'opacity:0'],
    [0.05, 'opacity:1'],
    [0.2, 'opacity:.2'],
    [0.3, 'opacity:.9'],
    [0.8, 'opacity:0'],
  ])}"/>`

  // The eruption: a glowing bomb flung high with a smoking trail, landing in the lava lake.
  const bomb =
    `<g opacity="0" style="${m.show('bomb', LOOP, 22, [
      [0, 'opacity:1;transform:translate(760px,250px) scale(.6);animation-timing-function:ease-out'],
      [4, 'opacity:1;transform:translate(560px,-40px) scale(1.2);animation-timing-function:ease-in'],
      [8, 'opacity:1;transform:translate(330px,860px) scale(1.4)'],
      [8.3, 'opacity:0;transform:translate(330px,860px) scale(1.4)'],
    ])}"><path d="M0 30C10 80 -6 120 4 180" stroke="#3a2a28" stroke-width="30" stroke-linecap="round" opacity=".55" filter="url(#billow)"/>` +
    `<circle r="40" fill="#ff3a0a" opacity=".6" filter="url(#glowwide)"/><path d="M-30 -6C-28 -26 -6 -34 12 -28C30 -20 34 0 26 16C14 32 -12 32 -24 18C-30 10 -31 2 -30 -6Z" fill="#3a1408"/>` +
    `<path d="M-18 -10l10 6l-4 12M6 -20l4 14l14 2M-10 14l14 -4" stroke="#ffb02a" stroke-width="3" fill="none"/></g>` +
    `<ellipse cx="760" cy="262" rx="160" ry="70" fill="${GLOW}" opacity="0" filter="url(#glowwide)" style="${m.show('flare', LOOP, 21, [
      [0, 'opacity:0'],
      [1, 'opacity:.8'],
      [4, 'opacity:0'],
    ])}"/>` +
    [0, 1, 2, 3, 4, 5, 6, 7]
      .map(i => {
        const dx = (i - 3.5) * 34
        const dy = -70 - (i % 3) * 46

        return `<circle cx="330" cy="868" r="${6 + (i % 3) * 2}" fill="${i % 2 === 0 ? GLOW : '#ff6a14'}" opacity="0" style="${m.show(`splash${i}`, LOOP, 30, [
          [0, 'opacity:0;transform:translate(0,0)'],
          [0.2, 'opacity:1;transform:translate(0,0);animation-timing-function:ease-out'],
          [1, `opacity:1;transform:translate(${dx}px,${dy}px);animation-timing-function:ease-in`],
          [2, `opacity:0;transform:translate(${r(dx * 1.6)}px,20px)`],
        ])}"/>`
      })
      .join('')

  return plume + bolt + cone + `<path d="${gullies}" stroke="#0a0404" stroke-width="3" fill="none" opacity=".6"/>` + crater + rimLight + flow + bomb
}

/** The lava lake: molten glow under drifting plates of black crust, with cracks of fire between them. */
function lavaLake(m: Motion): string {
  const rand = seeded(5)
  let plates = ''
  let y = 884
  let row = 0

  while (y < 1010) {
    const h = 14 + row * 9
    const w = 40 + row * 26

    for (let x = -260; x < 1900; ) {
      const pw = w * (0.6 + rand() * 0.9)
      const cx = x + pw / 2
      const cy = y + h / 2 + (rand() - 0.5) * h * 0.5
      const sides = 5 + Math.floor(rand() * 4)
      const turn = rand() * Math.PI
      let d = ''

      for (let k = 0; k < sides; k++) {
        const a = turn + (k / sides) * Math.PI * 2 + (rand() - 0.5) * 0.5
        const rx = pw * (0.38 + rand() * 0.14)
        const ry = h * (0.4 + rand() * 0.2)
        d += `${k === 0 ? 'M' : 'L'}${r(cx + Math.cos(a) * rx)} ${r(cy + Math.sin(a) * ry)}`
      }
      plates += `${d}Z`
      x += pw * (0.85 + rand() * 0.25)
    }
    y += h
    row++
  }

  const lake =
    `<path d="M0 884C300 872 600 896 900 884S1400 876 1600 890V1000H0Z" fill="url(#molten)"/>` +
    `<rect y="870" width="1600" height="130" filter="url(#magma)" clip-path="url(#lakeclip)" opacity=".9"/>`
  const crust =
    `<g clip-path="url(#lakeclip)"><g style="${m.loop('crust', 60, 'from{transform:translateX(0)}to{transform:translateX(-120px)}')}">` +
    `<path d="${plates}" fill="url(#crust)" stroke="#ff7a1a" stroke-width="1.4" stroke-opacity=".55"/></g></g>`
  // Bubbles that swell, split and splash.
  const bubbles = Array.from({ length: 10 }, (_, i) => {
    const x = 80 + rand() * 1440
    const by = 900 + rand() * 80

    return `<g transform="translate(${r(x)} ${r(by)})"><circle r="9" fill="#ffd24a" stroke="#8a2a0a" stroke-width="2" style="${m.loop('bubble', 5 + (i % 3), '0%{transform:scale(0);opacity:1}70%{transform:scale(1.3);opacity:1}78%{transform:scale(1.7);opacity:0}100%{transform:scale(0);opacity:0}', rand() * 6)}"/></g>`
  }).join('')
  // Heat shimmer over the lake.
  const shimmer = `<rect y="830" width="1600" height="60" fill="url(#heat)" style="transform-origin:800px 860px;${m.loop('shim', 2.6, '0%,100%{transform:scaleY(1);opacity:.7}50%{transform:scaleY(1.4);opacity:.4}', 0, 'ease-in-out')}"/>`

  return lake + crust + bubbles + shimmer
}

function rocks(): string {
  // Basalt blocks they hop between, lit orange from the lava below; the rocky slope down to the cave.
  const block = (x: number, y: number, w: number, seed: number) => {
    const top = ridge(seed, x - w / 2, x + w / 2, y + 2, y + 2, 10, 0.5, 3).map(([px, py]) => [px, Math.min(py, y + 3)] as [number, number])
    const shape = `M${r(x - w / 2 + 4)} ${y + 96}` + top.map(([px, py]) => `L${r(px)} ${r(py)}`).join('') + `L${r(x + w / 2 - 4)} ${y + 96}Z`

    return `<path d="${shape}" fill="url(#basalt)"/><path d="M${x - w / 2 + 14} ${y + 14}v70M${x - 6} ${y + 10}v76M${x + w / 2 - 16} ${y + 16}v68" stroke="#000" stroke-width="2" opacity=".5"/><path d="${line(top)}" stroke="#ff8a3a" stroke-width="1.5" fill="none" opacity=".45"/>`
  }
  const slope = ridge(81, -20, 480, 640, 800, 40, 0.55, 6)

  return (
    `<path d="${under(slope, 1000)}" fill="url(#slope)"/><path d="${line(slope)}" stroke="#ff8a3a" stroke-width="2" fill="none" opacity=".5"/>` +
    `<path d="M60 720l40 30l-14 44M220 740l30 50l-10 40M360 800l20 40" stroke="#ff5a1a" stroke-width="2.5" fill="none" opacity=".7" filter="url(#hot)"/>` +
    // The cave: a dark mouth with a faint warm glow deep inside.
    `<path d="M176 902C176 838 218 816 260 816S334 846 334 902Z" fill="#050202"/><ellipse cx="260" cy="890" rx="44" ry="18" fill="#4a1408" filter="url(#glowwide)" opacity=".8"/>` +
    block(1330, 800, 200, 82) +
    block(1150, 840, 110, 83) +
    block(950, 820, 120, 84) +
    block(730, 850, 140, 85) +
    `<path d="M1500 1000L1440 760L1470 724L1510 706L1600 690V1000Z" fill="url(#basalt)"/>`
  )
}

function embers(m: Motion): string {
  const rand = seeded(9)

  return Array.from({ length: 40 }, (_, i) => {
    const x = rand() * 1600
    const period = 8 + rand() * 8

    return `<circle cx="${r(x)}" cy="1000" r="${r(1.5 + rand() * 2)}" fill="${i % 3 === 0 ? '#fff0b0' : GLOW}" style="${m.loop(
      'ember',
      period,
      `0%{transform:translate(0,0);opacity:0}10%{opacity:1}100%{transform:translate(${r(60 + rand() * 80)}px,-900px);opacity:0}`,
      rand() * period + i,
    )}"/>`
  }).join('')
}

function scene(seconds: number, _pulse: Pulse): string {
  const m = new Motion(seconds)
  const defs =
    `<linearGradient id="fire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0507"/><stop offset=".35" stop-color="#2e0c12"/><stop offset=".6" stop-color="#7a1c12"/><stop offset=".72" stop-color="#d0461a"/><stop offset="1" stop-color="#ff8a2a"/></linearGradient>` +
    `<linearGradient id="field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8501e"/><stop offset=".5" stop-color="#9a2c14"/><stop offset="1" stop-color="#ff7a2a"/></linearGradient>` +
    `<linearGradient id="rockcone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1a14"/><stop offset=".3" stop-color="#1e0c0a"/><stop offset="1" stop-color="#2a0e08"/></linearGradient>` +
    `<radialGradient id="craterglow"><stop offset="0" stop-color="#ffe08a"/><stop offset=".4" stop-color="#ff7a1a" stop-opacity=".8"/><stop offset="1" stop-color="#ff3a0a" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="ash" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#8a4a30"/><stop offset=".5" stop-color="#4a3232"/><stop offset="1" stop-color="#2a2226"/></radialGradient>` +
    `<linearGradient id="molten" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a1a"/><stop offset=".4" stop-color="#ffb02a"/><stop offset="1" stop-color="#ff5a14"/></linearGradient>` +
    `<linearGradient id="crust" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1810"/><stop offset="1" stop-color="#140806"/></linearGradient>` +
    `<linearGradient id="basalt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1612"/><stop offset=".55" stop-color="#120806"/><stop offset="1" stop-color="#6a220c"/></linearGradient>` +
    `<linearGradient id="slope" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a1810"/><stop offset=".6" stop-color="#1a0a08"/><stop offset="1" stop-color="#5a1c0c"/></linearGradient>` +
    `<linearGradient id="heat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb02a" stop-opacity="0"/><stop offset=".7" stop-color="#ffb02a" stop-opacity=".25"/><stop offset="1" stop-color="#ffb02a" stop-opacity="0"/></linearGradient>` +
    `<clipPath id="lakeclip"><path d="M0 884C300 872 600 896 900 884S1400 876 1600 890V1000H0Z"/></clipPath>` +
    `<filter id="magma" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .05" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .9  0 0 0 0 .4  0 0 0 2.2 -1.1"/></filter>` +
    `<filter id="hot" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` +
    `<filter id="glowwide" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>` +
    `<filter id="billow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>`

  // Ash clouds hanging over everything, their undersides lit by the fire.
  const ash =
    `<path d="M0 0H1600V150C1400 200 1200 130 1000 180S600 120 400 170S100 130 0 160Z" fill="#1a0c10" opacity=".9"/>` +
    `<path d="M0 160C100 130 400 170 400 170S600 120 1000 180S1400 200 1600 150V190C1400 240 1200 170 1000 220S600 160 400 210S100 170 0 200Z" fill="#5a1c14" opacity=".55" filter="url(#billow)"/>`

  const body =
    `<rect width="1600" height="1000" fill="url(#fire)"/>` +
    ash +
    mountain(m) +
    `<path d="M0 700C300 650 500 700 800 684S1300 650 1600 700V900H0Z" fill="url(#field)"/>` +
    lavaLake(m) +
    rocks() +
    couple(m) +
    embers(m)

  return svg(body, m.css(), defs)
}

export const volcano: World = {
  id: 'volcano',
  name: 'Magma',
  blurb: 'A realistic erupting volcano: a couple in silhouette plays by the lava, hops between blocks, and slides into a cave when it erupts.',
  alt: 'A volcano at dusk in silhouette against glowing lava: two black figures, a man and a woman with streaming hair, hug, hop from block to block hand in hand and dance, then slide down into a cave when a magma bomb erupts, and climb back out.',
  scheme: 'dark',
  focus: 1150,
  colors: theme,
  problems,
  style: STYLE,
  glass: { blur: 10, tint: '#140b0a', opacity: 0.45 },
  sound: {
    ambience: {
      reverb: 0.5,
      layers: [
        { wave: 'brown', drone: true, gain: 0.25, filter: { type: 'lowpass', hz: 120, to: 220 } },
        { wave: 'crackle', scatter: 2, gain: 0.08, filter: { type: 'highpass', hz: 1200 } },
        { wave: 'brown', scatter: 0.06, gain: 0.2, attack: 0.05, release: 1.5, filter: { type: 'lowpass', hz: 300 } },
        { wave: 'sine', notes: ['C2', 'G2'], drone: true, gain: 0.05 },
      ],
    },
    cues: {
      send: { layers: [{ wave: 'brown', gain: 0.25, attack: 0.01, release: 0.4, filter: { type: 'lowpass', hz: 400, to: 1200 } }] },
      done: { reverb: 0.6, layers: [{ wave: 'triangle', notes: ['C4', 'G4', 'C5'], step: 0.1, gain: 0.14, release: 0.8 }] },
    },
  },
  scene,
}
