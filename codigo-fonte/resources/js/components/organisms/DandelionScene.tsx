import { useState, useCallback } from 'react'

function seedRandom(seed: number): number {
    const x = Math.sin(seed + 1) * 10000
    return x - Math.floor(x)
}

/* ─── Types ─────────────────────────────────────────────────────────────── */
interface FlyingSeed {
    id: number
    startTop: string
    startLeft: string
    tx: number
    ty: number
    tr: number
    tilt: number
    dur: number
    delay: number
    size: number
    opacity: number
    burst: boolean
}

type FilamentState = 'full' | 'blown-right' | 'blown-left' | 'sparse' | 'stub'

interface ClusterPlantCfg {
    id: string
    leftPx: number
    h: number
    w: number
    lean: number
    dur: number
    delay: number
    opacity: number
    stemD: string
    headR: number
    filState: FilamentState
    leafD: string | null
    leafD2: string | null
}

// Mid/back plants are positioned directly in the scene (not inside a container)
interface ScenePlantCfg {
    id: string
    left: string      // percentage of viewport
    bottom: string    // percentage — higher = further away
    h: number
    w: number
    lean: number
    dur: number
    delay: number
    opacity: number
    stemD: string
    headR: number
    filState: FilamentState
    leafD: string | null
}

/* ─── Ambient seeds ─────────────────────────────────────────────────────── */
const AMBIENT: FlyingSeed[] = [
    { id: 0,  startTop: '55%', startLeft: '-4%', tx: 230, ty: -30, tilt:  15, tr:  18, dur: 14, delay:  0,  size: 90, opacity: 0.30, burst: false },
    { id: 1,  startTop: '22%', startLeft: '0%',  tx: 210, ty:  20, tilt: -20, tr: -12, dur: 16, delay:  4,  size: 74, opacity: 0.28, burst: false },
    { id: 2,  startTop: '78%', startLeft: '1%',  tx: 220, ty: -55, tilt:  28, tr:  22, dur: 12, delay:  9,  size: 65, opacity: 0.26, burst: false },
    { id: 3,  startTop: '7%',  startLeft: '5%',  tx: 200, ty:  35, tilt: -12, tr:  14, dur: 13, delay:  2,  size: 58, opacity: 0.26, burst: false },
    { id: 4,  startTop: '42%', startLeft: '8%',  tx: 195, ty: -25, tilt:  22, tr: -18, dur: 15, delay:  7,  size: 50, opacity: 0.24, burst: false },
    { id: 5,  startTop: '90%', startLeft: '6%',  tx: 215, ty: -40, tilt:  -8, tr:  20, dur: 11, delay: 11,  size: 44, opacity: 0.28, burst: false },
    { id: 6,  startTop: '15%', startLeft: '16%', tx: 185, ty:  40, tilt:  30, tr: -15, dur: 14, delay:  5,  size: 40, opacity: 0.22, burst: false },
    { id: 7,  startTop: '60%', startLeft: '13%', tx: 190, ty: -60, tilt: -18, tr:  24, dur: 12, delay:  3,  size: 36, opacity: 0.24, burst: false },
    { id: 8,  startTop: '32%', startLeft: '20%', tx: 180, ty: -15, tilt:  10, tr: -10, dur: 15, delay:  8,  size: 32, opacity: 0.20, burst: false },
    { id: 9,  startTop: '10%', startLeft: '28%', tx: 170, ty:  20, tilt: -25, tr:  16, dur: 11, delay:  1,  size: 28, opacity: 0.20, burst: false },
    { id: 10, startTop: '48%', startLeft: '25%', tx: 175, ty: -35, tilt:  18, tr: -20, dur: 13, delay:  6,  size: 24, opacity: 0.20, burst: false },
    { id: 11, startTop: '73%', startLeft: '30%', tx: 165, ty:  30, tilt: -10, tr:  18, dur: 14, delay: 10,  size: 26, opacity: 0.20, burst: false },
    { id: 12, startTop: '20%', startLeft: '38%', tx: 160, ty: -25, tilt:  22, tr: -14, dur: 10, delay:  3,  size: 22, opacity: 0.18, burst: false },
    { id: 13, startTop: '5%',  startLeft: '42%', tx: 155, ty:  15, tilt: -14, tr:  12, dur: 13, delay:  7,  size: 18, opacity: 0.17, burst: false },
    { id: 14, startTop: '55%', startLeft: '40%', tx: 160, ty: -45, tilt:  25, tr: -22, dur: 12, delay:  2,  size: 20, opacity: 0.18, burst: false },
    { id: 15, startTop: '12%', startLeft: '52%', tx: 140, ty:  10, tilt: -18, tr:  10, dur: 11, delay:  5,  size: 16, opacity: 0.16, burst: false },
    { id: 16, startTop: '30%', startLeft: '56%', tx: 135, ty: -20, tilt:  12, tr: -12, dur: 14, delay:  9,  size: 14, opacity: 0.15, burst: false },
    { id: 17, startTop: '3%',  startLeft: '62%', tx: 125, ty:  25, tilt: -10, tr:  15, dur: 12, delay:  4,  size: 13, opacity: 0.14, burst: false },
    { id: 18, startTop: '38%', startLeft: '10%', tx: 195, ty:  10, tilt:  -5, tr:  20, dur: 10, delay: 13,  size: 38, opacity: 0.22, burst: false },
    { id: 19, startTop: '86%', startLeft: '22%', tx: 180, ty: -50, tilt:  20, tr: -15, dur: 15, delay:  7,  size: 30, opacity: 0.22, burst: false },
]

