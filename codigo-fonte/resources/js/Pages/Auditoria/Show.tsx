// resources/js/Pages/Auditoria/Show.tsx
import { Head, Link } from '@inertiajs/react'
import { ArrowLeft, Shield, Monitor, User, Clock, Hash } from 'lucide-react'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import type { PageProps } from '@/types'

interface LogDetail {
    id: string
    user_id: number | null
    user_nome: string | null
    user_cpf: string | null
    empresa_id: number | null
    event: string
    descricao: string | null
    auditable_type: string | null
    auditable_id: string | null
    old_values: Record<string, unknown> | null
    new_values: Record<string, unknown> | null
    ip_address: string | null
    user_agent: string | null
    created_at: string
}

interface Props extends PageProps { log: LogDetail }

const S = {
    bg:     '#0E0B06',
    card:   '#1A1206',
    border: 'rgba(168,64,20,0.18)',
    cream:  'rgba(255,245,238,0.88)',
    muted:  'rgba(255,245,238,0.42)',
    brand:  '#A84014',
    old:    'rgba(239,68,68,0.10)',
    new:    'rgba(59,130,246,0.10)',
    oldText:'#f87171',
    newText:'#60a5fa',
} as const

const EVENT_COLORS: Record<string, string> = {
    LOGIN: '#34d399', LOGOUT: '#94a3b8', LOGIN_FAILED: '#fbbf24',
    INSERT: '#60a5fa', UPDATE: '#a78bfa', DELETE: '#f87171',
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
    return (
        <div style={{
            background: S.card, border: `1px solid ${S.border}`,
            borderRadius: 12, overflow: 'hidden', marginBottom: 16,
        }}>
            <div style={{
                padding: '12px 20px', borderBottom: `1px solid ${S.border}`,
                display: 'flex', alignItems: 'center', gap: 8,
                background: 'rgba(168,64,20,0.06)',
            }}>
                <span style={{ color: S.brand }}>{icon}</span>
                <span style={{ color: S.cream, fontWeight: 600, fontSize: 14 }}>{title}</span>
            </div>
            <div style={{ padding: '16px 20px' }}>{children}</div>
        </div>
    )
}

function Field({ label, value, mono = false }: { label: string; value: React.ReactNode; mono?: boolean }) {
    return (
        <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 11, color: S.muted, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: 3 }}>
                {label}
            </div>
            <div style={{ fontSize: 13, color: S.cream, fontFamily: mono ? 'monospace' : undefined }}>
                {value ?? <span style={{ color: S.muted, fontStyle: 'italic' }}>—</span>}
            </div>
        </div>
    )
}

