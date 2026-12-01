// Oni: a dark, realistic night standoff. On the right a samurai in profile,
// lacquered shoulder armor, flowing haori with 侍 faded on its back, 鬼斬 on
// his scabbard, his blade low and ready, catching a cold edge of moonlight.
// On the left a huge demon leans in out of the dark: cracked horns, a wild
// mane, a ridged brow over burning slit eyes, a mouth full of fangs, smoke
// seeping between its teeth. Now and then it breathes fire, and the firelight
// washes over the samurai. Words appear in brushed vertical script.

import type { ThemeStyle } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { Motion } from '../motion.js'
import type { Pulse, World } from '../world.js'
import { grain, line, r, ridge, seeded, svg, under } from '../world.js'

const CRIMSON = '#b02232'
const JP = `font-family="'Hiragino Mincho ProN','Yu Mincho','Noto Serif CJK JP','Noto Serif JP',serif"`
const FIRE_CYCLE = 48
const FIRE_AT = 20

const { theme, problems } = makeColors({
  label: 'Oni',
  only: 'dark',
  roles: { accent: '#8fb8d8', danger: '#e04a5a', success: '#6fc98a', warning: '#e8a84a', pro: '#a88cd0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0a090e',
        'surface-1': '#100e15',
        'surface-2': '#14121a',
        'surface-3': '#1a1720',
        'text-primary': '#efe9e0',
        'text-secondary': '#cfc6ba',
        'text-muted': '#a89e92',
      },
    },
  },
})

// Black lacquer and a thin line of gold, like a scabbard.
const STYLE: ThemeStyle = {
  Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24 },
  Heading: { fontFamily: ['serif'], fontWeight: 'bold', letterSpacing: 2, color: '#d8b46a' },
  UserMessage: {
    backgroundColor: '#1e0c10',
    color: '#efe9e0',
    radius: 4,
    padding: 16,
    borderColor: '#8a2a34',
    borderWidth: 1,
    shadow: { x: 0, y: 6, blur: 18, color: '#00000088' },
  },
  AssistantMessage: {
    backgroundColor: '#0f0d13',
    color: '#efe9e0',
    radius: 4,
    padding: 18,
    borderColor: '#d8b46a55',
    borderWidth: 1,
    shadow: { x: 0, y: 8, blur: 22, color: '#000000aa' },
  },
  ToolUse: { fontFamily: ['mono'], color: '#cfc6ba', backgroundColor: '#0a090eee', radius: 2, borderColor: '#d8b46a33', borderWidth: 1, paddingX: 8 },
}

/** The fire's timeline, shared by the flames and the light they throw. */
function fireShow(m: Motion, name: string, peak: string, rest: string, delay = 0): string {
  return m.show(name, FIRE_CYCLE, FIRE_AT + delay, [
    [0, rest],
    [0.8, peak],
    [3.4, peak],
    [4.6, rest],
  ])
}

// ---- the samurai ----------------------------------------------------------------