/* ─── Reactive cluster — 8 unique plants ───────────────────────────────── */
// Each plant differs in: height, lean, stem curve, puffball state, leaf presence.
// Taller plants sit "in front" (depth illusion). Left: 10% offset from interactive plant.
const CLUSTER_PLANTS: ClusterPlantCfg[] = [
    // A — tall, slight left lean, full globe, 1 left leaf, S-curve
    {
        id: 'cA', leftPx: 8,   h: 158, w: 42, lean: -4,  dur: 6.8, delay: 0.0, opacity: 0.30,
        stemD: 'M30 196 C28 162 24 128 26 96 C28 64 29 46 30 28',
        headR: 22, filState: 'full',
        leafD: 'M27 130 C14 120 7 105 12 93 C21 105 25 120 27 130Z', leafD2: null,
    },
    // B — medium, right lean, right hemisphere only (blown-right), 1 right leaf, slight C
    {
        id: 'cB', leftPx: 30,  h: 86,  w: 30, lean:  8,  dur: 7.5, delay: 1.1, opacity: 0.22,
        stemD: 'M30 196 C31 175 32 155 31 130 C31 108 30 82 30 28',
        headR: 18, filState: 'blown-right',
        leafD: 'M31 145 C45 135 52 120 47 108 C39 120 33 135 31 145Z', leafD2: null,
    },
    // C — tallest, nearly straight, full globe, 2 leaves (depth anchor)
    {
        id: 'cC', leftPx: 54,  h: 172, w: 44, lean: -1,  dur: 5.9, delay: 1.8, opacity: 0.33,
        stemD: 'M30 196 C29 158 27 115 28 78 C29 52 30 40 30 28',
        headR: 22, filState: 'full',
        leafD:  'M28 148 C15 138 8 122 13 110 C22 122 26 137 28 148Z',
        leafD2: 'M32 118 C45 108 52 92 47 80 C38 92 33 107 32 118Z',
    },
    // D — short, strong left lean, stub (nearly bare), no leaf, straight stem
    {
        id: 'cD', leftPx: 86,  h: 60,  w: 24, lean: -11, dur: 8.2, delay: 0.5, opacity: 0.18,
        stemD: 'M30 196 C30 178 30 158 30 138 C30 108 30 70 30 28',
        headR: 14, filState: 'stub',
        leafD: null, leafD2: null,
    },
    // E — medium-tall, slight right lean, left hemisphere (blown-left), 1 right leaf, gentle S
    {
        id: 'cE', leftPx: 104, h: 115, w: 36, lean:  3,  dur: 7.0, delay: 1.3, opacity: 0.26,
        stemD: 'M30 196 C30 168 31 138 30 110 C30 84 30 56 30 28',
        headR: 20, filState: 'blown-left',
        leafD: 'M31 132 C44 122 51 108 46 96 C38 108 33 122 31 132Z', leafD2: null,
    },
    // F — medium, heavily wind-bent right, sparse (mostly blown), 1 right leaf
    {
        id: 'cF', leftPx: 130, h: 78,  w: 28, lean:  12, dur: 6.4, delay: 2.1, opacity: 0.20,
        stemD: 'M30 196 C32 174 35 152 34 126 C33 104 31 74 30 28',
        headR: 18, filState: 'sparse',
        leafD: 'M33 148 C47 140 55 124 49 112 C41 124 35 139 33 148Z', leafD2: null,
    },
    // G — short-medium, left lean, blown-right, 1 left leaf, C-curve
    {
        id: 'cG', leftPx: 154, h: 68,  w: 26, lean: -6,  dur: 7.8, delay: 0.7, opacity: 0.18,
        stemD: 'M30 196 C27 175 24 154 26 128 C28 104 29 78 30 28',
        headR: 16, filState: 'blown-right',
        leafD: 'M28 140 C16 132 9 118 14 106 C22 118 26 132 28 140Z', leafD2: null,
    },
    // H — tall, slight right lean, full globe, 1 left leaf, S-curve
    {
        id: 'cH', leftPx: 176, h: 142, w: 40, lean:  2,  dur: 6.6, delay: 1.5, opacity: 0.27,
        stemD: 'M30 196 C29 162 27 122 28 90 C29 62 30 46 30 28',
        headR: 21, filState: 'full',
        leafD: 'M28 128 C15 118 8 103 13 91 C22 103 26 118 28 128Z', leafD2: null,
    },
]

