import { useState, useEffect } from 'react'
import { Head, router } from '@inertiajs/react'
import { TrendingUp, TrendingDown, Users, Clock, CheckCircle, BarChart3, Filter, ChevronUp, ChevronDown, X } from 'lucide-react'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import { PageHeader } from '@/components/molecules/PageHeader'
import type { PageProps } from '@/types'

// ─── Tipos ────────────────────────────────────────────────────────────────────
interface Kpis {
    horasRegistradas: string
    trendHoras: string
    trendHorasDirecao: 'up' | 'down' | 'neutral'
    sparkHoras: number[]
    treinamConcluidos: number
    trendTreinam: string
    trendTreinamDirecao: 'up' | 'down' | 'neutral'
    sparkTreinam: number[]
    funcionariosAtivos: number
    sparkFuncionarios: number[]
    taxaConclusao: string
    sparkTaxa: number[]
}

interface Filtro {
    mes: number | null
    ano: number | null
    tipo?: string | null
    status?: string | null
    siglaLoc?: string | null
    categoriaId?: number | null
    subcategoriaId?: number | null
    estabelecimento?: string | null
    situacao?: string | null
    meses: Record<number, string>
    anos: number[]
    siglas: string[]
    descricoes: Array<{ cod: number; descricao: string; sigla: string }>
    categorias: Array<{ id: number; nome: string }>
    subcategorias: Array<{ id: number; nome: string; id_categoria: number }>
    estabelecimentos: Array<{ cod: string; nome: string }>
}

interface DashboardProps extends PageProps {
    kpis: Kpis
    horasPorCategoria: Array<{ nome: string; horas: number }>
    totalHorasCat: number
    totalCategorias: number
    usuariosPorUnidade: Array<{ sigla: string; total: number }>
    totalUsuarios: number
    totalUnidades: number
    categorias: Array<{ label: string; value: number }>
    atividadeRecente: Array<{ nome: string; treinamento: string; tipo: string; status: string; data: string }>
    gestoresPorUnidade: Array<{ sigla: string; descricao: string; total_gestores: number }>
    totalGestores: number
    totalUnidadesGe: number
    evolucaoRegistros: Array<{ periodo: string; total: number }>
    granularidadeRegistros: 'dia' | 'mes'
    evolucaoHoras: Array<{ periodo: string; totalHoras: number }>
    granularidadeEvo: 'dia' | 'mes'
    filtro: Filtro
}

const PALETTE = ['#A84014', '#357574', '#7c6af7', '#f59e0b', '#ec4899', '#06b6d4', '#84cc16', '#f43f5e', '#8b5cf6']
const cor = (i: number) => PALETTE[i % PALETTE.length]

const STATUS_STYLE: Record<string, string> = {
    'Concluído':    'bg-teal/10 text-teal ring-1 ring-teal/20',
    'Em andamento': 'bg-yellow-500/10 text-yellow-400 ring-1 ring-yellow-500/20',
    'Cancelado':    'bg-red-500/10 text-red-400 ring-1 ring-red-500/20',
}

const TIPO_STYLE: Record<string, string> = {
    'TREINAMENTO': 'bg-[#A84014]/10 text-[#A84014] ring-1 ring-[#A84014]/20',
    'MENTORIA':    'bg-[#357574]/10 text-[#357574] ring-1 ring-[#357574]/20',
    'CURSO':       'bg-[#7c6af7]/10 text-[#7c6af7] ring-1 ring-[#7c6af7]/20',
}

// ─── Helpers SVG ─────────────────────────────────────────────────────────────
function normPts(vals: number[], min: number, max: number, xMin: number, xMax: number, yMin: number, yMax: number): [number, number][] {
    if (!vals || vals.length === 0) return []
    return vals.map((v, i) => [
        xMin + (i / (vals.length - 1 || 1)) * (xMax - xMin),
        yMax - ((v - min) / (max - min || 1)) * (yMax - yMin),
    ])
}
function curvePath(pts: [number, number][]): string {
    if (!pts || pts.length < 2) return ''
    let d = `M ${pts[0][0]} ${pts[0][1]}`
    for (let i = 0; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2
        d += ` C ${mx} ${pts[i][1]}, ${mx} ${pts[i + 1][1]}, ${pts[i + 1][0]} ${pts[i + 1][1]}`
    }
    return d
}
function areaPath(pts: [number, number][], yBase: number): string {
    if (!pts || pts.length < 2) return ''
    return `${curvePath(pts)} L ${pts.at(-1)![0]} ${yBase} L ${pts[0][0]} ${yBase} Z`
}

// ─── Sparkline ───────────────────────────────────────────────────────────────
function Sparkline({ values, color }: { values: number[]; color: string }) {
    const safeVals = values?.length > 1 ? values : [0, 0]
    const min = Math.min(...safeVals), max = Math.max(...safeVals)
    const pts = normPts(safeVals, min, max, 0, 56, 2, 18)
    return (
        <svg viewBox="0 0 56 20" className="h-5 w-14" preserveAspectRatio="none">
            <path d={areaPath(pts, 20)} fill={color} fillOpacity="0.15" />
            <path d={curvePath(pts)} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    )
}

