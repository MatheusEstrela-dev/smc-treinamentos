import { useState, useEffect, type ReactNode } from 'react'
import { Head } from '@inertiajs/react'

interface AuthLayoutProps {
    title: string
    leftPanel: ReactNode
    children: ReactNode
}

function useFormattedDate() {
    const [today, setToday] = useState('')
    useEffect(() => {
        setToday(new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase())
    }, [])
    return today
}

export function AuthLayout({ title, leftPanel, children }: AuthLayoutProps) {
    const today = useFormattedDate()
    return (
        <>
            <Head title={title} />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400;1,600&family=IBM+Plex+Mono:wght@300;400;500&display=swap');

                :root {
                    --cream  : #f4efe5;
                    --cream2 : #ece5d4;
                    --ink    : #0c0a08;
                    --ink2   : #1e1a16;
                    --amber  : #b45309;
                    --amber2 : #92400e;
                    --muted  : #9c8c7a;
                    --rule   : rgba(12,10,8,0.11);
                    --faint  : rgba(12,10,8,0.04);
                }

                *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
                html, body { height: 100%; }
                body { background: var(--cream); overflow-x: hidden; }

                /* Paper grain overlay */
                body::after {
                    content: '';
                    position: fixed; inset: 0;
                    pointer-events: none; z-index: 9999;
                    opacity: 0.45;
                    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E");
                }

                .pg {
                    background: var(--cream);
                    color: var(--ink);
                    min-height: 100vh;
                    display: grid;
                    grid-template-rows: 4px auto 1fr auto;
                    font-family: 'IBM Plex Mono', ui-monospace, monospace;
                }

                /* Top rule — gradient ink→amber */
                .top-rule {
                    background: linear-gradient(90deg, var(--ink) 60%, var(--amber) 100%);
                    transform-origin: left;
                    animation: grow-x 1s cubic-bezier(.22,1,.36,1) both;
                }

                /* ── Header ── */
                .hdr {
                    padding: 1.1rem 2.5rem;
                    border-bottom: 1px solid var(--rule);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .hdr-left { display: flex; align-items: center; gap: 0.7rem; }
                .live-dot {
                    width: 5px; height: 5px; border-radius: 50%;
                    background: var(--amber);
                    animation: blink 2.4s ease-in-out infinite;
                }

                /* ── Main grid ── */
                .main-grid {
                    display: grid;
                    grid-template-columns: 56% 44%;
                }
                @media (max-width: 920px) {
                    .main-grid { grid-template-columns: 1fr; }
                    .lp { display: none !important; }
                    .rp { padding: 3rem 1.75rem !important; }
                    .hdr, .ftr { padding: 1rem 1.5rem; }
                }

                /* ── LEFT PANEL ── */
                .lp {
                    padding: 3.5rem 3.5rem 3rem 3rem;
                    border-right: 1px solid var(--rule);
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    overflow: hidden;
                    position: relative;
                }

                /* Horizontal ledger lines */
                .lp::before {
                    content: '';
                    position: absolute; inset: 0;
                    background-image: repeating-linear-gradient(
                        to bottom,
                        transparent 0px,
                        transparent calc(3.8rem - 1px),
                        rgba(12,10,8,0.045) calc(3.8rem - 1px),
                        rgba(12,10,8,0.045) 3.8rem
                    );
                    pointer-events: none;
                }

                /* Giant italic watermark */
                .wm {
                    position: absolute;
                    bottom: -3rem; right: -1.5rem;
                    font-family: 'Cormorant Garamond', Georgia, serif;
                    font-style: italic; font-weight: 300;
                    font-size: 22rem; line-height: 1;
                    color: transparent;
                    -webkit-text-stroke: 1px rgba(12,10,8,0.055);
                    user-select: none; pointer-events: none;
                    letter-spacing: -0.05em;
                    animation: fade-in 2s ease 0.6s both;
                }

                /* Vertical edge text */
                .vert {
                    position: absolute;
                    left: 0.95rem; top: 50%;
                    transform: translateY(-50%) rotate(-90deg);
                    transform-origin: center;
                    font-size: 0.48rem; letter-spacing: 0.32em;
                    text-transform: uppercase; color: var(--muted);
                    opacity: 0.45; white-space: nowrap;
                    user-select: none;
                    animation: fade-in 1.2s ease 0.9s both;
                }

                /* Corner bracket marks */
                .brk { position: absolute; opacity: 0.22; }
                .brk-tl { top: 1.75rem; left: 2.2rem; animation: fade-in 0.8s ease 0.5s both; }
                .brk-br { bottom: 1.75rem; right: 1.75rem; transform: rotate(180deg); animation: fade-in 0.8s ease 0.6s both; }

                /* Display typography */
                .disp {
                    font-family: 'Cormorant Garamond', Georgia, serif;
                    font-style: italic; font-weight: 300;
                    line-height: 0.86; letter-spacing: -0.025em;
                    color: var(--ink);
                }
                .disp-out {
                    font-family: 'Cormorant Garamond', Georgia, serif;
                    font-style: italic; font-weight: 300;
                    line-height: 0.86; letter-spacing: -0.025em;
                    color: transparent;
                    -webkit-text-stroke: 1.5px var(--ink);
                }

                /* Stats row */
                .stats {
                    display: grid; grid-template-columns: repeat(3, 1fr);
                    border: 1px solid var(--rule);
                    margin-top: 2.25rem;
                }
                .stat {
                    padding: 0.8rem 1rem;
                    border-right: 1px solid var(--rule);
                    position: relative;
                }
                .stat:last-child { border-right: none; }
                .stat-v {
                    font-family: 'Cormorant Garamond', Georgia, serif;
                    font-style: italic; font-size: 1.75rem;
                    font-weight: 400; color: var(--ink);
                    line-height: 1; display: block; margin-bottom: 0.18rem;
                }
                .stat-l {
                    font-size: 0.52rem; letter-spacing: 0.18em;
                    text-transform: uppercase; color: var(--muted);
                }

                /* Feature list */
                .feats { margin-top: 1.5rem; display: flex; flex-direction: column; gap: 0.55rem; }
                .feat  { display: flex; align-items: baseline; gap: 0.55rem; font-size: 0.66rem; color: var(--muted); }
                .feat-em {
                    font-family: 'Cormorant Garamond', serif;
                    font-style: italic; color: var(--amber); font-size: 1rem; flex-shrink: 0;
                }

                /* ── RIGHT PANEL ── */
                .rp {
                    padding: 3.5rem 4rem 3rem 3.5rem;
                    display: flex; flex-direction: column; justify-content: center;
                    position: relative;
                }
                /* Subtle amber left accent */
                .rp::before {
                    content: '';
                    position: absolute; left: 0; top: 12%; bottom: 12%;
                    width: 2px;
                    background: linear-gradient(to bottom, transparent, var(--amber) 35%, var(--amber) 65%, transparent);
                    opacity: 0.28;
                }

                /* Field */
                .fw {
                    position: relative;
                    margin-bottom: 2.4rem;
                }
                .fnum {
                    position: absolute; right: -0.25rem; top: -1.1rem;
                    font-family: 'Cormorant Garamond', Georgia, serif;
                    font-style: italic; font-weight: 300;
                    font-size: 5.5rem; color: var(--amber); opacity: 0.1;
                    line-height: 1; pointer-events: none; user-select: none;
                }
                .flabel {
                    display: flex; align-items: center; gap: 0.5rem;
                    font-size: 0.56rem; letter-spacing: 0.26em;
                    text-transform: uppercase; color: var(--muted);
                    margin-bottom: 0.65rem;
                    transition: color 0.25s;
                }
                .fw:focus-within .flabel { color: var(--amber); }
                .flabel-line {
                    flex: 1; height: 1px;
                    background: var(--rule);
                    transition: background 0.3s;
                }
                .fw:focus-within .flabel-line { background: rgba(180,83,9,0.25); }

                .finput {
                    background: transparent; border: none;
                    border-bottom: 1.5px solid rgba(12,10,8,0.3);
                    border-radius: 0; width: 100%;
                    padding: 0.5rem 0 0.4rem;
                    font-family: 'IBM Plex Mono', ui-monospace, monospace;
                    font-size: 0.88rem; color: var(--ink);
                    outline: none; -webkit-appearance: none;
                    transition: border-color 0.25s;
                }
                .finput::placeholder { color: rgba(156,140,122,0.55); }
                .finput:focus { border-color: rgba(12,10,8,0.15); }
                .finput.err { border-color: rgba(220,38,38,0.5) !important; }

                /* Animated amber underline sweep on focus */
                .fline {
                    position: absolute;
                    bottom: 0; left: 0; right: 0;
                    height: 1.5px;
                    background: var(--amber);
                    transform: scaleX(0); transform-origin: left;
                    transition: transform 0.4s cubic-bezier(.22,1,.36,1);
                    pointer-events: none;
                }
                .fw:focus-within .fline { transform: scaleX(1); }
                .fw.ferr .fline { background: #dc2626; transform: scaleX(1); }

                .ferror {
                    font-size: 0.58rem; color: #dc2626;
                    margin-top: 0.4rem; letter-spacing: 0.04em;
                    display: flex; align-items: center; gap: 0.3rem;
                }

                /* Submit */
                .sbtn {
                    width: 100%;
                    background: var(--ink); color: var(--cream);
                    font-family: 'IBM Plex Mono', ui-monospace, monospace;
                    font-size: 0.66rem; letter-spacing: 0.24em;
                    text-transform: uppercase; border: none;
                    padding: 1.05rem 1.5rem; cursor: pointer;
                    display: flex; align-items: center; justify-content: center; gap: 0.6rem;
                    position: relative; overflow: hidden;
                    transition: background 0.25s, letter-spacing 0.3s;
                }
                .sbtn::before {
                    content: '';
                    position: absolute; bottom: 0; left: 0;
                    width: 0; height: 2px;
                    background: var(--amber);
                    transition: width 0.35s cubic-bezier(.22,1,.36,1);
                }
                .sbtn:hover:not(:disabled)::before { width: 100%; }
                .sbtn:hover:not(:disabled) { background: var(--ink2); letter-spacing: 0.3em; }
                .sbtn:disabled { opacity: 0.38; cursor: not-allowed; }

                /* Footer */
                .ftr {
                    padding: 0.85rem 2.5rem;
                    border-top: 1px solid var(--rule);
                    display: flex; justify-content: space-between; align-items: center;
                }

                /* ── Keyframes ── */
                @keyframes grow-x  { from { transform: scaleX(0); } to { transform: scaleX(1); } }
                @keyframes fade-up  { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
                @keyframes fade-in  { from { opacity: 0; } to { opacity: 1; } }
                @keyframes blink    { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:.3; transform:scale(.65); } }
                @keyframes spin     { to { transform: rotate(360deg); } }

                .fu   { animation: fade-up 0.65s cubic-bezier(.22,1,.36,1) both; opacity: 0; }
                .fu-0 { animation-delay: 0.07s; }
                .fu-1 { animation-delay: 0.15s; }
                .fu-2 { animation-delay: 0.23s; }
                .fu-3 { animation-delay: 0.31s; }
                .fu-4 { animation-delay: 0.39s; }
                .fu-5 { animation-delay: 0.47s; }
                .fu-6 { animation-delay: 0.55s; }
                .fi   { animation: fade-in .5s ease both; opacity: 0; }
                .fi-0 { animation-delay: 0.04s; }
            `}</style>

            <div className="pg">
                {/* Top rule */}
                <div className="top-rule" />

                {/* Header */}
                <header className="hdr fi fi-0">
                    <div className="hdr-left">
                        <div className="live-dot" />
                        <span
                            style={{
                                fontSize: '0.6rem',
                                letterSpacing: '0.24em',
                                textTransform: 'uppercase',
                                color: 'var(--muted)',
                            }}
                        >
                            SMC / Treinamentos
                        </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                        <span
                            style={{
                                fontSize: '0.56rem',
                                color: 'var(--muted)',
                                letterSpacing: '0.08em',
                            }}
                        >
                            {today}
                        </span>
                        <span
                            style={{
                                fontSize: '0.52rem',
                                color: 'var(--amber)',
                                letterSpacing: '0.1em',
                                border: '1px solid rgba(180,83,9,0.28)',
                                padding: '0.15rem 0.5rem',
                            }}
                        >
                            v2.0
                        </span>
                    </div>
                </header>

                {/* Main */}
                <main className="main-grid">
                    {leftPanel}
                    <div className="rp">{children}</div>
                </main>

                {/* Footer */}
                <footer className="ftr">
                    <span
                        style={{
                            fontSize: '0.54rem',
                            color: 'var(--muted)',
                            letterSpacing: '0.17em',
                            textTransform: 'uppercase',
                        }}
                    >
                        © 2026 SMC Treinamentos
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{ fontSize: '0.54rem', color: 'var(--muted)', letterSpacing: '0.12em' }}>
                            v2.0.0
                        </span>
                        <span style={{ fontSize: '0.54rem', color: 'var(--muted)', opacity: 0.4 }}>|</span>
                        <span style={{ fontSize: '0.54rem', color: 'var(--muted)', letterSpacing: '0.08em' }}>
                            Acesso seguro
                        </span>
                    </div>
                </footer>
            </div>
        </>
    )
}