/* ─── Stem & leaf path constants ────────────────────────────────────────── */
const ST0 = 'M30 196 C28 162 24 128 26 96 C28 64 29 46 30 28'   // S-left
const ST1 = 'M30 196 C32 162 36 128 34 96 C32 64 31 46 30 28'   // S-right
const ST2 = 'M30 196 C26 168 22 140 25 108 C28 78 29 52 30 28'  // C-left
const ST3 = 'M30 196 C30 175 30 148 30 118 C30 85 30 54 30 28'  // Straight
const LL  = 'M28 140 C16 130 9 116 14 104 C22 116 26 130 28 140Z'   // leaf left
const LR  = 'M32 140 C44 130 51 116 46 104 C38 116 34 130 32 140Z'  // leaf right

/* ─── Mid-ground layer — 19 plants (bottom 2–4%, h 45–92px) ────────────── */
// Gradual: left edge most visible (0.28), fades rightward (0.12). 5 extra near left corner.
const MID_PLANTS: ScenePlantCfg[] = [
    // ── Extra visible plants concentrated at the left corner ──
    { id:'mx0', left:'1%',  bottom:'2%', h:92, w:29, lean:-3,  dur:7.0, delay:0.2, opacity:0.26, stemD:ST2, headR:16, filState:'full',        leafD:LL   },
    { id:'mx1', left:'3%',  bottom:'4%', h:70, w:22, lean: 5,  dur:7.4, delay:1.0, opacity:0.24, stemD:ST0, headR:14, filState:'blown-right',  leafD:null },
    { id:'mx2', left:'7%',  bottom:'3%', h:82, w:26, lean:-6,  dur:6.9, delay:0.6, opacity:0.25, stemD:ST1, headR:15, filState:'full',        leafD:LR   },
    { id:'mx3', left:'11%', bottom:'2%', h:62, w:20, lean: 4,  dur:7.6, delay:1.8, opacity:0.22, stemD:ST3, headR:13, filState:'blown-left',  leafD:LL   },
    { id:'mx4', left:'15%', bottom:'4%', h:76, w:24, lean:-5,  dur:7.2, delay:0.9, opacity:0.21, stemD:ST2, headR:14, filState:'full',        leafD:null },
    // ── Original 14 plants with boosted opacity, gradual rightward fade ──
    { id:'m0',  left:'2%',  bottom:'3%', h:72, w:23, lean:-5,  dur:7.2, delay:0.4, opacity:0.24, stemD:ST0, headR:14, filState:'full',        leafD:LL   },
    { id:'m1',  left:'6%',  bottom:'2%', h:52, w:17, lean: 7,  dur:8.0, delay:1.3, opacity:0.20, stemD:ST1, headR:12, filState:'blown-right',  leafD:LR   },
    { id:'m2',  left:'10%', bottom:'4%', h:80, w:26, lean:-2,  dur:6.8, delay:0.8, opacity:0.23, stemD:ST0, headR:15, filState:'full',        leafD:null },
    { id:'m3',  left:'14%', bottom:'2%', h:48, w:15, lean: 9,  dur:7.5, delay:1.8, opacity:0.18, stemD:ST2, headR:11, filState:'blown-left',  leafD:LR   },
    { id:'m4',  left:'18%', bottom:'3%', h:68, w:22, lean:-8,  dur:6.5, delay:0.2, opacity:0.20, stemD:ST3, headR:13, filState:'sparse',      leafD:null },
    { id:'m5',  left:'22%', bottom:'4%', h:78, w:25, lean: 3,  dur:7.8, delay:1.0, opacity:0.19, stemD:ST1, headR:14, filState:'full',        leafD:LL   },
    { id:'m6',  left:'26%', bottom:'2%', h:45, w:14, lean:-6,  dur:8.4, delay:2.2, opacity:0.16, stemD:ST0, headR:11, filState:'blown-right',  leafD:null },
    { id:'m7',  left:'30%', bottom:'3%', h:62, w:20, lean: 5,  dur:7.1, delay:0.6, opacity:0.17, stemD:ST2, headR:13, filState:'full',        leafD:LR   },
    { id:'m8',  left:'33%', bottom:'4%', h:74, w:24, lean:-4,  dur:6.9, delay:1.5, opacity:0.16, stemD:ST3, headR:14, filState:'blown-left',  leafD:LL   },
    { id:'m9',  left:'36%', bottom:'2%', h:50, w:16, lean:10,  dur:7.6, delay:2.8, opacity:0.14, stemD:ST1, headR:10, filState:'sparse',      leafD:null },
    { id:'m10', left:'39%', bottom:'3%', h:58, w:19, lean:-3,  dur:7.3, delay:1.1, opacity:0.15, stemD:ST0, headR:12, filState:'full',        leafD:null },
    { id:'m11', left:'42%', bottom:'4%', h:46, w:15, lean: 7,  dur:8.1, delay:0.3, opacity:0.13, stemD:ST2, headR:10, filState:'stub',        leafD:null },
    { id:'m12', left:'4%',  bottom:'4%', h:85, w:27, lean: 2,  dur:6.6, delay:1.7, opacity:0.26, stemD:ST1, headR:15, filState:'blown-right',  leafD:LL   },
    { id:'m13', left:'8%',  bottom:'2%', h:55, w:18, lean:-9,  dur:7.9, delay:2.5, opacity:0.20, stemD:ST3, headR:12, filState:'full',        leafD:LR   },
]