function warrior(m: Motion): string {
  const wind = (name: string, amount: number, period: number, origin: string, offset = 0) =>
    `transform-origin:${origin};${m.loop(name, period, `0%,100%{transform:skewX(0) rotate(0)}50%{transform:skewX(${-amount}deg) rotate(${amount / 4}deg)}`, offset, 'ease-in-out')}`

  // The haori, flaring behind him in the wind, crimson lining at the hem, 侍 faded on its back.
  const haori =
    `<g style="${wind('haori', 6, 6, '20px -430px')}">` +
    `<path d="M-14 -432C40 -420 120 -330 160 -190C176 -130 186 -80 206 -36C156 -22 96 -28 56 -44C40 -130 16 -280 -14 -432Z" fill="url(#haori)"/>` +
    `<path d="M24 -400C60 -330 96 -230 118 -110M60 -380C96 -300 130 -210 150 -100" stroke="#05050a" stroke-width="3" fill="none" opacity=".55"/>` +
    `<path d="M56 -44C96 -28 156 -22 206 -36L210 -26C160 -12 96 -16 52 -32Z" fill="#6a1420"/>` +
    `<text x="110" y="-220" ${JP} font-size="58" font-weight="900" fill="#b8975a" opacity=".32" transform="rotate(16 110 -220)">侍</text>` +
    `<path d="M-14 -432C40 -420 120 -330 160 -190C176 -130 186 -80 206 -36" stroke="#9ab4d0" stroke-width="1.5" fill="none" opacity=".35"/></g>`

  // Hakama: wide pleated trousers, the front leg forward in a low stance.
  const hakama =
    `<path d="M-50 -262L56 -262C72 -170 90 -80 100 0L32 0C22 -60 12 -100 2 -132C-20 -90 -54 -40 -112 0L-156 -4C-124 -62 -84 -160 -50 -262Z" fill="url(#hakama)"/>` +
    `<path d="M-30 -258C-50 -180 -84 -90 -128 -4M-8 -258C-18 -200 -30 -150 -50 -100M22 -258C34 -180 48 -100 62 -2M40 -258C56 -180 72 -100 84 -2" stroke="#0a0a10" stroke-width="2.5" fill="none" opacity=".8"/>` +
    `<path d="M-160 -4h40l6 8h-50zM28 0h44l4 8h-50z" fill="#16141a"/><path d="M-152 -6h30M34 -2h32" stroke="#d8d0c0" stroke-width="3" opacity=".6"/>`

  const obi = `<path d="M-52 -268h110l-2 22h-108z" fill="#4a1018"/><path d="M-52 -262h110" stroke="#8a2a34" stroke-width="1.5"/>`

  // Kimono over the chest, the white under-collar showing.
  const torso =
    `<path d="M-46 -264C-60 -320 -56 -392 -30 -432L32 -434C48 -382 54 -320 56 -264Z" fill="url(#kimono)"/>` +
    `<path d="M-28 -430L6 -330L30 -432" stroke="#d8d0c0" stroke-width="5" fill="none"/><path d="M-24 -430L6 -340L26 -432" stroke="#1a1a26" stroke-width="3" fill="none"/>` +
    `<path d="M-40 -300C-30 -290 -10 -292 10 -300M-44 -340C-30 -330 0 -334 20 -344" stroke="#05050a" stroke-width="2" fill="none" opacity=".6"/>`

  // Scabbard at the hip, angled back, 鬼斬 in gold.
  const saya =
    `<path d="M18 -254L214 -336L220 -322L26 -238Z" fill="url(#lacquer)"/><path d="M18 -254L214 -336" stroke="#5a5460" stroke-width="1" opacity=".6"/>` +
    `<path d="M14 -258l10 22" stroke="#b8975a" stroke-width="5"/>` +
    `<text x="0" y="0" ${JP} font-size="15" font-weight="700" fill="#c8a868" transform="translate(110 -286) rotate(-23)">鬼 斬</text>`

  // Lacquered shoulder plates, laced in crimson.
  const sode = (() => {
    let plates = ''

    for (let i = 0; i < 5; i++) {
      const y = -424 + i * 13
      plates += `<path d="M${-22 - i * 2} ${y}h${60 + i * 3}l-2 12h${-58 - i * 3}z" fill="${i % 2 === 0 ? '#241418' : '#2c181c'}"/>`
      plates += `<path d="M${-18 - i * 2} ${y + 6}h${54 + i * 3}" stroke="${CRIMSON}" stroke-width="1.5" stroke-dasharray="2 5" opacity=".9"/>`
    }

    return `<g transform="rotate(-8 10 -400)">${plates}<path d="M-24 -424h64" stroke="#8a7a6a" stroke-width="1.5" opacity=".5"/></g>`
  })()

  // The blade: low and ready, pointing at the demon, a faint cold edge.
  const katana =
    `<path d="M-128 -292C-230 -250 -330 -206 -470 -146L-474 -154C-336 -218 -232 -262 -126 -300Z" fill="#6fc0e8" opacity=".25" filter="url(#bladeglow)" style="${m.loop('bladeglow', 5, '0%,100%{opacity:.25}50%{opacity:.12}', 0, 'ease-in-out')}"/>` +
    `<path d="M-128 -292C-230 -250 -330 -206 -470 -146L-474 -154C-336 -218 -232 -262 -126 -300Z" fill="url(#steel)"/>` +
    `<path d="M-140 -292C-230 -254 -330 -210 -450 -156" stroke="#f4f8fc" stroke-width="1" stroke-dasharray="14 6 4 6" fill="none" opacity=".8"/>` +
    `<ellipse cx="-128" cy="-296" rx="5" ry="15" fill="#2a2420" transform="rotate(-24 -128 -296)"/><ellipse cx="-128" cy="-296" rx="3" ry="11" fill="#8a7050" transform="rotate(-24 -128 -296)"/>` +
    `<path d="M-124 -302L-68 -324L-62 -310L-118 -288Z" fill="#1a1418"/><path d="M-116 -300l6 -10l6 10l6 -10l6 10l6 -10l6 10l6 -10l6 10" stroke="#d8d0c0" stroke-width="1.5" fill="none" transform="rotate(-22 -100 -305)"/>`

  // Arms forward to the hilt: wide sleeves, dark armored forearms, both hands on the grip.
  const arms =
    `<path d="M-14 -414C-40 -380 -62 -350 -70 -320L-40 -300C-30 -330 -10 -360 8 -384Z" fill="url(#kimono)"/>` +
    `<path d="M-58 -334L-98 -312L-90 -298L-48 -318Z" fill="#1e1a22"/><path d="M-60 -328l-30 16M-66 -322l-26 14" stroke="#3a3440" stroke-width="1.5"/>` +
    `<path d="M12 -406C2 -366 -26 -336 -50 -316L-34 -300C-6 -322 24 -352 32 -392Z" fill="#14141e"/>` +
    `<path d="M-40 -316L-72 -306L-66 -294L-34 -302Z" fill="#1e1a22"/>` +
    `<ellipse cx="-98" cy="-306" rx="11" ry="9" fill="url(#skin)"/><ellipse cx="-72" cy="-300" rx="11" ry="9" fill="url(#skin)"/>` +
    `<path d="M-104 -310c4 -2 8 0 10 4M-78 -304c4 -2 8 0 10 4" stroke="#7a4a32" stroke-width="1.2" fill="none"/>`

  // The head in profile, facing left: a hard face, topknot, stubble, a crimson hachimaki with tails in the wind.
  const head =
    `<path d="M-6 -434L14 -434L16 -448L-4 -448Z" fill="url(#skin)"/>` +
    `<path d="M12 -508C-8 -518 -32 -512 -40 -494L-42 -482C-40 -478 -44 -474 -50 -464L-46 -458C-44 -456 -44 -454 -43 -452L-46 -448L-42 -444C-44 -440 -42 -436 -36 -432C-26 -428 -12 -432 -2 -440L10 -446C18 -460 22 -486 12 -508Z" fill="url(#skin)"/>` +
    // Shadowed cheek and jaw, stubble.
    `<path d="M-30 -462C-24 -450 -14 -440 -2 -440L10 -446C16 -458 18 -470 16 -478C6 -470 -14 -464 -30 -462Z" fill="#7a4a32" opacity=".45"/>` +
    `<path d="M-40 -440C-30 -432 -14 -434 -2 -442" stroke="#2a1a14" stroke-width="4" fill="none" opacity=".55"/>` +
    // Brow, eye and mouth.
    `<path d="M-42 -484L-22 -489" stroke="#120c0a" stroke-width="3.5"/><path d="M-37 -479C-32 -482 -26 -482 -22 -478C-27 -475 -33 -475 -37 -479Z" fill="#e8e0d4"/><circle cx="-31" cy="-478.5" r="2.4" fill="#1a1008"/><path d="M-38 -480C-32 -483 -26 -483 -21 -479" stroke="#120c0a" stroke-width="1.6" fill="none"/>` +
    `<path d="M-45 -446h7" stroke="#4a2a1e" stroke-width="1.5"/><path d="M-10 -486C-4 -480 -2 -472 -4 -466" stroke="#7a4a32" stroke-width="1.5" fill="none"/>` +
    // Hair: tied back, a topknot, loose strands blowing behind.
    `<path d="M-40 -494C-36 -514 -6 -524 14 -508C24 -496 24 -470 18 -448C10 -458 6 -476 4 -486C-12 -488 -28 -490 -40 -494Z" fill="#0c0a0c"/>` +
    `<path d="M2 -514c4 -14 20 -16 26 -4c-8 0 -14 4 -18 10z" fill="#0c0a0c"/>` +
    `<g style="${wind('strands', 12, 2.6, '16px -480px', 0.4)}"><path d="M16 -480C36 -486 52 -478 66 -470M18 -470C38 -472 50 -462 60 -452M14 -460C30 -458 40 -448 46 -440" stroke="#0c0a0c" stroke-width="1.6" fill="none"/></g>` +
    // The hachimaki and its two long tails.
    `<path d="M-42 -490C-20 -496 6 -496 18 -490L18 -482C6 -488 -20 -488 -42 -482Z" fill="${CRIMSON}"/>` +
    `<g style="${wind('band', 16, 2.2, '18px -486px')}"><path d="M18 -488C52 -490 86 -478 112 -462C88 -468 60 -472 18 -480Z" fill="${CRIMSON}"/><path d="M18 -484C48 -478 76 -460 96 -440C74 -450 52 -458 18 -476Z" fill="#7a1622"/></g>` +
    // A cold rim of moonlight down the back of his head.
    `<path d="M14 -508C22 -490 22 -466 16 -446" stroke="#a8c4e0" stroke-width="1.5" fill="none" opacity=".5"/>`

  // The firelight on him when the demon breathes.
  const firelight = `<ellipse cx="-80" cy="-280" rx="260" ry="320" fill="url(#firewash)" opacity="0" style="${fireShow(m, 'washS', 'opacity:.6', 'opacity:0')}"/>`

  return (
    `<g transform="translate(1290 940) scale(1.12)"><ellipse cx="-20" cy="6" rx="190" ry="14" fill="#000" opacity=".5"/>` +
    `<g style="${m.loop('breath', 5.5, '0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}', 0, 'ease-in-out')}">` +
    haori +
    hakama +
    obi +
    torso +
    saya +
    katana +
    arms +
    sode +
    head +
    firelight +
    `</g></g>`
  )
}

