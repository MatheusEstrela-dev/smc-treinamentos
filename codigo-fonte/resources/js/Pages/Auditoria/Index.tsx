// resources/js/Pages/Auditoria/Index.tsx
import { useState } from 'react'
import { Head, Link, router } from '@inertiajs/react'
import { Eye, Search, X, Shield } from 'lucide-react'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import { PageHeader } from '@/components/molecules/PageHeader'
import { Pagination } from '@/components/molecules/Pagination'
import type { PageProps } from '@/types'

// ─── Types ────────────────────────────────────────────────────────────────────

interface LogEntry {
    id: string
    user_nome: string | null
    user_cpf: string | null
    empresa_id: number | null
    event: string
    descricao: string | null
    auditable_type: string | null
    auditable_id: string | null
    ip_address: string | null
    created_at: string
}

interface Paginated {
    data: LogEntry[]
    current_page: number
    last_page: number
    per_page: number
    total: number
}

interface ModeloOption { value: string; label: string }

interface Props extends PageProps {
    logs: Paginated
    filtros: Record<string, string>
    eventos: string[]
    modelos: ModeloOption[]
}

// ─── Style tokens ─────────────────────────────────────────────────────────────

const S = {
    bg:     '#0E0B06',
    card:   '#1A1206',
    border: 'rgba(168,64,20,0.18)',
    cream:  'rgba(255,245,238,0.88)',
    muted:  'rgba(255,245,238,0.42)',
    brand:  '#A84014',
    input:  '#120D07',
} as const

const EVENT_COLORS: Record<string, { bg: string; text: string }> = {
    LOGIN:        { bg: 'rgba(16,185,129,0.15)', text: '#34d399' },
    LOGOUT:       { bg: 'rgba(100,116,139,0.15)', text: '#94a3b8' },
    LOGIN_FAILED: { bg: 'rgba(245,158,11,0.15)',  text: '#fbbf24' },
    INSERT:       { bg: 'rgba(59,130,246,0.15)',  text: '#60a5fa' },
    UPDATE:       { bg: 'rgba(139,92,246,0.15)',  text: '#a78bfa' },
    DELETE:       { bg: 'rgba(239,68,68,0.15)',   text: '#f87171' },
}

function EventBadge({ event }: { event: string }) {
    const c = EVENT_COLORS[event] ?? { bg: 'rgba(100,116,139,0.15)', text: '#94a3b8' }
    return (
        <span style={{
            background: c.bg, color: c.text,
            padding: '2px 10px', borderRadius: 9999,
            fontSize: 11, fontWeight: 600, letterSpacing: '.04em',
        }}>{event}</span>
    )
}