/* ─── Background layer — 12 plants (bottom 5–8%, h 20–42px) ────────────── */
// More visible than before (0.08–0.18). Gradual fade rightward.
const BACK_PLANTS: ScenePlantCfg[] = [
    { id:'b0',  left:'3%',  bottom:'6%', h:36, w:12, lean:-3,  dur:8.5, delay:0.5, opacity:0.16, stemD:ST0, headR:8, filState:'full',        leafD:null },
    { id:'b1',  left:'7%',  bottom:'7%', h:24, w:8,  lean: 5,  dur:9.0, delay:1.4, opacity:0.13, stemD:ST1, headR:6, filState:'blown-right',  leafD:null },
    { id:'b2',  left:'12%', bottom:'5%', h:42, w:13, lean:-6,  dur:8.2, delay:2.0, opacity:0.17, stemD:ST2, headR:9, filState:'full',        leafD:null },
    { id:'b3',  left:'16%', bottom:'7%', h:28, w:9,  lean: 8,  dur:9.3, delay:0.8, opacity:0.13, stemD:ST3, headR:7, filState:'blown-left',  leafD:null },
    { id:'b4',  left:'20%', bottom:'6%', h:38, w:12, lean:-2,  dur:8.7, delay:1.9, opacity:0.15, stemD:ST0, headR:8, filState:'full',        leafD:null },
    { id:'b5',  left:'24%', bottom:'8%', h:22, w:7,  lean: 6,  dur:9.5, delay:0.3, opacity:0.12, stemD:ST1, headR:6, filState:'sparse',      leafD:null },
    { id:'b6',  left:'28%', bottom:'6%', h:34, w:11, lean:-7,  dur:8.4, delay:2.6, opacity:0.13, stemD:ST2, headR:8, filState:'blown-right',  leafD:null },
    { id:'b7',  left:'32%', bottom:'7%', h:26, w:8,  lean: 4,  dur:9.1, delay:1.2, opacity:0.11, stemD:ST3, headR:6, filState:'full',        leafD:null },
    { id:'b8',  left:'36%', bottom:'5%', h:40, w:13, lean:-4,  dur:8.8, delay:0.7, opacity:0.12, stemD:ST0, headR:9, filState:'full',        leafD:null },
    { id:'b9',  left:'40%', bottom:'8%', h:20, w:6,  lean: 9,  dur:9.6, delay:2.3, opacity:0.09, stemD:ST1, headR:5, filState:'blown-left',  leafD:null },
    { id:'b10', left:'43%', bottom:'6%', h:30, w:10, lean:-5,  dur:8.6, delay:1.6, opacity:0.10, stemD:ST2, headR:7, filState:'stub',        leafD:null },
    { id:'b11', left:'10%', bottom:'8%', h:32, w:10, lean: 2,  dur:9.2, delay:0.9, opacity:0.14, stemD:ST3, headR:7, filState:'full',        leafD:null },
]