// ---- the demon -----------------------------------------------------------------

function demon(m: Motion): string {
  // Massive shoulders with bony spurs, rising out of the dark at the left.
  const body =
    `<path d="M-260 1000C-220 820 -80 730 120 712C300 708 420 790 480 1000Z" fill="url(#oniskin)"/>` +
    `<path d="M40 780C140 800 240 860 280 1000M-80 800C-20 860 10 920 20 1000" stroke="#0a0204" stroke-width="10" fill="none" opacity=".55"/>` +
    `<path d="M150 724L196 650L214 734ZM250 744L312 690L310 770Z" fill="url(#horn)"/>`
  // A wild dark mane streaming back from the skull.
  const rand = seeded(17)
  let mane = ''

  for (let i = 0; i < 46; i++) {
    const sx = 120 + rand() * 200
    const sy = 200 + rand() * 300
    const ex = sx - 180 - rand() * 160
    const ey = sy + 60 + rand() * 260
    mane += `M${r(sx)} ${r(sy)}Q${r((sx + ex) / 2 - 30)} ${r((sy + ey) / 2 - 60 * rand())} ${r(ex)} ${r(ey)}`
  }
  const hair =
    `<path d="M-40 280C20 180 200 140 300 220L260 520C160 620 20 640 -80 600Z" fill="#141016"/>` +
    `<g style="${m.loop('mane', 7, '0%,100%{transform:translate(0,0)}50%{transform:translate(-6px,4px)}', 0, 'ease-in-out')}"><path d="${mane}" stroke="#2a2428" stroke-width="3" fill="none" opacity=".9"/><path d="${mane}" stroke="#4a4048" stroke-width="1" fill="none" transform="translate(4 -3)" opacity=".7"/></g>`
  // Horns: long, ridged, curving forward; one cracked near the tip.
  const horns =
    `<path d="M210 230C170 140 200 40 300 -10C276 60 270 130 290 210Z" fill="url(#horn)"/>` +
    `<path d="M196 180C214 176 236 178 252 184M196 140C214 132 240 134 256 140M210 98C228 88 250 90 266 98M232 58C246 48 262 48 276 54" stroke="#2a2016" stroke-width="3" fill="none" opacity=".7"/>` +
    `<path d="M300 -10L282 30L292 26L284 48" stroke="#0a0806" stroke-width="2" fill="none"/>` +
    `<path d="M340 250C390 180 470 150 540 160C500 190 470 230 430 290Z" fill="url(#horn)"/>` +
    `<path d="M380 220C394 228 404 240 410 252M420 190C434 196 444 206 450 218M470 168C482 172 492 180 498 190" stroke="#2a2016" stroke-width="3" fill="none" opacity=".7"/>`
  // The face, in profile facing right: a heavy brow, a hooked nose, the jaw hanging open.
  const face =
    `<path d="M40 330C80 240 260 200 400 270C440 290 470 320 478 350L470 372C490 390 500 410 512 430C528 452 546 470 544 488C540 500 520 504 506 500L512 520C540 530 566 548 576 566L560 572L440 590C452 620 470 640 560 640C566 668 540 700 500 716C430 744 300 740 200 712C100 684 20 600 20 480C20 420 28 370 40 330Z" fill="url(#oniskin)"/>` +
    // Shadows and furrows: deep brow, cheek, wrinkles across the nose.
    `<path d="M360 300C400 320 440 340 470 372C440 362 400 350 360 346C340 344 330 320 360 300Z" fill="#14040a" opacity=".85"/>` +
    `<path d="M300 420C340 440 380 470 400 520M260 470C300 500 330 540 340 590M440 410C452 420 460 436 462 452M470 440C480 450 486 462 488 474" stroke="#14040a" stroke-width="4" fill="none" opacity=".75"/>` +
    `<path d="M120 380C140 440 150 520 140 620" stroke="#14040a" stroke-width="18" fill="none" opacity=".35"/>` +
    `<path d="M200 560C240 600 300 640 360 650" stroke="#8a2a2a" stroke-width="3" fill="none" opacity=".5"/>` +
    // Bone under the skin: a cheekbone ridge, the fold from nose to mouth, a lit brow ridge.
    `<path d="M300 470C350 460 410 470 450 500" stroke="#7a2228" stroke-width="5" fill="none" opacity=".5"/><path d="M300 478C350 468 410 478 450 508" stroke="#0a0206" stroke-width="7" fill="none" opacity=".6"/>` +
    `<path d="M480 500C470 530 460 560 448 584" stroke="#0a0206" stroke-width="6" fill="none" opacity=".7"/>` +
    `<path d="M370 318C410 330 446 350 470 370" stroke="#8a3030" stroke-width="3" fill="none" opacity=".6"/>` +
    `<path d="M220 300C240 330 250 370 248 410M180 340C196 380 200 420 196 460" stroke="#0a0206" stroke-width="3" fill="none" opacity=".6"/>` +
    // An old scar across the cheek.
    `<path d="M300 380L380 480M310 396l18 -6M330 420l18 -6M350 446l18 -6" stroke="#d07a6a" stroke-width="2.5" fill="none" opacity=".55"/>` +
    // The burning eye, deep under the brow, with a slit pupil; it blinks now and then.
    `<g style="transform-origin:430px 384px;${m.loop('blink', 11, '0%,93%{transform:scaleY(1)}95%{transform:scaleY(.08)}97%,100%{transform:scaleY(1)}')}">` +
    `<ellipse cx="428" cy="384" rx="34" ry="16" fill="#ff8a1a" opacity=".55" filter="url(#eyeglow)"/>` +
    `<path d="M398 384C412 370 444 370 458 382C444 396 412 398 398 384Z" fill="url(#eye)"/><path d="M428 372C424 380 424 390 428 396C432 390 432 380 428 372Z" fill="#0a0204"/></g>`
  // The open mouth: a dark throat lit faintly from inside, rows of long fangs, two great tusks.
  const mouth =
    `<path d="M440 590L560 572C556 600 552 620 560 640C470 640 452 620 440 590Z" fill="#1a0204"/>` +
    `<ellipse cx="480" cy="608" rx="40" ry="16" fill="#ff5a1a" opacity=".35" filter="url(#eyeglow)" style="${m.loop('throat', 3, '0%,100%{opacity:.35}50%{opacity:.18}', 0, 'ease-in-out')}"/>` +
    [452, 470, 488, 506, 524, 542].map((x, i) => `<path d="M${x} ${588 - i * 3}l${7} ${20 + (i % 2) * 8}l${7} ${-22 - (i % 2) * 8}z" fill="url(#fang)"/>`).join('') +
    [470, 492, 514, 536].map((x, i) => `<path d="M${x} ${640}l7 ${-16 - (i % 2) * 6}l7 ${16 + (i % 2) * 6}z" fill="url(#fang)"/>`).join('') +
    `<path d="M548 574C560 600 564 626 556 650L546 600Z" fill="url(#fang)"/><path d="M440 640C444 610 452 586 466 572L458 620Z" fill="url(#fang)"/>` +
    // Drool.
    `<path d="M500 640C500 660 498 676 502 690" stroke="#c8b0a8" stroke-width="2" fill="none" opacity=".5" style="${m.loop('drool', 6, '0%{transform:scaleY(.4)}70%{transform:scaleY(1.2)}100%{transform:scaleY(.4)}', 0, 'ease-in')};transform-origin:500px 640px"/>`
  // Smoke seeping from the nostril and between the teeth, always.
  const smoke = [0, 1, 2, 3]
    .map(i => `<ellipse cx="${i % 2 === 0 ? 520 : 540}" cy="${i % 2 === 0 ? 496 : 600}" rx="${16 + i * 4}" ry="${12 + i * 3}" fill="#4a4248" opacity="0" filter="url(#smokeblur)" style="${m.loop('seep', 7, '0%{transform:translate(0,0) scale(.4);opacity:0}25%{opacity:.5}100%{transform:translate(90px,-200px) scale(2.6);opacity:0}', i * 1.75)}"/>`)
    .join('')
  // Its own fire, lighting the face from below as it breathes.
  const glow = `<ellipse cx="500" cy="620" rx="260" ry="200" fill="url(#firewash)" opacity="0" style="${fireShow(m, 'washD', 'opacity:.75', 'opacity:0')}"/>`
  // A red rim of light along the brow and nose, from the embers.
  const rim = `<path d="M400 270C440 290 470 320 478 350L470 372C490 390 500 410 512 430C528 452 546 470 544 488" stroke="#e04a2a" stroke-width="2.5" fill="none" opacity=".55"/>`

  return (
    `<g style="${m.loop('loom', 11, '0%,100%{transform:translate(0,0)}50%{transform:translate(10px,-8px)}', 0, 'ease-in-out')}">` +
    body +
    hair +
    horns +
    face +
    mouth +
    rim +
    smoke +
    glow +
    `</g>` +
    `<rect x="-40" y="0" width="700" height="1000" fill="url(#shroud)"/>`
  )
}