function DiffTable({ before, after }: { before: Record<string, unknown> | null; after: Record<string, unknown> | null }) {
    const allKeys = Array.from(new Set([
        ...Object.keys(before ?? {}),
        ...Object.keys(after ?? {}),
    ])).sort()

    if (allKeys.length === 0) return <span style={{ color: S.muted, fontSize: 13 }}>Sem dados registrados.</span>

    return (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
                <tr style={{ background: 'rgba(168,64,20,0.08)' }}>
                    {['Campo', 'Antes', 'Depois'].map(h => (
                        <th key={h} style={{
                            padding: '8px 12px', textAlign: 'left',
                            color: S.muted, fontWeight: 700, letterSpacing: '.05em',
                            textTransform: 'uppercase', fontSize: 10,
                            borderBottom: `1px solid ${S.border}`,
                        }}>{h}</th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {allKeys.map(key => {
                    const oldVal = before?.[key]
                    const newVal = after?.[key]
                    const changed = JSON.stringify(oldVal) !== JSON.stringify(newVal)
                    return (
                        <tr key={key} style={{ borderBottom: `1px solid ${S.border}` }}>
                            <td style={{ padding: '7px 12px', color: S.muted, fontFamily: 'monospace' }}>{key}</td>
                            <td style={{
                                padding: '7px 12px', fontFamily: 'monospace',
                                background: changed && oldVal !== undefined ? S.old : 'transparent',
                                color: changed ? S.oldText : S.cream,
                                maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                            }}>
                                {oldVal !== undefined ? String(oldVal) : <span style={{ color: S.muted }}>—</span>}
                            </td>
                            <td style={{
                                padding: '7px 12px', fontFamily: 'monospace',
                                background: changed && newVal !== undefined ? S.new : 'transparent',
                                color: changed ? S.newText : S.cream,
                                maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                            }}>
                                {newVal !== undefined ? String(newVal) : <span style={{ color: S.muted }}>—</span>}
                            </td>
                        </tr>
                    )
                })}
            </tbody>
        </table>
    )
}

export default function AuditoriaShow({ log }: Props) {
    const eventColor = EVENT_COLORS[log.event] ?? '#94a3b8'

    return (
        <AuthenticatedLayout>
            <Head title={`Auditoria — ${log.event}`} />

            <div style={{ minHeight: '100vh', background: S.bg, padding: '24px 20px' }}>
                <div style={{ maxWidth: 900, margin: '0 auto' }}>

                    {/* Header */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                        <Link
                            href={route('auditoria.index')}
                            style={{
                                color: S.muted, display: 'flex', alignItems: 'center',
                                gap: 6, fontSize: 13, textDecoration: 'none',
                            }}
                        >
                            <ArrowLeft size={16} /> Voltar
                        </Link>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <Shield size={20} style={{ color: S.brand }} />
                            <h1 style={{ fontSize: 20, fontWeight: 700, color: S.cream, margin: 0 }}>
                                Detalhe do Registro
                            </h1>
                            <span style={{
                                background: `${eventColor}22`, color: eventColor,
                                padding: '3px 12px', borderRadius: 9999,
                                fontSize: 12, fontWeight: 700,
                            }}>{log.event}</span>
                        </div>
                    </div>

                    {/* Quem + Quando */}
                    <Section title="Identificação" icon={<User size={15} />}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0 32px' }}>
                            <Field label="Usuário"    value={log.user_nome} />
                            <Field label="CPF"        value={log.user_cpf} mono />
                            <Field label="ID Usuário" value={log.user_id?.toString()} mono />
                            <Field label="Empresa ID" value={log.empresa_id?.toString()} mono />
                        </div>
                    </Section>

                    <Section title="Contexto" icon={<Clock size={15} />}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0 32px' }}>
                            <Field label="Data/Hora" value={new Date(log.created_at).toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'medium' })} />
                            <Field label="Descrição" value={log.descricao} />
                        </div>
                    </Section>

                    <Section title="Entidade" icon={<Hash size={15} />}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0 32px' }}>
                            <Field label="Tipo"      value={log.auditable_type ? log.auditable_type.split('\\').pop() : null} />
                            <Field label="Classe"    value={log.auditable_type} mono />
                            <Field label="ID"        value={log.auditable_id} mono />
                        </div>
                    </Section>

                    <Section title="Rede" icon={<Monitor size={15} />}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0 32px' }}>
                            <Field label="IP Address"  value={log.ip_address} mono />
                            <Field label="User Agent"  value={
                                <span style={{ fontSize: 11, wordBreak: 'break-all' }}>{log.user_agent}</span>
                            } />
                        </div>
                    </Section>

                    {/* Diff de dados */}
                    {(log.old_values || log.new_values) && (
                        <Section title="Dados Alterados (antes → depois)" icon={<Shield size={15} />}>
                            <DiffTable before={log.old_values} after={log.new_values} />
                        </Section>
                    )}

                    {/* ID do log */}
                    <div style={{ textAlign: 'center', marginTop: 8 }}>
                        <span style={{ fontSize: 11, color: S.muted, fontFamily: 'monospace' }}>
                            Log ID: {log.id}
                        </span>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    )
}