let _id = 1000

/* ─── Filament angle helpers per state ─────────────────────────────────── */
function outerAngles(state: FilamentState, headR: number): Array<{ angle: number; r: number }> {
    switch (state) {
        case 'full':
            return Array.from({ length: 24 }, (_, i) => ({ angle: (i / 24) * 360, r: headR }))
        case 'blown-right':
            // Left hemisphere only (wind blew right side away)
            return Array.from({ length: 14 }, (_, i) => ({ angle: 90 + (i / 13) * 180, r: headR }))
        case 'blown-left':
            // Right hemisphere only
            return Array.from({ length: 14 }, (_, i) => ({ angle: -90 + (i / 13) * 180, r: headR }))
        case 'sparse':
            return [18, 62, 118, 180, 228, 285, 325, 42].map(angle => ({ angle, r: headR }))
        case 'stub':
            return [-72, -18, 38, 98].map(angle => ({ angle, r: 10 }))
    }
}

function innerAngles(state: FilamentState, headR: number): Array<{ angle: number; r: number }> {
    const r = Math.round(headR * 0.54)
    switch (state) {
        case 'full':
            return Array.from({ length: 14 }, (_, i) => ({ angle: (i / 14) * 360, r }))
        case 'blown-right':
            return Array.from({ length: 8 }, (_, i) => ({ angle: 100 + (i / 7) * 160, r }))
        case 'blown-left':
            return Array.from({ length: 8 }, (_, i) => ({ angle: -80 + (i / 7) * 160, r }))
        case 'sparse':
            return [45, 135, 225, 310].map(angle => ({ angle, r }))
        case 'stub':
            return []
    }
}