// ─── KPI Card ────────────────────────────────────────────────────────────────
function KpiCard({ icon, label, value, sub, trend, trendVal, sparkValues, color }: any) {
    const [hovered, setHovered] = useState(false)
    return (
        <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
             className="relative overflow-hidden rounded-xl border border-shell-border bg-surface-base p-4 transition-all duration-200"
             style={{ boxShadow: hovered ? `0 0 20px ${color}18` : 'none', borderColor: hovered ? `${color}40` : undefined }}>
            <div className="flex items-start justify-between">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: `${color}18`, color }}>{icon}</div>
                <Sparkline values={sparkValues} color={color} />
            </div>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">{label}</p>
            <p className="mt-1 text-2xl font-extrabold text-text-primary">{value}</p>
            <div className="mt-1 flex items-center gap-1">
                {trend === 'up' ? <TrendingUp size={11} className="text-teal" /> : trend === 'down' ? <TrendingDown size={11} className="text-red-400" /> : null}
                <span className={`text-[11px] font-semibold ${trend === 'up' ? 'text-teal' : trend === 'down' ? 'text-red-400' : 'text-text-muted'}`}>{trendVal}</span>
                <span className="text-[11px] text-text-muted">{sub}</span>
            </div>
            <div className="pointer-events-none absolute bottom-0 left-0 h-px w-full transition-opacity duration-300"
                 style={{ background: `linear-gradient(90deg, transparent, ${color}60, transparent)`, opacity: hovered ? 1 : 0 }} />
        </div>
    )
}

