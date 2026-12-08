import { useState, useEffect, useMemo } from 'react'
import { Head, router } from '@inertiajs/react'
import { Clock, CheckCircle, Users, BarChart3, Search, ChevronUp, ChevronDown, Filter, X } from 'lucide-react'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import { PageHeader } from '@/components/molecules/PageHeader'
import type { PageProps } from '@/types'

// ─── Tipos ────────────────────────────────────────────────────────────────────
interface GestorKpis {
    totalHoras: string
    horasAutorizadas: string
    totalFuncionarios: number
    funcionariosComTreino: number
    taxaConclusao: string
}

interface Funcionario {
    nome: string
    codPessoa: string
    sigla: string
    totalHoras: number
    horasAutorizadas: number
    horasPendentes: number
    totalLancamentos: number
    ultimoLancamento: string | null
}

interface AtividadeItem {
    nome: string
    treinamento: string
    tipo: string
    status: string
    data: string
}

interface UnidadeInfo {
    sigla: string
    descricao: string
    quantidadePessoas: number
}

interface FiltroGestor {
    mes: number | null
    ano: number | null
    nome: string | null
    tipo: string | null
    status: string | null
    descricaoSeo: string | null
    estabelecimento: string | null
    situacao: string | null
    meses: Record<number, string>
    anos: number[]
}

interface OpcoesFiltro {
    nomes: string[]
    descricoes: string[]
    estabelecimentos: Array<{ cod: string; nome: string }>
}

interface GestorProps extends PageProps {
    kpis: GestorKpis
    funcionarios: Funcionario[]
    maxHorasFuncionario: number
    horasPorCategoria: Array<{ nome: string; horas: number }>
    distribuicao: Array<{ label: string; value: number }>
    atividadeRecente: AtividadeItem[]
    unidadesInfo: UnidadeInfo[]
    evolucaoHoras: Array<{ periodo: string; totalHoras: number }>
    granularidadeEvo: 'dia' | 'mes'
    opcoesFiltro: OpcoesFiltro
    filtro: FiltroGestor
}

// ─── Constantes ───────────────────────────────────────────────────────────────
const STATUS_COR: Record<string, string> = {
    'Autorizado': '#A84014',
    'Pendente':   '#7c6af7',
    'Cancelado':  '#357574',
}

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