function makeBurst(big: boolean): FlyingSeed[] {
    const count = big ? 14 : 9
    return Array.from({ length: count }, (_, i) => {
        const t = i / (count - 1)
        const angle = -65 + t * 120
        const rad = (angle * Math.PI) / 180
        const dist = (big ? 210 : 155) + Math.random() * 120
        return {
            id: _id++,
            startTop:  'calc(94% - 145px)',
            startLeft: 'calc(2% + 55px)',
            tx: Math.round(Math.cos(rad) * dist),
            ty: Math.round(-Math.sin(rad) * dist),
            tilt: Math.round(-30 + Math.random() * 60),
            tr:   Math.round(-20 + Math.random() * 40),
            dur:  (big ? 1.8 : 2.6) + Math.random() * 1.5,
            delay: i * (big ? 0.04 : 0.07),
            size: 12 + Math.floor(Math.random() * 18),
            opacity: 0.55 + Math.random() * 0.20,
            burst: true,
        }
    })
}

function makeClusterBurst(): FlyingSeed[] {
    return Array.from({ length: 7 }, (_, i) => {
        const t = i / 6
        const angle = -105 + t * 90  // upward arc, slightly rightward
        const rad = (angle * Math.PI) / 180
        const dist = 80 + Math.random() * 90
        return {
            id: _id++,
            startTop:  'calc(100% - 128px)',
            startLeft: 'calc(10% + 107px)',
            tx: Math.round(Math.cos(rad) * dist),
            ty: Math.round(-Math.sin(rad) * dist),
            tilt: Math.round(-30 + Math.random() * 60),
            tr:   Math.round(-20 + Math.random() * 40),
            dur:  2.2 + Math.random() * 1.6,
            delay: i * 0.06,
            size: 10 + Math.floor(Math.random() * 15),
            opacity: 0.50 + Math.random() * 0.22,
            burst: true,
        }
    })
}

/* ─── Seed SVG ───────────────────────────────────────────────────────────── */
function SeedSvg({ tilt = 0 }: { tilt?: number }) {
    const cx = 30, cy = 28
    const len = 18

    return (
        <svg
            viewBox="0 0 60 90"
            fill="none"
            style={{
                width: '100%',
                height: '100%',
                transform: `rotate(${tilt}deg)`,
                transformOrigin: '50% 31%',
            }}
        >
            <path
                d={`M${cx} ${cy} C${cx - 1} ${cy + 14} ${cx - 3} ${cy + 28} ${cx - 4} ${cy + 46}`}
                stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"
            />
            {Array.from({ length: 18 }, (_, i) => {
                const angle = (i / 18) * 360
                const rad = (angle * Math.PI) / 180
                const ex = cx + len * Math.sin(rad)
                const ey = cy - len * Math.cos(rad)
                return (
                    <g key={i}>
                        <line x1={cx} y1={cy} x2={ex} y2={ey}
                            stroke="currentColor" strokeWidth="0.55" strokeLinecap="round" />
                        <circle cx={ex} cy={ey} r="1.4" fill="currentColor" />
                    </g>
                )
            })}
            <circle cx={cx} cy={cy} r="2.2" fill="currentColor" />
        </svg>
    )
}