function fmtDate(iso: string) {
    return new Date(iso).toLocaleString('pt-BR', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
    })
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function AuditoriaIndex({ logs, filtros, eventos, modelos }: Props) {
    const [f, setF] = useState(filtros)

    function apply() {
        router.get(route('auditoria.index'), f, { preserveScroll: true, replace: true })
    }

    function clear() {
        setF({})
        router.get(route('auditoria.index'), {}, { preserveScroll: true, replace: true })
    }

    const hasFilters = Object.values(f).some(Boolean)

    return (
        <AuthenticatedLayout>
            <Head title="Auditoria" />

            <div style={{ minHeight: '100vh', background: S.bg, padding: '24px 20px' }}>
                <div style={{ maxWidth: 1280, margin: '0 auto' }}>
                    <PageHeader
                        title="Auditoria do Sistema"
                        subtitle={`${logs.total.toLocaleString('pt-BR')} registros encontrados`}
                        icon={<Shield size={20} />}
                    />

                    {/* ── Filtros ─────────────────────────────────────────── */}
                    <div style={{
                        background: S.card, border: `1px solid ${S.border}`,
                        borderRadius: 12, padding: '16px 20px', marginBottom: 20,
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                        gap: 10,
                    }}>
                        {[
                            { key: 'user',   placeholder: 'Usuário / CPF' },
                            { key: 'de',     placeholder: 'Data inicial', type: 'date' },
                            { key: 'ate',    placeholder: 'Data final',   type: 'date' },
                            { key: 'ip',     placeholder: 'IP address' },
                        ].map(({ key, placeholder, type = 'text' }) => (
                            <input
                                key={key}
                                type={type}
                                placeholder={placeholder}
                                value={(f as any)[key] ?? ''}
                                onChange={e => setF(p => ({ ...p, [key]: e.target.value }))}
                                onKeyDown={e => e.key === 'Enter' && apply()}
                                style={{
                                    background: S.input, border: `1px solid ${S.border}`,
                                    borderRadius: 8, padding: '8px 12px', color: S.cream,
                                    fontSize: 13, outline: 'none', width: '100%',
                                }}
                            />
                        ))}

                        <select
                            value={f.event ?? ''}
                            onChange={e => setF(p => ({ ...p, event: e.target.value }))}
                            style={{
                                background: S.input, border: `1px solid ${S.border}`,
                                borderRadius: 8, padding: '8px 12px', color: S.cream,
                                fontSize: 13, outline: 'none',
                            }}
                        >
                            <option value="">Todos os eventos</option>
                            {eventos.map(ev => <option key={ev} value={ev}>{ev}</option>)}
                        </select>

                        <select
                            value={f.auditable_type ?? ''}
                            onChange={e => setF(p => ({ ...p, auditable_type: e.target.value }))}
                            style={{
                                background: S.input, border: `1px solid ${S.border}`,
                                borderRadius: 8, padding: '8px 12px', color: S.cream,
                                fontSize: 13, outline: 'none',
                            }}
                        >
                            <option value="">Todos os modelos</option>
                            {modelos.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                        </select>

                        <div style={{ display: 'flex', gap: 8, gridColumn: 'span 1' }}>
                            <button
                                onClick={apply}
                                style={{
                                    flex: 1, background: S.brand, color: '#fff',
                                    border: 'none', borderRadius: 8, padding: '8px 0',
                                    fontSize: 13, fontWeight: 600, cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                                }}
                            >
                                <Search size={14} /> Filtrar
                            </button>
                            {hasFilters && (
                                <button
                                    onClick={clear}
                                    style={{
                                        background: 'transparent', color: S.muted,
                                        border: `1px solid ${S.border}`, borderRadius: 8,
                                        padding: '8px 12px', cursor: 'pointer',
                                    }}
                                ><X size={14} /></button>
                            )}
                        </div>
                    </div>

                    {/* ── Tabela ──────────────────────────────────────────── */}
                    <div style={{
                        background: S.card, border: `1px solid ${S.border}`,
                        borderRadius: 12, overflow: 'hidden',
                    }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: 'rgba(168,64,20,0.08)' }}>
                                    {['Data/Hora', 'Usuário', 'CPF', 'Evento', 'Descrição', 'IP', ''].map(h => (
                                        <th key={h} style={{
                                            padding: '10px 14px', textAlign: 'left',
                                            fontSize: 11, fontWeight: 700, letterSpacing: '.06em',
                                            color: S.muted, textTransform: 'uppercase',
                                            borderBottom: `1px solid ${S.border}`,
                                        }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {logs.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} style={{
                                            textAlign: 'center', padding: '48px 20px',
                                            color: S.muted, fontSize: 14,
                                        }}>
                                            Nenhum registro encontrado
                                        </td>
                                    </tr>
                                ) : logs.data.map((log, i) => (
                                    <tr
                                        key={log.id}
                                        style={{
                                            borderBottom: `1px solid ${S.border}`,
                                            background: i % 2 === 1 ? 'rgba(168,64,20,0.03)' : 'transparent',
                                        }}
                                    >
                                        <td style={{ padding: '10px 14px', fontSize: 12, color: S.muted, whiteSpace: 'nowrap' }}>
                                            {fmtDate(log.created_at)}
                                        </td>
                                        <td style={{ padding: '10px 14px', fontSize: 13, color: S.cream, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {log.user_nome ?? <span style={{ color: S.muted, fontStyle: 'italic' }}>Sistema</span>}
                                        </td>
                                        <td style={{ padding: '10px 14px', fontSize: 12, color: S.muted, fontFamily: 'monospace' }}>
                                            {log.user_cpf ?? '—'}
                                        </td>
                                        <td style={{ padding: '10px 14px' }}>
                                            <EventBadge event={log.event} />
                                        </td>
                                        <td style={{ padding: '10px 14px', fontSize: 12, color: S.cream, maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {log.descricao ?? '—'}
                                        </td>
                                        <td style={{ padding: '10px 14px', fontSize: 11, color: S.muted, fontFamily: 'monospace' }}>
                                            {log.ip_address ?? '—'}
                                        </td>
                                        <td style={{ padding: '10px 14px' }}>
                                            <Link
                                                href={route('auditoria.show', log.id)}
                                                style={{
                                                    color: S.brand, display: 'inline-flex',
                                                    alignItems: 'center', gap: 4, fontSize: 12,
                                                    textDecoration: 'none',
                                                }}
                                            >
                                                <Eye size={14} /> Ver
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* ── Paginação ────────────────────────────────────────── */}
                    {logs.last_page > 1 && (
                        <div style={{ marginTop: 16 }}>
                            <Pagination
                                currentPage={logs.current_page}
                                lastPage={logs.last_page}
                                onPageChange={page =>
                                    router.get(route('auditoria.index'), { ...f, page }, { preserveScroll: true })
                                }
                            />
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    )
}