/** The fire it breathes: layered tongues of flame from white-hot to deep red, then rolling smoke. */
function fire(m: Motion): string {
  const tongue = (color: string, len: number, spread: number, delay: number, blur: boolean) =>
    `<path d="M0 0C${len * 0.2} ${-spread} ${len * 0.5} ${-spread * 1.3} ${len * 0.8} ${-spread * 0.6}C${len * 0.9} ${-spread * 0.3} ${len * 0.85} 0 ${len} ${spread * 0.2}C${len * 0.82} ${spread * 0.5} ${len * 0.9} ${spread * 1.1} ${len * 0.7} ${spread * 1.2}C${len * 0.4} ${spread * 1.2} ${len * 0.2} ${spread * 0.8} 0 0Z" fill="${color}"${blur ? ' filter="url(#flameblur)"' : ''} style="transform-origin:0 0;${m.loop(
      `flick${delay}`,
      0.9,
      '0%,100%{transform:scale(1,1)}50%{transform:scale(1.05,.9)}',
      delay,
      'ease-in-out',
    )}"/>`
  const flames =
    `<g transform="translate(556 608) rotate(-6)"><g opacity="0" style="${fireShow(m, 'fire', 'opacity:1;transform:scaleX(1)', 'opacity:0;transform:scaleX(.08)')};transform-origin:0 0">` +
    tongue('#7a0e08', 720, 110, 0, true) +
    tongue('#d0300c', 640, 84, 0.15, true) +
    tongue('#ff7a1a', 520, 60, 0.3, false) +
    tongue('#ffc24a', 380, 36, 0.45, false) +
    tongue('#fff2c8', 200, 16, 0.6, false) +
    `</g></g>`
  const smoke = [0, 1, 2, 3, 4, 5]
    .map(i => `<ellipse cx="${700 + i * 90}" cy="${590 - (i % 2) * 30}" rx="${70 + i * 12}" ry="${50 + i * 8}" fill="#2a2228" opacity="0" filter="url(#smokeblur)" style="${m.show(`fsmoke${i}`, FIRE_CYCLE, FIRE_AT + 3 + i * 0.3, [
      [0, 'opacity:0;transform:translate(0,0)'],
      [1.2, 'opacity:.6'],
      [9, 'opacity:0;transform:translate(60px,-160px)'],
    ])}"/>`)
    .join('')
  const sparks = Array.from({ length: 16 }, (_, i) => {
    const rand = seeded(i + 40)
    const dx = 300 + rand() * 500
    const dy = -60 - rand() * 220

    return `<circle cx="600" cy="600" r="${r(1.5 + rand() * 2)}" fill="#ffc24a" opacity="0" style="${m.show(`fspark${i}`, FIRE_CYCLE, FIRE_AT + 0.6 + rand() * 2.6, [
      [0, 'opacity:0;transform:translate(0,0)'],
      [0.1, 'opacity:1'],
      [2.4, `opacity:0;transform:translate(${r(dx)}px,${r(dy)}px)`],
    ])}"/>`
  }).join('')

  return smoke + flames + sparks
}