/* ─── PlantSvg — interactive plant, bottom-left ─────────────────────────── */
function PlantSvg() {
    const hx = 88, hy = 72
    const arms = Array.from({ length: 22 }, (_, i) => {
        const deg = (i / 22) * 360 - 90
        const rad = (deg * Math.PI) / 180
        const missing = deg > -25 && deg < 115
        const len = missing
            ? (seedRandom(i * 2) > 0.5 ? 0 : 27 * 0.38)
            : 27 * (0.82 + seedRandom(i * 2 + 1) * 0.18)
        if (len === 0) return null
        return {
            x1: hx + 7 * Math.cos(rad), y1: hy + 7 * Math.sin(rad),
            x2: hx + len * Math.cos(rad), y2: hy + len * Math.sin(rad),
            tipR: missing ? 1.5 : 2.8, opacity: missing ? 0.30 : 0.80, deg, missing,
        }
    })

    return (
        <svg className="dandelion-plant" viewBox="0 0 180 280" fill="none">
            <path d="M88 280 C86 248 80 215 82 182 C83 160 82 130 84 108 C85 96 86 84 88 72"
                stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M85 235 C65 222 50 200 54 182 C68 198 80 218 85 235Z" fill="currentColor" opacity="0.55" />
            <path d="M83 200 C100 188 112 170 107 154 C93 167 85 185 83 200Z" fill="currentColor" opacity="0.45" />
            <path d="M83 185 C72 175 62 162 58 148" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            {Array.from({ length: 8 }, (_, i) => {
                const r = (i / 8) * 2 * Math.PI
                return <line key={i} x1={57 + 4 * Math.cos(r)} y1={144 + 4 * Math.sin(r)}
                    x2={57 + 10 * Math.cos(r)} y2={144 + 10 * Math.sin(r)}
                    stroke="currentColor" strokeWidth="0.6" strokeLinecap="round" opacity="0.38" />
            })}
            <circle cx={hx} cy={hy} r="7" fill="currentColor" opacity="0.90" />
            {arms.map((a, i) => a && (
                <g key={i} opacity={a.opacity}>
                    <line x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2}
                        stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
                    <circle cx={a.x2} cy={a.y2} r={a.tipR} fill="currentColor" />
                    {!a.missing && ([-40, 0, 40] as number[]).map(da => {
                        const ta = ((a.deg + da) * Math.PI) / 180
                        return <line key={da} x1={a.x2} y1={a.y2}
                            x2={a.x2 + Math.cos(ta) * 5} y2={a.y2 + Math.sin(ta) * 5}
                            stroke="currentColor" strokeWidth="0.45" strokeLinecap="round" opacity="0.65" />
                    })}
                </g>
            ))}
        </svg>
    )
}

/* ─── ClusterPlantSvg — unique per-plant puffball with sphere depth illusion */
// viewBox 0 0 60 200: head at (30, 28), stem from y=196 up to y=28.
// Lean is applied as a CSS transform on the SVG (rotates from plant base).
// Two rings of filaments simulate 3D sphere: outer (full opacity) + inner (35% — rear half).
function ClusterPlantSvg({ stemD, headR, filState, lean, leafD, leafD2 }: {
    stemD: string
    headR: number
    filState: FilamentState
    lean: number
    leafD: string | null
    leafD2: string | null
}) {
    const hx = 30, hy = 28
    const outer = outerAngles(filState, headR)
    const inner = innerAngles(filState, headR)

    return (
        <svg
            viewBox="0 0 60 200"
            fill="none"
            style={{ width: '100%', height: '100%', transform: `rotate(${lean}deg)`, transformOrigin: '50% 100%' }}
        >
            {/* Stem */}
            <path d={stemD} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />

            {/* Leaves */}
            {leafD  && <path d={leafD}  fill="currentColor" opacity="0.50" />}
            {leafD2 && <path d={leafD2} fill="currentColor" opacity="0.42" />}

            {/* Inner ring — suggests rear hemisphere (depth) */}
            {inner.map(({ angle, r }, i) => {
                const rad = (angle * Math.PI) / 180
                const ex = hx + r * Math.cos(rad)
                const ey = hy + r * Math.sin(rad)
                return (
                    <g key={`in${i}`} opacity="0.35">
                        <line x1={hx} y1={hy} x2={ex} y2={ey}
                            stroke="currentColor" strokeWidth="0.45" strokeLinecap="round" />
                        <circle cx={ex} cy={ey} r="1.6" fill="currentColor" />
                    </g>
                )
            })}

            {/* Outer ring — main puffball silhouette */}
            {outer.map(({ angle, r }, i) => {
                const rad = (angle * Math.PI) / 180
                const ex = hx + r * Math.cos(rad)
                const ey = hy + r * Math.sin(rad)
                return (
                    <g key={`out${i}`}>
                        <line x1={hx} y1={hy} x2={ex} y2={ey}
                            stroke="currentColor" strokeWidth="0.55" strokeLinecap="round" />
                        <circle cx={ex} cy={ey} r="2.2" fill="currentColor" />
                    </g>
                )
            })}

            {/* Pappus center */}
            <circle cx={hx} cy={hy} r="2.8" fill="currentColor" opacity="0.92" />
        </svg>
    )
}