// ─── Horas por Categoria (barras horizontais) ─────────────────────────────────
function HorasCategoriaChart({ items, totalHoras, totalCategorias }: {
    items: DashboardProps['horasPorCategoria']
    totalHoras: number
    totalCategorias: number
}) {
    const [mounted, setMounted] = useState(false)
    useEffect(() => { const t = setTimeout(() => setMounted(true), 100); return () => clearTimeout(t) }, [])

    const maxHoras = items.length ? Math.max(...items.map(i => i.horas)) : 1
    const fmt = (h: number) => h >= 1000 ? `${(h / 1000).toFixed(1)}kh` : `${h}h`

    return (
        <div className="flex flex-col rounded-xl border border-shell-border bg-surface-base p-4">
            <div className="mb-4 flex items-start justify-between">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Horas por Categoria</p>
                    <p className="mt-0.5 text-[12px] text-text-muted">
                        <span className="font-semibold text-text-primary">{fmt(totalHoras)}</span>
                        {' · '}
                        <span>{totalCategorias} categorias</span>
                    </p>
                </div>
            </div>
            <div className="flex flex-col gap-2.5 overflow-y-auto" style={{ maxHeight: 320 }}>
                {items.length === 0 && <p className="py-6 text-center text-[12px] text-text-muted">Sem dados</p>}
                {items.map((item, i) => {
                    const pct = maxHoras > 0 ? (item.horas / maxHoras) * 100 : 0
                    return (
                        <div key={item.nome} className="flex items-center gap-3">
                            <span className="w-44 shrink-0 truncate text-right text-[12px] text-text-muted">{item.nome}</span>
                            <div className="relative flex-1 h-4 overflow-hidden rounded-sm bg-white/5">
                                <div className="h-full rounded-sm transition-all duration-700"
                                     style={{ width: mounted ? `${pct}%` : '0%', background: '#A84014', transitionDelay: `${i * 40}ms` }} />
                            </div>
                            <span className="w-14 shrink-0 text-right text-[12px] font-semibold text-[#A84014]">{item.horas}h</span>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

// ─── Usuários por Unidade SEO (barras horizontais) ───────────────────────────
function UsuariosUnidadeChart({ items, totalUsuarios, totalUnidades }: {
    items: DashboardProps['usuariosPorUnidade']
    totalUsuarios: number
    totalUnidades: number
}) {
    const [mounted, setMounted] = useState(false)
    useEffect(() => { const t = setTimeout(() => setMounted(true), 150); return () => clearTimeout(t) }, [])

    const maxTotal = items.length ? Math.max(...items.map(i => i.total)) : 1
    const fmt = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n)

    return (
        <div className="flex flex-col rounded-xl border border-shell-border bg-surface-base p-4">
            <div className="mb-4 flex items-start justify-between">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Usuários por Unidade SEO</p>
                    <p className="mt-0.5 text-[12px] text-text-muted">
                        <span className="font-semibold text-text-primary">{totalUsuarios.toLocaleString('pt-BR')}</span>
                        {' usuários em '}
                        <span className="font-semibold text-text-primary">{totalUnidades}</span>
                        {' unidades'}
                    </p>
                </div>
            </div>
            <div className="flex flex-col gap-2.5 overflow-y-auto" style={{ maxHeight: 320 }}>
                {items.length === 0 && <p className="py-6 text-center text-[12px] text-text-muted">Sem dados</p>}
                {items.map((item, i) => {
                    const pct = maxTotal > 0 ? (item.total / maxTotal) * 100 : 0
                    return (
                        <div key={item.sigla} className="flex items-center gap-3">
                            <span className="w-10 shrink-0 text-right text-[12px] font-semibold text-text-muted">{item.sigla}</span>
                            <div className="relative flex-1 h-4 overflow-hidden rounded-sm bg-white/5">
                                <div className="h-full rounded-sm transition-all duration-700"
                                     style={{ width: mounted ? `${pct}%` : '0%', background: '#A84014', transitionDelay: `${i * 40}ms` }} />
                            </div>
                            <span className="w-12 shrink-0 text-right text-[12px] font-semibold text-[#A84014]">{fmt(item.total)}</span>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

// ─── Donut Chart ─────────────────────────────────────────────────────────────
const STATUS_COR: Record<string, string> = {
    'Autorizado': '#A84014',
    'Pendente':   '#7c6af7',
    'Cancelado':  '#357574',
}

function DonutChart({ categorias }: { categorias: DashboardProps['categorias'] }) {
    const [mounted, setMounted] = useState(false)
    const [activeIdx, setActiveIdx] = useState<number | null>(null)
    useEffect(() => { const t = setTimeout(() => setMounted(true), 200); return () => clearTimeout(t) }, [])

    // Ordem fixa: Autorizado → Pendente → Cancelado
    const ORDER = ['Autorizado', 'Pendente', 'Cancelado']
    const raw   = (categorias || [])
    const data  = ORDER
        .map(label => raw.find(c => c.label === label) ?? { label, value: 0 })
        .filter(d => d.value > 0)
        .map(d => ({ ...d, cor: STATUS_COR[d.label] ?? '#888' }))

    const r = 90, cx = 110, cy = 110, circumference = 2 * Math.PI * r
    const total = data.reduce((s, d) => s + d.value, 0) || 1

    let offset = 0
    const segments = data.map((d) => {
        const pct = d.value / total
        const seg = { ...d, offset, pct, dashLen: pct * circumference }
        offset += pct * circumference
        return seg
    })
    const active = activeIdx !== null ? data[activeIdx] : null

    return (
        <div className="h-full rounded-xl border border-shell-border bg-surface-base p-4 flex flex-col">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-wider text-text-muted">Distribuição por Status</p>

            {/* SVG ocupa todo o espaço restante */}
            <div className="flex-1 flex flex-col items-center justify-center gap-6 min-h-0">
                <div className="relative">
                    <svg viewBox="0 0 220 220" className="w-48 h-48 -rotate-90">
                        <circle cx={cx} cy={cy} r={r} fill="none" style={{ stroke: 'var(--color-shell-border)' }} strokeWidth="20" />
                        {segments.map((seg, i) => (
                            <circle key={seg.label} cx={cx} cy={cy} r={r} fill="none" stroke={seg.cor}
                                strokeWidth={activeIdx === i ? 26 : 20}
                                strokeDasharray={`${mounted ? seg.dashLen : 0} ${circumference}`}
                                strokeDashoffset={-seg.offset} strokeLinecap="round"
                                className="cursor-pointer transition-all duration-500"
                                style={{ transitionDelay: mounted ? '0ms' : `${i * 120}ms` }}
                                onMouseEnter={() => setActiveIdx(i)} onMouseLeave={() => setActiveIdx(null)}
                                opacity={activeIdx === null || activeIdx === i ? 1 : 0.4} />
                        ))}
                    </svg>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        {active
                            ? (<><span className="text-2xl font-extrabold text-text-primary">{active.value}%</span><span className="text-[11px] text-text-muted">{active.label}</span></>)
                            : (<><span className="text-2xl font-extrabold text-text-primary">100%</span><span className="text-[11px] text-text-muted">Total</span></>)}
                    </div>
                </div>

                {/* Legenda */}
                <div className="flex flex-col gap-3 w-full px-4">
                    {data.map((d, i) => (
                        <div key={d.label} className="flex cursor-pointer items-center gap-2.5 transition-opacity duration-150"
                             onMouseEnter={() => setActiveIdx(i)} onMouseLeave={() => setActiveIdx(null)}
                             style={{ opacity: activeIdx === null || activeIdx === i ? 1 : 0.4 }}>
                            <span className="h-3 w-3 rounded-full flex-shrink-0" style={{ background: d.cor }} />
                            <span className="flex-1 text-[13px] text-text-muted">{d.label}</span>
                            <span className="text-[13px] font-bold" style={{ color: d.cor }}>{d.value}%</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

// ─── Atividade Recente ────────────────────────────────────────────────────────
function RecentActivity({ atividades }: { atividades: DashboardProps['atividadeRecente'] }) {
    return (
        <div className="h-full rounded-xl border border-shell-border bg-surface-base p-4">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">Atividade Recente</p>
            {(!atividades || atividades.length === 0)
                ? <p className="py-6 text-center text-[12px] text-text-muted">Nenhuma atividade recente.</p>
                : (
                    <div className="w-full overflow-x-auto">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="border-b border-shell-border">
                                    <th className="pb-2 text-left text-[10px] font-semibold uppercase tracking-wider text-text-muted">Funcionário</th>
                                    <th className="pb-2 text-left text-[10px] font-semibold uppercase tracking-wider text-text-muted">Treinamento</th>
                                    <th className="pb-2 text-left text-[10px] font-semibold uppercase tracking-wider text-text-muted"></th>
                                    <th className="pb-2 text-left text-[10px] font-semibold uppercase tracking-wider text-text-muted">Status</th>
                                    <th className="pb-2 text-right text-[10px] font-semibold uppercase tracking-wider text-text-muted">Data</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-shell-border">
                                {atividades.map((item, idx) => (
                                    <tr key={idx} className="group">
                                        <td className="py-2 pr-3">
                                            <div className="flex items-center gap-2">
                                                <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-brand/15 text-[10px] font-bold text-brand">
                                                    {item.nome.split(' ').map(n => n[0]).slice(0, 2).join('')}
                                                </div>
                                                <span className="text-[12px] font-semibold text-text-primary whitespace-nowrap">{item.nome}</span>
                                            </div>
                                        </td>
                                        <td className="py-2 pr-3 max-w-[200px]">
                                            <span className="block truncate text-[12px] text-text-muted">{item.treinamento}</span>
                                        </td>
                                        <td className="py-2 pr-3">
                                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${TIPO_STYLE[item.tipo] ?? 'bg-white/5 text-text-muted'}`}>
                                                {item.tipo}
                                            </span>
                                        </td>
                                        <td className="py-2 pr-3">
                                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${STATUS_STYLE[item.status] ?? 'bg-white/5 text-text-muted'}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="py-2 text-right text-[11px] text-text-muted whitespace-nowrap">{item.data}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )
            }
        </div>
    )
}

// ─── Gestores por Unidade SEO ─────────────────────────────────────────────────
function GestoresUnidade({ items, totalGestores, totalUnidades }: {
    items: DashboardProps['gestoresPorUnidade']
    totalGestores: number
    totalUnidades: number
}) {
    const [mounted, setMounted] = useState(false)
    useEffect(() => { const t = setTimeout(() => setMounted(true), 200); return () => clearTimeout(t) }, [])

    const maxGestores = items.length ? Math.max(...items.map(i => i.total_gestores)) : 1

    return (
        <div className="rounded-xl border border-shell-border bg-surface-base p-4">
            <div className="mb-4 flex items-start justify-between">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Gestores por Unidade SEO</p>
                    <p className="mt-0.5 text-[12px] text-text-muted">
                        <span className="font-semibold text-text-primary">{totalGestores}</span>
                        {' gestores · '}
                        <span className="font-semibold text-text-primary">{totalUnidades}</span>
                        {' unidades'}
                    </p>
                </div>
            </div>
            {items.length === 0
                ? <p className="py-4 text-center text-[12px] text-text-muted">Sem dados</p>
                : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {items.map((item, i) => {
                            const pct = maxGestores > 0 ? (item.total_gestores / maxGestores) * 100 : 0
                            const c = cor(i)
                            return (
                                <div key={item.sigla}>
                                    <div className="mb-1.5 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ background: c }} />
                                            <span className="text-[12px] font-semibold text-text-primary">{item.sigla}</span>
                                        </div>
                                        <span className="text-[11px] text-text-muted">
                                            {item.total_gestores} {item.total_gestores === 1 ? 'gestor' : 'gestores'}
                                        </span>
                                    </div>
                                    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                                        <div className="h-full rounded-full transition-all duration-700"
                                             style={{ width: mounted ? `${Math.min(pct, 100)}%` : '0%', background: c, transitionDelay: `${i * 60}ms`, boxShadow: `0 0 6px ${c}60` }} />
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )
            }
        </div>
    )
}

// ─── Evolução de Horas ────────────────────────────────────────────────────────
function EvolucaoHorasChart({ items, granularidade }: {
    items: Array<{ periodo: string; totalHoras: number }>
    granularidade: 'dia' | 'mes'
}) {
    const [mounted, setMounted] = useState(false)
    const [hovIdx, setHovIdx] = useState<number | null>(null)
    useEffect(() => { const t = setTimeout(() => setMounted(true), 150); return () => clearTimeout(t) }, [])

    const W = 500, H = 200
    const pad = { top: 16, right: 16, bottom: 38, left: 44 }
    const cW = W - pad.left - pad.right
    const cH = H - pad.top - pad.bottom

    const data = items ?? []
    const maxVal = data.length ? Math.max(...data.map(d => d.totalHoras)) : 1
    const totalH = data.reduce((s, d) => s + d.totalHoras, 0)

    const px = (i: number) => pad.left + (data.length > 1 ? (i / (data.length - 1)) * cW : cW / 2)
    const py = (v: number) => pad.top + cH - (v / (maxVal || 1)) * cH

    const linePath = data.length < 2 ? '' : data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${px(i).toFixed(1)} ${py(d.totalHoras).toFixed(1)}`).join(' ')
    const aPath = data.length < 2 ? '' : `${linePath} L ${px(data.length - 1).toFixed(1)} ${(pad.top + cH).toFixed(1)} L ${px(0).toFixed(1)} ${(pad.top + cH).toFixed(1)} Z`

    const yTicks = [0, Math.round(maxVal * 0.25), Math.round(maxVal * 0.5), Math.round(maxVal * 0.75), maxVal]
    const step = Math.ceil(data.length / 8)
    const hov = hovIdx !== null ? data[hovIdx] : null

    return (
        <div className="flex h-full flex-col rounded-xl border border-shell-border bg-surface-base p-4">
            <div className="mb-2 flex items-start justify-between">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Evolução de Horas</p>
                    <p className="mt-0.5 text-[12px] text-text-muted">
                        <span className="font-semibold text-text-primary">{totalH.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}h</span>
                        {' · por ' + (granularidade === 'dia' ? 'dia' : 'mês')}
                    </p>
                </div>
                {hov && (
                    <div className="text-right">
                        <p className="text-[10px] text-text-muted">{hov.periodo}</p>
                        <p className="text-[18px] font-extrabold text-[#A84014]">{hov.totalHoras}h</p>
                    </div>
                )}
            </div>

            {data.length === 0
                ? <p className="flex flex-1 items-center justify-center text-[12px] text-text-muted">Sem lançamentos no período</p>
                : (
                    <div className="flex-1 min-h-0">
                        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" preserveAspectRatio="xMidYMid meet">
                            <defs>
                                <linearGradient id="evoGradAdmin" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#A84014" stopOpacity="0.25" />
                                    <stop offset="100%" stopColor="#A84014" stopOpacity="0" />
                                </linearGradient>
                            </defs>

                            {yTicks.map((tick, i) => (
                                <g key={i}>
                                    <line x1={pad.left} x2={W - pad.right} y1={py(tick)} y2={py(tick)}
                                        style={{ stroke: 'var(--color-shell-border)' }} strokeWidth="1" />
                                    <text x={pad.left - 5} y={py(tick) + 3.5} textAnchor="end"
                                        fontSize="9" style={{ fill: 'var(--color-text-muted)' }}>{tick}</text>
                                </g>
                            ))}

                            <path d={mounted ? aPath : ''} fill="url(#evoGradAdmin)"
                                style={{ transition: 'all 700ms ease' }} />

                            <path
                                d={mounted ? linePath : `M ${px(0)} ${pad.top + cH} L ${px(data.length - 1)} ${pad.top + cH}`}
                                fill="none" stroke="#A84014" strokeWidth="2"
                                strokeLinecap="round" strokeLinejoin="round"
                                style={{ transition: 'all 700ms ease' }} />

                            {hovIdx !== null && (
                                <line x1={px(hovIdx)} x2={px(hovIdx)} y1={pad.top} y2={pad.top + cH}
                                    stroke="#A84014" strokeWidth="1" strokeDasharray="3,3" opacity="0.5" />
                            )}

                            {data.map((d, i) => (
                                <circle key={i} cx={px(i)} cy={mounted ? py(d.totalHoras) : pad.top + cH}
                                    r={hovIdx === i ? 5 : 3}
                                    fill="#A84014"
                                    stroke={hovIdx === i ? 'white' : 'transparent'}
                                    strokeWidth="1.5"
                                    style={{ transition: 'all 300ms ease, cy 700ms ease' }}
                                    className="cursor-pointer"
                                    onMouseEnter={() => setHovIdx(i)}
                                    onMouseLeave={() => setHovIdx(null)} />
                            ))}

                            {data.map((_d, i) => {
                                const slotW = data.length > 1 ? cW / data.length : cW
                                return (
                                    <rect key={i} x={px(i) - slotW / 2} y={pad.top}
                                        width={slotW} height={cH} fill="transparent"
                                        className="cursor-pointer"
                                        onMouseEnter={() => setHovIdx(i)}
                                        onMouseLeave={() => setHovIdx(null)} />
                                )
                            })}

                            {data.map((d, i) => {
                                if (i % step !== 0 && i !== data.length - 1) return null
                                return (
                                    <text key={i} x={px(i)} y={H - 6} textAnchor="middle"
                                        fontSize="9" style={{ fill: 'var(--color-text-muted)' }}>{d.periodo}</text>
                                )
                            })}
                        </svg>
                    </div>
                )
            }
        </div>
    )
}

// ─── Filtro Bar ───────────────────────────────────────────────────────────────
function FiltroBar({ filtro }: { filtro: Filtro }) {
    const [mes, setMes]                         = useState<number | ''>(filtro.mes ?? '')
    const [ano, setAno]                         = useState<number | ''>(filtro.ano ?? '')
    const [tipo, setTipo]                       = useState(filtro.tipo || '')
    const [status, setStatus]                   = useState(filtro.status || '')
    const [siglaLoc, setSiglaLoc]               = useState(filtro.siglaLoc || '')
    const [categoriaId, setCategoriaId]         = useState(filtro.categoriaId ? String(filtro.categoriaId) : '')
    const [subcatId, setSubcatId]               = useState(filtro.subcategoriaId ? String(filtro.subcategoriaId) : '')
    const [estabelecimento, setEstabelecimento] = useState(filtro.estabelecimento || '')
    const [situacao, setSituacao]               = useState(filtro.situacao || '')

    const subcategoriasFiltradas = categoriaId
        ? filtro.subcategorias.filter(s => s.id_categoria === Number(categoriaId))
        : filtro.subcategorias

    const aplicar = (params: Record<string, string | number>) => {
        router.get('/dashboard', params, { preserveScroll: true, replace: true })
    }

    const go = (overrides: Record<string, string | number>) => {
        const params: Record<string, string | number> = {
            ...(mes !== '' && { mes }),
            ...(ano !== '' && { ano }),
            ...(tipo           && { tipo }),
            ...(status         && { status }),
            ...(siglaLoc       && { sigla_loc: siglaLoc }),
            ...(categoriaId    && { categoria_id: categoriaId }),
            ...(subcatId       && { subcategoria_id: subcatId }),
            ...(estabelecimento && { estabelecimento }),
            ...(situacao        && { situacao }),
        }
        for (const [k, v] of Object.entries(overrides)) {
            if (v !== '') params[k] = v
            else delete params[k]
        }
        aplicar(params)
    }

    const [aberto, setAberto] = useState(true)

    const temFiltros = !!(tipo || status || siglaLoc || categoriaId || subcatId || estabelecimento || situacao)

    const limparFiltros = () => {
        setTipo(''); setStatus(''); setSiglaLoc(''); setCategoriaId(''); setSubcatId(''); setEstabelecimento(''); setSituacao('')
        const params: Record<string, string | number> = {}
        if (mes !== '') params.mes = mes
        if (ano !== '') params.ano = ano
        aplicar(params)
    }

    const selectCls = "rounded-lg border border-shell-border bg-surface-mid px-3 py-1 text-[12px] text-text-primary focus:outline-none"

    return (
        <div className="mb-4 rounded-xl border border-shell-border bg-surface-base">
            {/* ── Cabeçalho sempre visível ── */}
            <div className="flex items-center gap-2 px-4 py-2.5">
                <Filter size={13} className="text-text-muted" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Filtros</span>

                {/* Período sempre visível */}
                <span className="ml-2 text-[11px] text-text-muted">
                    <span className="font-semibold text-text-primary">
                        {filtro.mes != null
                            ? `${filtro.meses[filtro.mes]} ${filtro.ano ?? ''}`
                            : filtro.ano != null ? String(filtro.ano) : 'Todos os períodos'}
                    </span>
                </span>

                {/* Badges dos filtros ativos quando a barra está fechada */}
                {!aberto && temFiltros && (
                    <div className="ml-2 flex flex-wrap gap-1.5">
                        {tipo           && <span className="rounded-full bg-brand/15 px-2 py-0.5 text-[10px] font-semibold text-brand">{tipo}</span>}
                        {status         && <span className="rounded-full bg-brand/15 px-2 py-0.5 text-[10px] font-semibold text-brand">{status}</span>}
                        {siglaLoc       && <span className="rounded-full bg-brand/15 px-2 py-0.5 text-[10px] font-semibold text-brand">{siglaLoc}</span>}
                        {categoriaId    && <span className="rounded-full bg-brand/15 px-2 py-0.5 text-[10px] font-semibold text-brand">Cat.</span>}
                        {subcatId       && <span className="rounded-full bg-brand/15 px-2 py-0.5 text-[10px] font-semibold text-brand">Sub.</span>}
                        {estabelecimento && <span className="rounded-full bg-brand/15 px-2 py-0.5 text-[10px] font-semibold text-brand">{estabelecimento}</span>}
                        {situacao        && <span className="rounded-full bg-brand/15 px-2 py-0.5 text-[10px] font-semibold text-brand">{situacao}</span>}
                    </div>
                )}

                <div className="ml-auto flex items-center gap-2">
                    {/* Limpar filtros */}
                    {temFiltros && (
                        <button
                            onClick={limparFiltros}
                            className="flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-[11px] font-semibold text-red-400 transition-colors hover:bg-red-500/20"
                        >
                            <X size={11} />
                            Limpar filtros
                        </button>
                    )}

                    {/* Ocultar / Mostrar */}
                    <button
                        onClick={() => setAberto(v => !v)}
                        className="flex items-center gap-1 rounded-lg border border-shell-border bg-surface-mid px-2.5 py-1 text-[11px] font-semibold text-text-muted transition-colors hover:text-text-primary"
                    >
                        {aberto
                            ? <><ChevronUp size={11} /> Ocultar</>
                            : <><ChevronDown size={11} /> Filtros</>
                        }
                    </button>
                </div>
            </div>

            {/* ── Filtros expansíveis ── */}
            {aberto && (
                <div className="flex flex-wrap items-center gap-2 border-t border-shell-border px-4 py-2.5">
                    {/* Mês */}
                    <select value={mes} className={selectCls}
                        onChange={e => {
                            const v: number | '' = e.target.value === '' ? '' : Number(e.target.value)
                            setMes(v); go({ mes: v })
                        }}>
                        <option value="" className="bg-surface-mid">Todos</option>
                        {Object.entries(filtro.meses).map(([k, v]) => (
                            <option key={k} value={k} className="bg-surface-mid">{v}</option>
                        ))}
                    </select>

                    {/* Ano */}
                    <select value={ano} className={selectCls}
                        onChange={e => {
                            const v: number | '' = e.target.value === '' ? '' : Number(e.target.value)
                            setAno(v); go({ ano: v })
                        }}>
                        <option value="" className="bg-surface-mid">Todos</option>
                        {filtro.anos.map(a => (
                            <option key={a} value={a} className="bg-surface-mid">{a}</option>
                        ))}
                    </select>

                    {/* Tipo */}
                    <select value={tipo} className={selectCls}
                        onChange={e => { const v = e.target.value; setTipo(v); go({ tipo: v }) }}>
                        <option value="" className="bg-surface-mid">Tipo</option>
                        <option value="MENTORIA"    className="bg-surface-mid">Mentoria</option>
                        <option value="TREINAMENTO" className="bg-surface-mid">Treinamento</option>
                        <option value="CURSO"       className="bg-surface-mid">Curso</option>
                    </select>

                    {/* Status */}
                    <select value={status} className={selectCls}
                        onChange={e => { const v = e.target.value; setStatus(v); go({ status: v }) }}>
                        <option value=""           className="bg-surface-mid">Status</option>
                        <option value="PENDENTE"   className="bg-surface-mid">Pendente</option>
                        <option value="AUTORIZADO" className="bg-surface-mid">Autorizado</option>
                        <option value="CANCELADO"  className="bg-surface-mid">Cancelado</option>
                    </select>

                    {/* Sigla SEO */}
                    <select value={siglaLoc} className={selectCls}
                        onChange={e => { const v = e.target.value; setSiglaLoc(v); go({ sigla_loc: v }) }}>
                        <option value="" className="bg-surface-mid">Sigla SEO</option>
                        {filtro.siglas.map(s => (
                            <option key={s} value={s} className="bg-surface-mid">{s}</option>
                        ))}
                    </select>

                    {/* Descrição SEO */}
                    <select value={siglaLoc} className={selectCls}
                        onChange={e => {
                            const desc = filtro.descricoes.find(d => d.sigla === e.target.value)
                            const v = desc?.sigla || ''
                            setSiglaLoc(v)
                            go({ sigla_loc: v })
                        }}>
                        <option value="" className="bg-surface-mid">Descrição SEO</option>
                        {filtro.descricoes.map(d => (
                            <option key={d.cod} value={d.sigla} className="bg-surface-mid">{d.descricao}</option>
                        ))}
                    </select>

                    {/* Categoria */}
                    <select value={categoriaId} className={selectCls}
                        onChange={e => { const v = e.target.value; setCategoriaId(v); setSubcatId(''); go({ categoria_id: v, subcategoria_id: '' }) }}>
                        <option value="" className="bg-surface-mid">Categoria</option>
                        {filtro.categorias.map(c => (
                            <option key={c.id} value={c.id} className="bg-surface-mid">{c.nome}</option>
                        ))}
                    </select>

                    {/* Subcategoria */}
                    <select value={subcatId} className={selectCls}
                        onChange={e => { const v = e.target.value; setSubcatId(v); go({ subcategoria_id: v }) }}>
                        <option value="" className="bg-surface-mid">Subcategoria</option>
                        {subcategoriasFiltradas.map(s => (
                            <option key={s.id} value={s.id} className="bg-surface-mid">{s.nome}</option>
                        ))}
                    </select>

                    {/* Estabelecimento */}
                    <select value={estabelecimento} className={selectCls}
                        onChange={e => { const v = e.target.value; setEstabelecimento(v); go({ estabelecimento: v }) }}>
                        <option value="" className="bg-surface-mid">Estabelecimento</option>
                        {(filtro.estabelecimentos ?? []).map(e => (
                            <option key={e.cod} value={e.nome} className="bg-surface-mid">{e.nome}</option>
                        ))}
                    </select>

                    {/* Situação */}
                    <select value={situacao} className={selectCls}
                        onChange={e => { const v = e.target.value; setSituacao(v); go({ situacao: v }) }}>
                        <option value=""         className="bg-surface-mid">Situação</option>
                        <option value="NORMAL"   className="bg-surface-mid">Normal</option>
                        <option value="AFASTADO" className="bg-surface-mid">Afastado</option>
                    </select>
                </div>
            )}
        </div>
    )
}

// ─── Página Principal ─────────────────────────────────────────────────────────
export default function DashboardIndex({
    kpis, horasPorCategoria, totalHorasCat, totalCategorias,
    usuariosPorUnidade, totalUsuarios, totalUnidades,
    categorias, atividadeRecente,
    gestoresPorUnidade, totalGestores, totalUnidadesGe,
    evolucaoHoras, granularidadeEvo,
    filtro,
}: DashboardProps) {
    return (
        <AuthenticatedLayout title="Dashboard" breadcrumbs={[{ label: 'Dashboard' }]}>
            <Head title="Dashboard" />
            <PageHeader
                title="Painel de Gestão"
                subtitle={`Visão geral · ${filtro?.mes != null ? `${filtro.meses[filtro.mes] ?? ''} ${filtro.ano ?? ''}`.trim() : filtro?.ano != null ? String(filtro.ano) : 'Todos os períodos'}`}
            />

            <FiltroBar filtro={filtro} />

            {/* KPIs */}
            <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <KpiCard icon={<Clock size={16} />} label="Horas Registradas"
                    value={kpis?.horasRegistradas || '0'} sub="vs mês anterior"
                    trend={kpis?.trendHorasDirecao} trendVal={kpis?.trendHoras || '0%'}
                    sparkValues={kpis?.sparkHoras} color="#A84014" />
                <KpiCard icon={<CheckCircle size={16} />} label="Horas de Treinamentos Concluídos"
                    value={String(kpis?.treinamConcluidos || 0)} sub="este mês"
                    trend={kpis?.trendTreinamDirecao} trendVal={kpis?.trendTreinam || '0%'}
                    sparkValues={kpis?.sparkTreinam} color="#357574" />
                <KpiCard icon={<Users size={16} />} label="Funcionários Ativos"
                    value={String(kpis?.funcionariosAtivos || 0)} sub="total cadastrados"
                    trend="neutral" trendVal="—"
                    sparkValues={kpis?.sparkFuncionarios} color="#7c6af7" />
                <KpiCard icon={<BarChart3 size={16} />} label="Taxa de Conclusão"
                    value={kpis?.taxaConclusao || '0%'} sub="vs meta 90%"
                    trend={parseInt(kpis?.taxaConclusao || '0') >= 90 ? 'up' : 'down'}
                    trendVal={kpis?.taxaConclusao || '0%'}
                    sparkValues={kpis?.sparkTaxa} color="#f59e0b" />
            </div>

            {/* Evolução de Horas + Barras (direita) */}
            <div className="mb-4 grid grid-cols-1 gap-3 lg:grid-cols-5 lg:items-stretch">
                <div className="lg:col-span-3 flex flex-col">
                    <EvolucaoHorasChart
                        items={evolucaoHoras || []}
                        granularidade={granularidadeEvo || 'mes'}
                    />
                </div>
                <div className="lg:col-span-2 flex flex-col gap-3">
                    <HorasCategoriaChart
                        items={horasPorCategoria || []}
                        totalHoras={totalHorasCat || 0}
                        totalCategorias={totalCategorias || 0}
                    />
                    <UsuariosUnidadeChart
                        items={usuariosPorUnidade || []}
                        totalUsuarios={totalUsuarios || 0}
                        totalUnidades={totalUnidades || 0}
                    />
                </div>
            </div>

            {/* Distribuição por Status + Atividade Recente */}
            <div className="mb-4 grid grid-cols-1 gap-3 lg:grid-cols-5 lg:items-stretch">
                <div className="lg:col-span-2 flex flex-col">
                    <DonutChart categorias={categorias} />
                </div>
                <div className="lg:col-span-3">
                    <RecentActivity atividades={atividadeRecente} />
                </div>
            </div>

            {/* Gestores por Unidade SEO */}
            <GestoresUnidade
                items={gestoresPorUnidade || []}
                totalGestores={totalGestores || 0}
                totalUnidades={totalUnidadesGe || 0}
            />
        </AuthenticatedLayout>
    )
}