/** Their words, brushed in vertical script beside each of them, fading in and out. */
function words(m: Motion): string {
  const lines: readonly (readonly [string, number, number])[] = [
    ['人の子よ', 660, 150],
    ['覚悟しろ', 1530, 260],
    ['喰ろうてやる', 660, 150],
    ['斬る', 1530, 260],
  ]
  const cycle = 96

  return lines
    .map(([text, x, y], i) => {
      const glyphs = [...text].map((ch, k) => `<text x="${x}" y="${y + k * 46}" ${JP} font-size="40" font-weight="700" text-anchor="middle" fill="#efe6d8">${ch}</text>`).join('')

      return `<g opacity="0" filter="url(#ink)" style="${m.show(`say${i}`, cycle, 4 + i * 7, [
        [0, 'opacity:0'],
        [1, 'opacity:.85'],
        [5, 'opacity:.85'],
        [6.5, 'opacity:0'],
      ])}">${glyphs}</g>`
    })
    .join('')
}

function backdrop(m: Motion): string {
  // A dim moon, half hidden by drifting cloud.
  const moon =
    `<circle cx="1000" cy="170" r="170" fill="url(#moonhalo)"/><circle cx="1000" cy="170" r="58" fill="#cfc6b2" opacity=".42"/>` +
    `<path d="M980 150a10 8 0 1 0 1 0M1020 190a14 10 0 1 0 1 0" fill="#a89e8a" opacity=".5"/>`
  const cloud = (y: number, w: number, period: number, offset: number, opacity: number) =>
    `<g style="${m.loop(`cloud${offset}`, period, 'from{transform:translateX(-800px)}to{transform:translateX(1800px)}', offset)}"><ellipse cx="0" cy="${y}" rx="${w}" ry="${w * 0.14}" fill="#1a1622" opacity="${opacity}" filter="url(#cloudblur)"/><ellipse cx="${w * 0.4}" cy="${y - 14}" rx="${w * 0.6}" ry="${w * 0.1}" fill="#242030" opacity="${opacity}" filter="url(#cloudblur)"/></g>`
  const mountains = ridge(91, -60, 1660, 600, 620, 260, 0.58, 7)
  const hills = ridge(92, -60, 1660, 700, 690, 90, 0.5, 6)
  // A pagoda on the far ridge, and dark pines.
  const pagoda =
    `<g transform="translate(1120 660)" fill="#0e0c14">` +
    [0, 1, 2, 3].map(i => `<path d="M${-46 + i * 9} ${-i * 34}h${92 - i * 18}l${14 - i * 2} -10h${-120 + i * 22}z"/><rect x="${-30 + i * 7}" y="${-i * 34 - 34}" width="${60 - i * 14}" height="24"/>`).join('') +
    `<rect x="-2" y="-170" width="4" height="40"/><rect x="-38" y="0" width="76" height="20"/>` +
    `<rect x="-6" y="-120" width="12" height="8" fill="#c86a2a" opacity=".6"/></g>`
  const prand = seeded(93)
  let pines = ''

  for (let i = 0; i < 26; i++) {
    const x = prand() * 1600
    const h = 40 + prand() * 70
    const y = 700 - Math.sin(x / 300) * 6
    pines += `M${r(x)} ${r(y - h)}L${r(x - h * 0.22)} ${r(y - h * 0.35)}L${r(x - h * 0.1)} ${r(y - h * 0.38)}L${r(x - h * 0.3)} ${r(y)}L${r(x + h * 0.3)} ${r(y)}L${r(x + h * 0.1)} ${r(y - h * 0.38)}L${r(x + h * 0.22)} ${r(y - h * 0.35)}Z`
  }
  // Low fog drifting over the ground.
  const fog = [0, 1, 2]
    .map(i => `<ellipse cx="800" cy="${760 + i * 70}" rx="1100" ry="40" fill="#8a8aa0" opacity=".08" filter="url(#cloudblur)" style="${m.loop(`fog${i}`, 50 + i * 20, '0%,100%{transform:translateX(-120px)}50%{transform:translateX(120px)}', i * 13, 'ease-in-out')}"/>`)
    .join('')
  const ground = ridge(94, -60, 1660, 900, 930, 40, 0.5, 6)

  return (
    `<rect width="1600" height="1000" fill="url(#night)"/>` +
    moon +
    cloud(150, 460, 160, 0, 0.9) +
    cloud(220, 340, 210, 70, 0.8) +
    `<path d="${under(mountains, 1000)}" fill="url(#range)"/>` +
    pagoda +
    `<path d="${under(hills, 1000)}" fill="#0c0b12"/><path d="${pines}" fill="#08070c"/>` +
    fog +
    `<path d="${under(ground, 1000)}" fill="url(#stone)"/><path d="${line(ground)}" stroke="#4a4458" stroke-width="1.5" fill="none" opacity=".5"/>` +
    `<rect y="860" width="1600" height="140" filter="url(#grit)" clip-path="url(#groundclip)" opacity=".8"/>`
  )
}

