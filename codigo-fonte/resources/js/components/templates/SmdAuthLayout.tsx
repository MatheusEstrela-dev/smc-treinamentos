import type { ReactNode } from 'react'
import { Head } from '@inertiajs/react'
import { DandelionScene } from '@/components/organisms/DandelionScene'

interface SmdAuthLayoutProps {
    title: string
    children: ReactNode
}

export function SmdAuthLayout({ title, children }: SmdAuthLayoutProps) {
    return (
        <>
            <Head title={title} />
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500&display=swap');

                *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
                html, body { height: 100%; }
                body { overflow-x: hidden; }

                /* ── Root page ── */
                .smd-pg {
                    --s-dark:   #2A1208;
                    --s-mid:    #7A3E25;
                    --s-accent: #B86A48;
                    --s-cream:  #FFF5EE;
                    --s-muted:  rgba(255, 245, 238, 0.55);
                    --s-rule:   rgba(255, 245, 238, 0.18);
                    --s-panel:  rgba(18, 6, 2, 0.52);
                    --s-glow:   rgba(206, 123, 89, 0.45);
                    --s-err:    rgba(255, 100, 80, 0.85);

                    min-height: 100vh;
                    background: linear-gradient(145deg, var(--s-dark) 0%, var(--s-mid) 55%, var(--s-accent) 100%);
                    position: relative;
                    overflow: hidden;
                    font-family: 'IBM Plex Mono', ui-monospace, monospace;
                    color: var(--s-cream);
                }

                /* ── Dandelion scene — full-screen seed layer ── */
                .dandelion-scene {
                    position: absolute;
                    inset: 0;
                    pointer-events: none;
                    z-index: 0;
                    overflow: hidden;
                }

                /* Plant wrapper — bottom-left corner, interactive zone */
                .dandelion-plant-wrap {
                    position: absolute;
                    left: 2%;
                    bottom: 6%;
                    width: 130px;
                    height: 202px;
                    pointer-events: all;
                    cursor: pointer;
                }

                .dandelion-plant {
                    width: 100%;
                    height: 100%;
                    color: var(--s-cream);
                    opacity: 0.38;
                    transform-origin: 49% 100%;
                    animation: dandelion-sway 7s ease-in-out infinite;
                    transition: opacity 0.35s, filter 0.35s;
                }
                .dandelion-plant-wrap:hover .dandelion-plant {
                    opacity: 0.62;
                    filter: drop-shadow(0 0 12px rgba(206, 123, 89, 0.55));
                }

                /* ── Mid/back depth layers — decorative, no interaction ── */
                .dfield-bgplant {
                    position: absolute;
                    color: var(--s-cream);
                    pointer-events: none;
                    transform-origin: 50% 100%;
                    animation: dandelion-sway 8s ease-in-out infinite;
                }
                @media (max-width: 900px) { .dfield-bgplant { display: none; } }

                /* ── Reactive field cluster ── */
                /* Container: spans all 8 plants, receives hover for group glow */
                .dfield-cluster {
                    position: absolute;
                    bottom: 0;
                    left: 10%;
                    width: 220px;
                    height: 180px;
                    pointer-events: all;
                    cursor: default;
                }
                /* Individual plant within cluster */
                .dfield-cplant {
                    position: absolute;
                    bottom: 0;
                    color: var(--s-cream);
                    pointer-events: none;
                    transform-origin: 50% 100%;
                    animation: dandelion-sway 7s ease-in-out infinite;
                    transition: filter 0.4s ease, opacity 0.4s ease;
                }
                /* Hover: entire cluster glows as one */
                .dfield-cluster:hover .dfield-cplant {
                    filter: drop-shadow(0 0 10px rgba(206, 123, 89, 0.48));
                    opacity: 1 !important;
                }
                @media (max-width: 900px) { .dfield-cluster { display: none; } }

                /* Individual flying seed
                   top/left come from inline style per seed (full-screen placement).
                   Opacity is set inline on the element; keyframe fades 0→1→0.          */
                .dseed {
                    position: absolute;
                    color: var(--s-cream);
                    pointer-events: none;
                    animation-name: seed-fly;
                    animation-timing-function: cubic-bezier(0.20, 0.60, 0.40, 1.00);
                    transform-origin: center center;
                }

                /* ── Main layout grid ── */
                .smd-grid {
                    position: relative;
                    z-index: 1;
                    min-height: 100vh;
                    display: grid;
                    grid-template-columns: 55% 45%;
                }
                @media (max-width: 900px) {
                    .smd-grid { grid-template-columns: 1fr; }
                    .smd-lp   { display: none !important; }
                    .smd-rp   { padding: 2.5rem 1.5rem !important; }
                    .dandelion-scene { display: none; }
                }

                /* ── Left panel — logo ── */
                .smd-lp {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 4rem 3rem;
                }
                .smd-logo-wrap {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 1.5rem;
                    animation: smd-fade-up 0.9s cubic-bezier(.22,1,.36,1) 0.2s both;
                }
                .smd-logo {
                    width: clamp(200px, 28vw, 360px);
                    height: auto;
                    filter: drop-shadow(0 8px 32px rgba(206, 123, 89, 0.35));
                }
                .smd-tagline {
                    font-size: 0.58rem;
                    letter-spacing: 0.26em;
                    text-transform: uppercase;
                    color: var(--s-muted);
                    text-align: center;
                }

                /* ── Right panel ── */
                .smd-rp {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 3rem 3.5rem;
                }

                /* ── Glass card panel ── */
                .smd-panel {
                    background: var(--s-panel);
                    backdrop-filter: blur(18px) saturate(140%);
                    -webkit-backdrop-filter: blur(18px) saturate(140%);
                    border: 1px solid var(--s-rule);
                    border-radius: 16px;
                    padding: 2.5rem 2.75rem;
                    width: 100%;
                    max-width: 420px;
                }

                /* ── Status flash ── */
                .smd-status {
                    margin-bottom: 1.5rem;
                    padding: 0.65rem 1rem;
                    border: 1px solid rgba(206, 123, 89, 0.35);
                    background: rgba(206, 123, 89, 0.08);
                    font-size: 0.67rem;
                    color: var(--s-accent);
                    letter-spacing: 0.04em;
                    border-radius: 6px;
                }

                /* ── Tab switcher ── */
                .smd-tabs {
                    display: flex;
                    border-bottom: 1px solid var(--s-rule);
                    margin-bottom: 2rem;
                }
                .smd-tab {
                    flex: 1;
                    padding: 0.75rem 0;
                    background: transparent;
                    border: none;
                    border-bottom: 2px solid transparent;
                    cursor: pointer;
                    color: var(--s-muted);
                    font-family: 'IBM Plex Mono', ui-monospace, monospace;
                    font-size: 0.6rem;
                    letter-spacing: 0.22em;
                    text-transform: uppercase;
                    transition: color 0.2s, border-color 0.2s;
                    margin-bottom: -1px;
                }
                .smd-tab:hover { color: var(--s-cream); }
                .smd-tab-active {
                    color: var(--s-accent);
                    border-bottom-color: var(--s-accent);
                }

                /* ── Field wrapper ── */
                .smd-fw { margin-bottom: 1.5rem; }
                .smd-flabel {
                    display: block;
                    font-size: 0.55rem;
                    letter-spacing: 0.24em;
                    text-transform: uppercase;
                    color: var(--s-muted);
                    margin-bottom: 0.55rem;
                    transition: color 0.2s;
                }
                .smd-fw:focus-within .smd-flabel { color: var(--s-accent); }
                .smd-ferror {
                    font-size: 0.58rem;
                    color: var(--s-err);
                    margin-top: 0.4rem;
                    letter-spacing: 0.04em;
                    display: flex;
                    align-items: center;
                    gap: 0.3rem;
                }

                /* ── Icon-prefixed input pill ── */
                .smd-input-wrap {
                    display: flex;
                    align-items: center;
                    background: rgba(255, 245, 238, 0.07);
                    border: 1px solid var(--s-rule);
                    border-radius: 8px;
                    transition: border-color 0.25s, box-shadow 0.25s;
                }
                .smd-input-wrap:focus-within {
                    border-color: var(--s-accent);
                    box-shadow: 0 0 0 3px var(--s-glow);
                }
                .smd-err-wrap {
                    border-color: var(--s-err) !important;
                }
                .smd-input-icon {
                    width: 40px;
                    flex-shrink: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: var(--s-muted);
                }
                .smd-finput {
                    flex: 1;
                    background: transparent;
                    border: none;
                    padding: 0.75rem 0.9rem 0.75rem 0;
                    font-family: 'IBM Plex Mono', ui-monospace, monospace;
                    font-size: 0.875rem;
                    color: var(--s-cream);
                    outline: none;
                    -webkit-appearance: none;
                }
                .smd-finput::placeholder { color: var(--s-muted); }

                /* ── Submit button ── */
                .sbtn {
                    width: 100%;
                    background: var(--s-accent);
                    color: var(--s-cream);
                    font-family: 'IBM Plex Mono', ui-monospace, monospace;
                    font-size: 0.66rem;
                    letter-spacing: 0.24em;
                    text-transform: uppercase;
                    border: none;
                    border-radius: 8px;
                    padding: 1rem 1.5rem;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.6rem;
                    position: relative;
                    overflow: hidden;
                    transition: background 0.25s, letter-spacing 0.3s;
                    font-weight: 500;
                }
                .sbtn:hover:not(:disabled) {
                    background: #d98a6a;
                    letter-spacing: 0.3em;
                }
                .sbtn:disabled { opacity: 0.38; cursor: not-allowed; }

                /* ── Keyframes ── */

                /* Plant sways gently in the breeze */
                @keyframes dandelion-sway {
                    0%, 100% { transform: rotate(0deg); }
                    35%      { transform: rotate(1.4deg); }
                    70%      { transform: rotate(-0.9deg); }
                }

                /* Seed drifts LEFT → RIGHT then fades.
                   Opacity goes 1 → 0 and is multiplied by the inline opacity on .dseed.
                   var(--tx)/var(--ty)/var(--tr) are set via inline style per seed.       */
                @keyframes seed-fly {
                    0%   {
                        transform: translate(0px, 0px) rotate(0deg);
                        opacity: 0;
                    }
                    6%   { opacity: 1; }
                    80%  { opacity: 0.6; }
                    100% {
                        transform: translate(var(--tx), var(--ty)) rotate(var(--tr));
                        opacity: 0;
                    }
                }

                @keyframes smd-fade-up {
                    from { opacity: 0; transform: translateY(16px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes fade-up {
                    from { opacity: 0; transform: translateY(16px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes fade-in {
                    from { opacity: 0; }
                    to   { opacity: 1; }
                }
                @keyframes spin { to { transform: rotate(360deg); } }

                /* ── Animation utilities ── */
                .fu   { animation: fade-up 0.65s cubic-bezier(.22,1,.36,1) both; opacity: 0; }
                .fu-0 { animation-delay: 0.07s; }
                .fu-1 { animation-delay: 0.15s; }
                .fu-2 { animation-delay: 0.23s; }
                .fu-3 { animation-delay: 0.31s; }
                .fu-4 { animation-delay: 0.39s; }
                .fi   { animation: fade-in 0.5s ease both; opacity: 0; }
                .fi-0 { animation-delay: 0.04s; }
            `}</style>

            <div className="smd-pg">
                {/* Dandelion plant — bottom-left, seeds drift rightward */}
                <DandelionScene />

                {/* Two-column grid */}
                <div className="smd-grid">
                    {/* Left panel — logo */}
                    <div className="smd-lp">
                        <div className="smd-logo-wrap">
                            <img
                                src="/image.png"
                                alt="SMC — Sociedade Mineira de Cultura"
                                className="smd-logo"
                            />
                            <p className="smd-tagline">Controle de Treinamentos Corporativos</p>
                        </div>
                    </div>

                    {/* Right panel — form */}
                    <div className="smd-rp">
                        {children}
                    </div>
                </div>
            </div>
        </>
    )
}