function initials(name: string) {
    return name.split(' ').map(n => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KpiCard({ icon, label, value, sub, color }: {
    icon: React.ReactNode; label: string; value: string | number; sub: string; color: string
}) {
    const [hovered, setHovered] = useState(false)
    return (
        <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
             className="relative overflow-hidden rounded-xl border border-shell-border bg-surface-base p-4 transition-all duration-200"
             style={{ borderColor: hovered ? `${color}40` : undefined, boxShadow: hovered ? `0 0 20px ${color}18` : 'none' }}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: `${color}18`, color }}>
                {icon}
            </div>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">{label}</p>
            <p className="mt-1 text-2xl font-extrabold text-text-primary">{value}</p>
            <p className="mt-0.5 text-[11px] text-text-muted">{sub}</p>
            <div className="pointer-events-none absolute bottom-0 left-0 h-px w-full transition-opacity duration-300"
                 style={{ background: `linear-gradient(90deg, transparent, ${color}60, transparent)`, opacity: hovered ? 1 : 0 }} />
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
    useEffect(() => { const t = setTimeout(() => setMounted(true), 180); return () => clearTimeout(t) }, [])

    const W = 460, H = 160
    const pad = { top: 14, right: 12, bottom: 34, left: 40 }
    const cW = W - pad.left - pad.right
    const cH = H - pad.top - pad.bottom

    const data = items ?? []
    const maxVal = data.length ? Math.max(...data.map(d => d.totalHoras)) : 1
    const totalH = data.reduce((s, d) => s + d.totalHoras, 0)

    const px = (i: number) => pad.left + (data.length > 1 ? (i / (data.length - 1)) * cW : cW / 2)
    const py = (v: number) => pad.top + cH - (v / (maxVal || 1)) * cH

    const linePath = data.length < 2 ? '' : data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${px(i).toFixed(1)} ${py(d.totalHoras).toFixed(1)}`).join(' ')
    const areaPath = data.length < 2 ? '' : `${linePath} L ${px(data.length - 1).toFixed(1)} ${(pad.top + cH).toFixed(1)} L ${px(0).toFixed(1)} ${(pad.top + cH).toFixed(1)} Z`

    const step = Math.ceil(data.length / 6)
    const hov = hovIdx !== null ? data[hovIdx] : null

    return (
        <div className="flex flex-1 flex-col rounded-xl border border-shell-border bg-surface-base p-4">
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
                        <p className="text-base font-extrabold text-[#A84014]">{hov.totalHoras}h</p>
                    </div>
                )}
            </div>

            {data.length === 0
                ? <p className="py-6 text-center text-[12px] text-text-muted">Sem lançamentos no período</p>
                : (
                    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: H }}>
                        <defs>
                            <linearGradient id="evoGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#A84014" stopOpacity="0.22" />
                                <stop offset="100%" stopColor="#A84014" stopOpacity="0" />
                            </linearGradient>
                        </defs>

                        {/* Grid Y */}
                        {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
                            const val = Math.round(maxVal * pct)
                            const yy = py(val)
                            return (
                                <g key={i}>
                                    <line x1={pad.left} x2={W - pad.right} y1={yy} y2={yy}
                                        style={{ stroke: 'var(--color-shell-border)' }} strokeWidth="1" />
                                    <text x={pad.left - 4} y={yy + 3.5} textAnchor="end"
                                        fontSize="8.5" style={{ fill: 'var(--color-text-muted)' }}>{val}</text>
                                </g>
                            )
                        })}

                        {/* Área */}
                        <path d={mounted ? areaPath : ''} fill="url(#evoGrad)"
                            style={{ transition: 'all 700ms ease' }} />

                        {/* Linha */}
                        <path d={mounted ? linePath : `M ${px(0)} ${pad.top + cH} L ${px(data.length - 1)} ${pad.top + cH}`}
                            fill="none" stroke="#A84014" strokeWidth="2"
                            strokeLinecap="round" strokeLinejoin="round"
                            style={{ transition: 'all 700ms ease' }} />

                        {/* Vertical hover */}
                        {hovIdx !== null && (
                            <line x1={px(hovIdx)} x2={px(hovIdx)} y1={pad.top} y2={pad.top + cH}
                                stroke="#A84014" strokeWidth="1" strokeDasharray="3,3" opacity="0.45" />
                        )}

                        {/* Pontos */}
                        {data.map((d, i) => (
                            <circle key={i} cx={px(i)} cy={mounted ? py(d.totalHoras) : pad.top + cH}
                                r={hovIdx === i ? 5 : 3} fill="#A84014"
                                stroke={hovIdx === i ? 'white' : 'transparent'} strokeWidth="1.5"
                                className="cursor-pointer"
                                style={{ transition: 'all 250ms ease, cy 700ms ease' }}
                                onMouseEnter={() => setHovIdx(i)} onMouseLeave={() => setHovIdx(null)} />
                        ))}

                        {/* Zonas hover */}
                        {data.map((_d, i) => {
                            const slotW = data.length > 1 ? cW / data.length : cW
                            return (
                                <rect key={i} x={px(i) - slotW / 2} y={pad.top} width={slotW} height={cH}
                                    fill="transparent" className="cursor-pointer"
                                    onMouseEnter={() => setHovIdx(i)} onMouseLeave={() => setHovIdx(null)} />
                            )
                        })}

                        {/* Labels X */}
                        {data.map((d, i) => {
                            if (i % step !== 0 && i !== data.length - 1) return null
                            return (
                                <text key={i} x={px(i)} y={H - 5} textAnchor="middle"
                                    fontSize="8.5" style={{ fill: 'var(--color-text-muted)' }}>{d.periodo}</text>
                            )
                        })}
                    </svg>
                )
            }
        </div>
    )
}

// ─── Tabela de Funcionários ───────────────────────────────────────────────────
type SortKey = 'nome' | 'totalHoras' | 'horasAutorizadas' | 'totalLancamentos'

function TabelaFuncionarios({ items, maxHoras }: { items: Funcionario[]; maxHoras: number }) {
    const [mounted, setMounted]   = useState(false)
    const [busca, setBusca]       = useState('')
    const [sortKey, setSortKey]   = useState<SortKey>('totalHoras')
    const [sortAsc, setSortAsc]   = useState(false)
    const [pagina, setPagina]     = useState(1)
    const POR_PAGINA = 15

    useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t) }, [])

    const filtrados = useMemo(() => {
        const q = busca.toLowerCase()
        return items
            .filter(f => !q || f.nome.toLowerCase().includes(q) || f.codPessoa.toLowerCase().includes(q))
            .sort((a, b) => {
                const av = a[sortKey], bv = b[sortKey]
                if (typeof av === 'string' && typeof bv === 'string')
                    return sortAsc ? av.localeCompare(bv, 'pt-BR') : bv.localeCompare(av, 'pt-BR')
                return sortAsc ? (av as number) - (bv as number) : (bv as number) - (av as number)
            })
    }, [items, busca, sortKey, sortAsc])

    const totalPaginas = Math.ceil(filtrados.length / POR_PAGINA)
    const paginaAtual = filtrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

    function toggleSort(key: SortKey) {
        if (sortKey === key) setSortAsc(v => !v)
        else { setSortKey(key); setSortAsc(false) }
        setPagina(1)
    }

    function ThSort({ colKey, children }: { colKey: SortKey; children: React.ReactNode }) {
        const ativo = sortKey === colKey
        return (
            <th className="pb-2 text-left cursor-pointer select-none" onClick={() => toggleSort(colKey)}>
                <div className="flex items-center gap-1">
                    <span className={`text-[10px] font-semibold uppercase tracking-wider ${ativo ? 'text-[#A84014]' : 'text-text-muted'}`}>{children}</span>
                    {ativo
                        ? (sortAsc ? <ChevronUp size={10} className="text-[#A84014]" /> : <ChevronDown size={10} className="text-[#A84014]" />)
                        : <ChevronDown size={10} className="text-text-muted opacity-30" />}
                </div>
            </th>
        )
    }

    return (
        <div className="flex flex-col rounded-xl border border-shell-border bg-surface-base p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Funcionários da Unidade</p>
                    <p className="mt-0.5 text-[12px] text-text-muted">
                        <span className="font-semibold text-text-primary">{filtrados.length}</span>
                        {filtrados.length !== items.length && ` de ${items.length}`} funcionários
                    </p>
                </div>
                <div className="relative">
                    <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input type="text" placeholder="Buscar por nome ou matrícula…"
                        value={busca} onChange={e => { setBusca(e.target.value); setPagina(1) }}
                        className="w-60 rounded-lg border border-shell-border bg-surface-mid py-1.5 pl-8 pr-3 text-[12px] text-text-primary placeholder:text-text-muted focus:border-[#A84014]/40 focus:outline-none" />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="border-b border-shell-border">
                            <th className="pb-2 w-7 text-center text-[10px] font-semibold uppercase tracking-wider text-text-muted">#</th>
                            <ThSort colKey="nome">Funcionário</ThSort>
                            <th className="pb-2 text-left text-[10px] font-semibold uppercase tracking-wider text-text-muted">Horas (total vs concluído)</th>
                            <ThSort colKey="horasAutorizadas">Autorizado</ThSort>
                            <ThSort colKey="totalLancamentos">Treinos</ThSort>
                            <th className="pb-2 text-right text-[10px] font-semibold uppercase tracking-wider text-text-muted">Último</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-shell-border">
                        {paginaAtual.length === 0 && (
                            <tr><td colSpan={6} className="py-8 text-center text-[12px] text-text-muted">
                                {busca ? 'Nenhum resultado.' : 'Sem funcionários nesta unidade.'}
                            </td></tr>
                        )}
                        {paginaAtual.map((f, idx) => {
                            const rank = (pagina - 1) * POR_PAGINA + idx + 1
                            const pctTotal = maxHoras > 0 ? (f.totalHoras / maxHoras) * 100 : 0
                            const pctConc  = f.totalHoras > 0 ? (f.horasAutorizadas / f.totalHoras) * 100 : 0
                            const semTreino = f.totalLancamentos === 0
                            return (
                                <tr key={f.codPessoa} className="group hover:bg-white/[0.02] transition-colors">
                                    <td className="py-2.5 pr-2 text-center">
                                        <span className="text-[11px] font-bold text-text-muted">{rank}</span>
                                    </td>
                                    <td className="py-2.5 pr-4 min-w-[170px]">
                                        <div className="flex items-center gap-2">
                                            <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${semTreino ? 'bg-white/5 text-text-muted' : 'bg-brand/15 text-brand'}`}>
                                                {initials(f.nome)}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate text-[12px] font-semibold text-text-primary">{f.nome}</p>
                                                <p className="text-[10px] text-text-muted">{f.codPessoa}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-2.5 pr-4 min-w-[160px]">
                                        {semTreino
                                            ? <span className="text-[11px] italic text-text-muted">Sem treinamentos</span>
                                            : (
                                                <>
                                                    <div className="relative h-3 overflow-hidden rounded-full bg-white/5">
                                                        <div className="absolute h-full rounded-full bg-white/10 transition-all duration-700"
                                                             style={{ width: mounted ? `${pctTotal}%` : '0%' }} />
                                                        <div className="absolute h-full rounded-full bg-[#A84014] transition-all duration-700"
                                                             style={{ width: mounted ? `${(pctConc / 100) * pctTotal}%` : '0%', transitionDelay: '120ms' }} />
                                                    </div>
                                                    <p className="mt-0.5 text-[10px] text-text-muted">{f.totalHoras}h total</p>
                                                </>
                                            )}
                                    </td>
                                    <td className="py-2.5 pr-4">
                                        {semTreino ? <span className="text-[11px] text-text-muted">—</span>
                                            : <div>
                                                <span className="text-[13px] font-bold text-[#A84014]">{f.horasAutorizadas}h</span>
                                                {f.horasPendentes > 0 && <span className="ml-1.5 text-[10px] text-[#7c6af7]">{f.horasPendentes}h pend.</span>}
                                              </div>}
                                    </td>
                                    <td className="py-2.5 pr-4">
                                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${semTreino ? 'bg-white/5 text-text-muted' : 'bg-brand/10 text-brand'}`}>
                                            {f.totalLancamentos}
                                        </span>
                                    </td>
                                    <td className="py-2.5 text-right text-[11px] text-text-muted whitespace-nowrap">{f.ultimoLancamento ?? '—'}</td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {totalPaginas > 1 && (
                <div className="mt-3 flex items-center justify-between border-t border-shell-border pt-2">
                    <span className="text-[11px] text-text-muted">Página {pagina} de {totalPaginas}</span>
                    <div className="flex gap-1">
                        {Array.from({ length: totalPaginas }, (_, i) => i + 1).map(p => (
                            <button key={p} onClick={() => setPagina(p)}
                                className={`h-6 w-6 rounded text-[11px] font-semibold transition-colors ${p === pagina ? 'bg-[#A84014] text-white' : 'bg-white/5 text-text-muted hover:bg-white/10'}`}>
                                {p}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className="mt-2 flex items-center gap-4">
                <div className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-white/10" /><span className="text-[10px] text-text-muted">Total registrado</span></div>
                <div className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-[#A84014]" /><span className="text-[10px] text-text-muted">Autorizado</span></div>
            </div>
        </div>
    )
}

// ─── Donut ────────────────────────────────────────────────────────────────────
function DonutStatus({ distribuicao }: { distribuicao: Array<{ label: string; value: number }> }) {
    const [mounted, setMounted] = useState(false)
    const [activeIdx, setActiveIdx] = useState<number | null>(null)
    useEffect(() => { const t = setTimeout(() => setMounted(true), 200); return () => clearTimeout(t) }, [])

    const ORDER = ['Autorizado', 'Pendente', 'Cancelado']
    const data = ORDER
        .map(label => distribuicao.find(d => d.label === label) ?? { label, value: 0 })
        .filter(d => d.value > 0)
        .map(d => ({ ...d, cor: STATUS_COR[d.label] ?? '#888' }))

    const r = 72, cx = 88, cy = 88, circ = 2 * Math.PI * r
    const total = data.reduce((s, d) => s + d.value, 0) || 1
    let offset = 0
    const segs = data.map(d => { const dash = (d.value / total) * circ; const seg = { ...d, offset, dash }; offset += dash; return seg })

    return (
        <div className="rounded-xl border border-shell-border bg-surface-base p-4">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">Distribuição por Status</p>
            {data.length === 0
                ? <p className="py-4 text-center text-[12px] text-text-muted">Sem lançamentos</p>
                : (
                    <div className="flex items-center gap-4">
                        <div className="relative shrink-0">
                            <svg viewBox="0 0 176 176" className="w-28 h-28 -rotate-90">
                                <circle cx={cx} cy={cy} r={r} fill="none" style={{ stroke: 'var(--color-shell-border)' }} strokeWidth="18" />
                                {segs.map((seg, i) => (
                                    <circle key={seg.label} cx={cx} cy={cy} r={r} fill="none" stroke={seg.cor}
                                        strokeWidth={activeIdx === i ? 24 : 18}
                                        strokeDasharray={`${mounted ? seg.dash : 0} ${circ}`}
                                        strokeDashoffset={-seg.offset} strokeLinecap="round"
                                        className="cursor-pointer transition-all duration-500"
                                        onMouseEnter={() => setActiveIdx(i)} onMouseLeave={() => setActiveIdx(null)}
                                        opacity={activeIdx === null || activeIdx === i ? 1 : 0.4} />
                                ))}
                            </svg>
                            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                                {activeIdx !== null
                                    ? <><span className="text-base font-extrabold text-text-primary">{data[activeIdx].value}%</span><span className="text-[9px] text-text-muted">{data[activeIdx].label}</span></>
                                    : <><span className="text-base font-extrabold text-text-primary">100%</span><span className="text-[9px] text-text-muted">Total</span></>}
                            </div>
                        </div>
                        <div className="flex flex-col gap-2.5 flex-1">
                            {data.map((d, i) => (
                                <div key={d.label} className="flex cursor-pointer items-center gap-2 transition-opacity"
                                     onMouseEnter={() => setActiveIdx(i)} onMouseLeave={() => setActiveIdx(null)}
                                     style={{ opacity: activeIdx === null || activeIdx === i ? 1 : 0.4 }}>
                                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: d.cor }} />
                                    <span className="flex-1 text-[12px] text-text-muted">{d.label}</span>
                                    <span className="text-[12px] font-bold" style={{ color: d.cor }}>{d.value}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
        </div>
    )
}

// ─── Horas por Categoria ──────────────────────────────────────────────────────
function HorasCat({ items }: { items: Array<{ nome: string; horas: number }> }) {
    const [mounted, setMounted] = useState(false)
    useEffect(() => { const t = setTimeout(() => setMounted(true), 120); return () => clearTimeout(t) }, [])
    const maxH = items.length ? Math.max(...items.map(i => i.horas)) : 1
    return (
        <div className="rounded-xl border border-shell-border bg-surface-base p-4">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">Horas por Categoria</p>
            {items.length === 0
                ? <p className="py-4 text-center text-[12px] text-text-muted">Sem dados no período</p>
                : (
                    <div className="flex flex-col gap-2">
                        {items.map((item, i) => (
                            <div key={item.nome} className="flex items-center gap-2">
                                <span className="w-36 shrink-0 truncate text-right text-[11px] text-text-muted">{item.nome}</span>
                                <div className="relative flex-1 h-3 overflow-hidden rounded-sm bg-white/5">
                                    <div className="h-full rounded-sm transition-all duration-700"
                                         style={{ width: mounted ? `${(item.horas / maxH) * 100}%` : '0%', background: '#A84014', transitionDelay: `${i * 40}ms` }} />
                                </div>
                                <span className="w-12 shrink-0 text-right text-[11px] font-bold text-[#A84014]">{item.horas}h</span>
                            </div>
                        ))}
                    </div>
                )}
        </div>
    )
}

// ─── Atividade Recente ────────────────────────────────────────────────────────
function AtividadeRecente({ atividades }: { atividades: AtividadeItem[] }) {
    return (
        <div className="rounded-xl border border-shell-border bg-surface-base p-4">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">Atividade Recente</p>
            {atividades.length === 0
                ? <p className="py-6 text-center text-[12px] text-text-muted">Nenhuma atividade no período</p>
                : (
                    <div className="overflow-x-auto">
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
                                    <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                                        <td className="py-2 pr-3">
                                            <div className="flex items-center gap-2">
                                                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand/15 text-[10px] font-bold text-brand">
                                                    {initials(item.nome)}
                                                </div>
                                                <span className="text-[12px] font-semibold text-text-primary whitespace-nowrap">{item.nome}</span>
                                            </div>
                                        </td>
                                        <td className="py-2 pr-3 max-w-[180px]">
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
                )}
        </div>
    )
}

// ─── Barra de Filtros ─────────────────────────────────────────────────────────
function FiltroBar({ filtro, opcoes }: { filtro: FiltroGestor; opcoes: OpcoesFiltro }) {
    const [mes,             setMes]             = useState<number | ''>(filtro.mes ?? '')
    const [ano,             setAno]             = useState<number | ''>(filtro.ano ?? '')
    const [nome,            setNome]            = useState(filtro.nome ?? '')
    const [tipo,            setTipo]            = useState(filtro.tipo ?? '')
    const [status,          setStatus]          = useState(filtro.status ?? '')
    const [descricao,       setDescricao]       = useState(filtro.descricaoSeo ?? '')
    const [estabelecimento, setEstabelecimento] = useState(filtro.estabelecimento ?? '')
    const [situacao,        setSituacao]        = useState(filtro.situacao ?? '')
    const [aberto,          setAberto]          = useState(true)

    const temFiltros = !!(nome || tipo || status || descricao || estabelecimento || situacao)

    const go = (overrides: Record<string, string | number>) => {
        const params: Record<string, string | number> = {
            ...(mes       !== '' && { mes }),
            ...(ano       !== '' && { ano }),
            ...(nome               && { nome }),
            ...(tipo               && { tipo }),
            ...(status             && { status }),
            ...(descricao          && { descricao_seo: descricao }),
            ...(estabelecimento    && { estabelecimento }),
            ...(situacao           && { situacao }),
        }
        for (const [k, v] of Object.entries(overrides)) {
            if (v !== '') params[k] = v
            else delete params[k]
        }
        router.get('/dashboard/gestor', params, { preserveScroll: true, replace: true })
    }

    const limpar = () => {
        setNome(''); setTipo(''); setStatus(''); setDescricao(''); setEstabelecimento(''); setSituacao('')
        const params: Record<string, string | number> = {}
        if (mes !== '') params.mes = mes
        if (ano !== '') params.ano = ano
        router.get('/dashboard/gestor', params, { preserveScroll: true, replace: true })
    }

    const cls = "rounded-lg border border-shell-border bg-surface-mid px-3 py-1.5 text-[12px] text-text-primary focus:border-[#A84014]/40 focus:outline-none"

    return (
        <div className="mb-4 rounded-xl border border-shell-border bg-surface-base">
            {/* Cabeçalho sempre visível */}
            <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
                <Filter size={13} className="text-text-muted" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Filtros</span>

                {/* Período sempre visível */}
                <select value={mes} className={cls}
                    onChange={e => { const v: number | '' = e.target.value === '' ? '' : Number(e.target.value); setMes(v); go({ mes: v }) }}>
                    <option value="">Todos os meses</option>
                    {Object.entries(filtro.meses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <select value={ano} className={cls}
                    onChange={e => { const v: number | '' = e.target.value === '' ? '' : Number(e.target.value); setAno(v); go({ ano: v }) }}>
                    <option value="">Todos os anos</option>
                    {filtro.anos.map(a => <option key={a} value={a}>{a}</option>)}
                </select>

                <div className="ml-auto flex items-center gap-2">
                    {temFiltros && (
                        <button onClick={limpar}
                            className="flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-[11px] font-semibold text-red-400 transition-colors hover:bg-red-500/20">
                            <X size={11} /> Limpar filtros
                        </button>
                    )}
                    <button onClick={() => setAberto(v => !v)}
                        className="flex items-center gap-1 rounded-lg border border-shell-border bg-surface-mid px-2.5 py-1 text-[11px] font-semibold text-text-muted hover:text-text-primary">
                        {aberto ? <><ChevronUp size={11} /> Ocultar</> : <><ChevronDown size={11} /> Mais filtros</>}
                    </button>
                </div>
            </div>

            {/* Filtros extras colapsáveis */}
            {aberto && (
                <div className="flex flex-wrap items-center gap-2 border-t border-shell-border px-4 py-2.5">
                    {/* Funcionário */}
                    <select value={nome} className={cls}
                        onChange={e => { const v = e.target.value; setNome(v); go({ nome: v }) }}>
                        <option value="">Todos os funcionários</option>
                        {opcoes.nomes.map(n => <option key={n} value={n}>{n}</option>)}
                    </select>

                    {/* Tipo */}
                    <select value={tipo} className={cls}
                        onChange={e => { const v = e.target.value; setTipo(v); go({ tipo: v }) }}>
                        <option value="">Tipo</option>
                        <option value="TREINAMENTO">Treinamento</option>
                        <option value="MENTORIA">Mentoria</option>
                        <option value="CURSO">Curso</option>
                    </select>

                    {/* Status */}
                    <select value={status} className={cls}
                        onChange={e => { const v = e.target.value; setStatus(v); go({ status: v }) }}>
                        <option value="">Status</option>
                        <option value="AUTORIZADO">Autorizado</option>
                        <option value="PENDENTE">Pendente</option>
                        <option value="CANCELADO">Cancelado</option>
                    </select>

                    {/* Unidade (só aparece se gestor gerencia > 1 unidade) */}
                    {opcoes.descricoes.length > 1 && (
                        <select value={descricao} className={cls}
                            onChange={e => { const v = e.target.value; setDescricao(v); go({ descricao_seo: v }) }}>
                            <option value="">Todas as unidades</option>
                            {opcoes.descricoes.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    )}

                    {/* Estabelecimento */}
                    {(opcoes.estabelecimentos ?? []).length > 0 && (
                        <select value={estabelecimento} className={cls}
                            onChange={e => { const v = e.target.value; setEstabelecimento(v); go({ estabelecimento: v }) }}>
                            <option value="">Estabelecimento</option>
                            {(opcoes.estabelecimentos ?? []).map(e => (
                                <option key={e.cod} value={e.nome}>{e.nome}</option>
                            ))}
                        </select>
                    )}

                    {/* Situação */}
                    <select value={situacao} className={cls}
                        onChange={e => { const v = e.target.value; setSituacao(v); go({ situacao: v }) }}>
                        <option value="">Situação</option>
                        <option value="NORMAL">Normal</option>
                        <option value="AFASTADO">Afastado</option>
                    </select>
                </div>
            )}
        </div>
    )
}

// ─── Página Principal ─────────────────────────────────────────────────────────
export default function GestorIndex({
    kpis, funcionarios, maxHorasFuncionario,
    horasPorCategoria, distribuicao, atividadeRecente,
    unidadesInfo, evolucaoHoras, granularidadeEvo,
    opcoesFiltro, filtro,
}: GestorProps) {
    const periodoLabel = filtro.mes != null
        ? `${filtro.meses[filtro.mes]} ${filtro.ano ?? ''}`.trim()
        : filtro.ano != null ? String(filtro.ano) : 'Todos os períodos'

    const pctComTreino = kpis.totalFuncionarios > 0
        ? Math.round((kpis.funcionariosComTreino / kpis.totalFuncionarios) * 100)
        : 0

    return (
        <AuthenticatedLayout title="Dashboard" breadcrumbs={[{ label: 'Dashboard Gestor' }]}>
            <Head title="Dashboard Gestor" />

            {/* Header + badges de unidade */}
            <div className="mb-3">
                <PageHeader
                    title="Painel da Minha Unidade"
                    subtitle={`${periodoLabel} · ${unidadesInfo.map(u => u.sigla).join(', ')}`}
                />
                <div className="mt-1 flex flex-wrap gap-2">
                    {unidadesInfo.map(u => (
                        <div key={u.sigla} className="flex items-center gap-1.5 rounded-lg border border-shell-border bg-surface-base px-2.5 py-1">
                            <span className="rounded bg-brand/15 px-1.5 py-0.5 text-[10px] font-bold text-brand">{u.sigla}</span>
                            <span className="text-[11px] text-text-muted">{u.descricao}</span>
                            <span className="text-[10px] text-text-muted">· {u.quantidadePessoas} pessoas</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Barra de filtros */}
            <FiltroBar filtro={filtro} opcoes={opcoesFiltro} />

            {/* KPIs */}
            <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <KpiCard icon={<Users size={16} />}       label="Funcionários"      value={kpis.totalFuncionarios}                        sub="cadastrados na unidade"              color="#7c6af7" />
                <KpiCard icon={<Clock size={16} />}       label="Horas Registradas" value={kpis.totalHoras}                               sub="no período"                          color="#A84014" />
                <KpiCard icon={<CheckCircle size={16} />} label="Com Treinamento"   value={`${kpis.funcionariosComTreino} (${pctComTreino}%)`} sub="pelo menos 1 registro"          color="#357574" />
                <KpiCard icon={<BarChart3 size={16} />}   label="Taxa de Conclusão" value={kpis.taxaConclusao}                            sub="horas autorizadas / total"           color="#f59e0b" />
            </div>

            {/* Tabela + coluna direita */}
            <div className="mb-4 grid grid-cols-1 gap-3 lg:grid-cols-5">
                <div className="lg:col-span-3">
                    <TabelaFuncionarios items={funcionarios} maxHoras={maxHorasFuncionario} />
                </div>
                <div className="lg:col-span-2 flex flex-col gap-3">
                    <DonutStatus distribuicao={distribuicao} />
                    <HorasCat items={horasPorCategoria} />
                    <EvolucaoHorasChart items={evolucaoHoras} granularidade={granularidadeEvo} />
                </div>
            </div>

            {/* Atividade Recente */}
            <AtividadeRecente atividades={atividadeRecente} />
        </AuthenticatedLayout>
    )
}