function petals(m: Motion): string {
  const rand = seeded(3)

  return Array.from({ length: 12 }, (_, i) => {
    const x = 700 + rand() * 1000
    const period = 14 + rand() * 10

    return `<path d="M0 0c4 -5 9 -5 11 0c-2 5 -7 5 -11 0z" fill="#b87a88" opacity=".7" style="${m.loop(
      'petal',
      period,
      `from{transform:translate(${r(x)}px,-20px) rotate(0)}to{transform:translate(${r(x - 700)}px,1020px) rotate(720deg)}`,
      rand() * period + i,
    )}"/>`
  }).join('')
}

function scene(seconds: number, _pulse: Pulse): string {
  const m = new Motion(seconds)
  const ground = ridge(94, -60, 1660, 900, 930, 40, 0.5, 6)
  const defs =
    `<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#040408"/><stop offset=".55" stop-color="#100e1a"/><stop offset=".85" stop-color="#221420"/><stop offset="1" stop-color="#2a1218"/></linearGradient>` +
    `<radialGradient id="moonhalo"><stop offset="0" stop-color="#bcb4a4" stop-opacity=".16"/><stop offset="1" stop-color="#bcb4a4" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="range" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1a28"/><stop offset="1" stop-color="#0e0c14"/></linearGradient>` +
    `<linearGradient id="stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22202c"/><stop offset="1" stop-color="#0a090e"/></linearGradient>` +
    `<clipPath id="groundclip"><path d="${under(ground, 1000)}"/></clipPath>` +
    grain('grit', 0.9, 0.5, 4) +
    `<linearGradient id="haori" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22202e"/><stop offset=".6" stop-color="#141320"/><stop offset="1" stop-color="#0a0a12"/></linearGradient>` +
    `<linearGradient id="hakama" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2a36"/><stop offset=".5" stop-color="#1c1c26"/><stop offset="1" stop-color="#121218"/></linearGradient>` +
    `<linearGradient id="kimono" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#26283a"/><stop offset="1" stop-color="#101220"/></linearGradient>` +
    `<linearGradient id="lacquer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3440"/><stop offset="1" stop-color="#0a080c"/></linearGradient>` +
    `<linearGradient id="skin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d8a882"/><stop offset=".6" stop-color="#b07a58"/><stop offset="1" stop-color="#6a4430"/></linearGradient>` +
    `<linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8eef4"/><stop offset=".5" stop-color="#8a96a4"/><stop offset="1" stop-color="#4a5260"/></linearGradient>` +
    `<radialGradient id="oniskin" cx=".8" cy=".62" r=".85"><stop offset="0" stop-color="#5e121a"/><stop offset=".35" stop-color="#36080e"/><stop offset=".75" stop-color="#16040a"/><stop offset="1" stop-color="#080205"/></radialGradient><linearGradient id="shroud" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#040306" stop-opacity=".95"/><stop offset=".45" stop-color="#040306" stop-opacity=".55"/><stop offset="1" stop-color="#040306" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="horn" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#6a5a42"/><stop offset=".6" stop-color="#3a3024"/><stop offset="1" stop-color="#120e0a"/></linearGradient>` +
    `<radialGradient id="eye"><stop offset="0" stop-color="#fff0a0"/><stop offset=".5" stop-color="#ffb02a"/><stop offset="1" stop-color="#c84a0a"/></radialGradient>` +
    `<linearGradient id="fang" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8ccb0"/><stop offset="1" stop-color="#8a7a60"/></linearGradient>` +
    `<radialGradient id="firewash"><stop offset="0" stop-color="#ff8a2a" stop-opacity=".55"/><stop offset=".6" stop-color="#ff5a1a" stop-opacity=".18"/><stop offset="1" stop-color="#ff5a1a" stop-opacity="0"/></radialGradient>` +
    `<filter id="bladeglow" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>` +
    `<filter id="eyeglow" x="-80%" y="-120%" width="260%" height="340%"><feGaussianBlur stdDeviation="6"/></filter>` +
    `<filter id="flameblur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>` +
    `<filter id="smokeblur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="12"/></filter>` +
    `<filter id="cloudblur" x="-20%" y="-100%" width="140%" height="300%"><feGaussianBlur stdDeviation="14"/></filter>` +
    `<filter id="ink" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation=".6"/></filter>`

  const body = backdrop(m) + demon(m) + fire(m) + warrior(m) + petals(m) + words(m)

  return svg(body, m.css(), defs)
}