/* ─── Scene ──────────────────────────────────────────────────────────────── */
export function DandelionScene() {
    const [burstSeeds, setBurstSeeds] = useState<FlyingSeed[]>([])

    const handleEnter        = useCallback(() => setBurstSeeds(p => [...p, ...makeBurst(false)]), [])
    const handleClick        = useCallback((e: React.MouseEvent) => { e.stopPropagation(); setBurstSeeds(p => [...p, ...makeBurst(true)]) }, [])
    const handleClusterEnter = useCallback(() => setBurstSeeds(p => [...p, ...makeClusterBurst()]), [])
    const removeBurst        = useCallback((id: number) => setBurstSeeds(p => p.filter(s => s.id !== id)), [])

    return (
        <div className="dandelion-scene" aria-hidden="true">

            {/* Background layer — tiny ghost plants furthest away */}
            {BACK_PLANTS.map(p => (
                <div key={p.id} className="dfield-bgplant" style={{
                    left: p.left, bottom: p.bottom,
                    height: `${p.h}px`, width: `${p.w}px`,
                    opacity: p.opacity,
                    animationDuration: `${p.dur}s`,
                    animationDelay: `${p.delay}s`,
                }}>
                    <ClusterPlantSvg stemD={p.stemD} headR={p.headR} filState={p.filState} lean={p.lean} leafD={p.leafD} leafD2={null} />
                </div>
            ))}

            {/* Mid layer — faint plants between back and front */}
            {MID_PLANTS.map(p => (
                <div key={p.id} className="dfield-bgplant" style={{
                    left: p.left, bottom: p.bottom,
                    height: `${p.h}px`, width: `${p.w}px`,
                    opacity: p.opacity,
                    animationDuration: `${p.dur}s`,
                    animationDelay: `${p.delay}s`,
                }}>
                    <ClusterPlantSvg stemD={p.stemD} headR={p.headR} filState={p.filState} lean={p.lean} leafD={p.leafD} leafD2={null} />
                </div>
            ))}

            {/* Reactive field cluster — 8 uniquely shaped front plants */}
            <div className="dfield-cluster" onMouseEnter={handleClusterEnter}>
                {CLUSTER_PLANTS.map(p => (
                    <div
                        key={p.id}
                        className="dfield-cplant"
                        style={{
                            left:              `${p.leftPx}px`,
                            height:            `${p.h}px`,
                            width:             `${p.w}px`,
                            opacity:            p.opacity,
                            animationDuration: `${p.dur}s`,
                            animationDelay:    `${p.delay}s`,
                        }}
                    >
                        <ClusterPlantSvg
                            stemD={p.stemD}
                            headR={p.headR}
                            filState={p.filState}
                            lean={p.lean}
                            leafD={p.leafD}
                            leafD2={p.leafD2}
                        />
                    </div>
                ))}
            </div>

            {/* Interactive plant — bottom-left */}
            <div className="dandelion-plant-wrap" onMouseEnter={handleEnter} onClick={handleClick} title="Soprar">
                <PlantSvg />
            </div>

            {/* All seeds: ambient loop + burst on interaction */}
            {([...AMBIENT, ...burstSeeds] as FlyingSeed[]).map(seed => (
                <div
                    key={seed.id}
                    className="dseed"
                    style={{
                        top:  seed.startTop,
                        left: seed.startLeft,
                        '--tx': `${seed.tx}px`,
                        '--ty': `${seed.ty}px`,
                        '--tr': `${seed.tr}deg`,
                        width:                `${seed.size}px`,
                        height:               `${seed.size * 1.5}px`,
                        opacity:               seed.opacity,
                        animationDuration:    `${seed.dur}s`,
                        animationDelay:       `${seed.delay}s`,
                        animationIterationCount: seed.burst ? 1 : 'infinite',
                        animationFillMode:    seed.burst ? 'forwards' : 'both',
                    } as React.CSSProperties}
                    onAnimationEnd={seed.burst ? () => removeBurst(seed.id) : undefined}
                >
                    <SeedSvg tilt={seed.tilt} />
                </div>
            ))}
        </div>
    )
}