export const samurai: World = {
  id: 'samurai',
  name: 'Oni',
  blurb: 'A dark, realistic standoff: a samurai with his blade low faces a huge, terrifying demon that breathes fire.',
  alt: 'A dark night under a dim, cloud-veiled moon: on the right a samurai in profile in a flowing haori marked 侍, armored shoulder and katana held low; on the left a huge demon with cracked horns, a wild mane, burning slit eyes and a mouth of fangs, smoke seeping from it, now and then breathing fire that lights up the samurai.',
  scheme: 'dark',
  focus: 1260,
  colors: theme,
  problems,
  style: STYLE,
  glass: { blur: 10, tint: '#0a090e', opacity: 0.45 },
  sound: {
    ambience: {
      reverb: 0.7,
      layers: [
        { wave: 'sine', notes: ['D2', 'A2'], drone: true, gain: 0.08, tremolo: { hz: 0.12, depth: 0.5 } },
        { wave: 'pink', drone: true, gain: 0.06, filter: { type: 'bandpass', hz: 700, to: 1400 } },
        { wave: 'bell', notes: ['D4', 'E4', 'G4', 'A4', 'C5'], scatter: 0.06, gain: 0.06, release: 3 },
        { wave: 'brown', scatter: 0.03, gain: 0.16, attack: 0.6, release: 2.5, filter: { type: 'lowpass', hz: 160 } },
      ],
    },
    cues: {
      send: { layers: [{ wave: 'white', gain: 0.12, attack: 0.01, release: 0.18, filter: { type: 'bandpass', hz: 3000, to: 8000 } }] },
      done: { reverb: 0.8, layers: [{ wave: 'bell', notes: ['A4', 'D5'], step: 0.2, gain: 0.16, release: 2.2 }] },
    },
  },
  scene,
}
