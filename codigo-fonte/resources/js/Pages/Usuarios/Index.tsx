// resources/js/Pages/Usuarios/Index.tsx
import { useState, useEffect } from 'react'
import { Head, router, useForm } from '@inertiajs/react'
import { X, AlertTriangle, Eye, EyeOff, Upload, History } from 'lucide-react'
import axios from 'axios'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import { PageHeader } from '@/components/molecules/PageHeader'
import { DataTable } from '@/components/molecules/DataTable'
import { RowActions } from '@/components/molecules/RowActions'
import { Pagination } from '@/components/molecules/Pagination'
import { SearchFiltersPanel, type FilterField } from '@/components/molecules/SearchFiltersPanel'
import { ModalBackdrop } from '@/components/atoms/ModalBackdrop'
import type { PageProps } from '@/types'

// ─── Types ────────────────────────────────────────────────────────────────────

interface UnidadeSeo {
    cod_unidade_seo: number
    sigla_localizacao: string
    descricao_seo: string
}

interface Cargo {
    id: number
    nome_cargo: string
}

interface Usuario {
    id: number
    name: string
    email: string
    cod_pessoa: string
    perfil: string
    situacao: string | null
    cod_unidade_seo: number | null
    id_cargo: number | null
    unidade_seo: UnidadeSeo | null
    cargo: Cargo | null
    roles: string[]
}

interface PaginatedUsuarios {
    data: Usuario[]
    current_page: number
    last_page: number
    per_page: number
    total: number
}

interface UsuarioRow {
    _usuario_id: number
    _usuario: Usuario
    Nome: string
    'Cod. Pessoa': string
    Cargo: string
    Setor: string
    Situacao: string | null
}

type ModalState =
    | { type: 'none' }
    | { type: 'create' }
    | { type: 'view'; usuario: Usuario }
    | { type: 'edit'; usuario: Usuario }
    | { type: 'delete'; usuario: Usuario }
    | { type: 'bulk-delete' }
    | { type: 'import' }
    | { type: 'import-history' }

interface PaginatedUsuarios {
    data: Usuario[]
    current_page: number
    last_page: number
    per_page: number
    total: number
}

interface Props extends PageProps {
    usuarios: PaginatedUsuarios
    unidades: UnidadeSeo[]
    cargos: Cargo[]
    situacoes: string[]
    filtros: { q?: string; cargo?: string; setor?: string; situacao?: string }
}

interface CsvImportRecord {
    id: number
    filename: string
    status: 'pending' | 'processing' | 'done' | 'failed'
    total_rows: number | null
    processed_rows: number
    error_rows: number
    skipped_rows: number
    error_message: string | null
    created_at: string
}

// ─── Shared styles ────────────────────────────────────────────────────────────

const S = {
    bg:      '#1E1008',
    border:  'rgba(168, 64, 20, 0.18)',
    cream:   'rgba(255, 245, 238, 0.88)',
    muted:   'rgba(255, 245, 238, 0.40)',
    input:   '#130A04',
    inputBd: 'rgba(168, 64, 20, 0.22)',
    brand:   '#A84014',
    label:   'rgba(255, 245, 238, 0.52)',
    danger:  '#dc2626',
} as const

// ─── Global window types ──────────────────────────────────────────────────────

declare global {
    interface Window {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Echo: any
        axios: import('axios').AxiosInstance
    }
}

// ─── StatusBadge ──────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: CsvImportRecord['status'] }) {
    const map = {
        pending:    { label: 'Aguardando',    bg: 'rgba(234,179,8,0.15)',   color: '#ca8a04' },
        processing: { label: 'Processando',   bg: 'rgba(59,130,246,0.15)',  color: '#3b82f6' },
        done:       { label: 'Concluído',     bg: 'rgba(34,197,94,0.15)',   color: '#16a34a' },
        failed:     { label: 'Falhou',        bg: 'rgba(220,38,38,0.15)',   color: '#dc2626' },
    }
    const { label, bg, color } = map[status]
    return (
        <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
            style={{ background: bg, color }}
        >
            {label}
        </span>
    )
}

// ─── SituacaoBadge ────────────────────────────────────────────────────────────

function SituacaoBadge({ situacao }: { situacao: string | null }) {
    if (!situacao) return <span style={{ color: S.muted }}>—</span>

    const cfg: Record<string, { label: string; bg: string; color: string }> = {
        NORMAL:   { label: 'Normal',   bg: 'rgba(34,197,94,0.15)',  color: '#16a34a' },
        AFASTADO: { label: 'Afastado', bg: 'rgba(234,179,8,0.15)',  color: '#ca8a04' },
    }
    const item = cfg[situacao] ?? { label: situacao, bg: 'rgba(148,163,184,0.15)', color: '#94a3b8' }

    return (
        <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
            style={{ background: item.bg, color: item.color }}
        >
            {item.label}
        </span>
    )
}

// ─── Modal shell ──────────────────────────────────────────────────────────────

function ModalShell({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
    return (
        <ModalBackdrop onClose={onClose}>
            <div
                className="flex flex-col overflow-hidden rounded-2xl shadow-2xl"
                style={{ width: '480px', maxWidth: 'calc(100vw - 32px)', maxHeight: 'calc(100vh - 64px)', background: S.bg, border: `1px solid ${S.border}`, boxShadow: '0 32px 80px rgba(0,0,0,0.72)' }}
            >
                <div className="flex h-12 flex-shrink-0 items-center justify-between px-5" style={{ borderBottom: `1px solid ${S.border}` }}>
                    <span className="text-sm font-semibold" style={{ color: S.cream }}>{title}</span>
                    <button type="button" onClick={onClose} aria-label="Fechar" className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors" style={{ color: S.muted }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = S.cream }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = S.muted }}>
                        <X size={15} strokeWidth={1.6} />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
            </div>
        </ModalBackdrop>
    )
}

// ─── Shared components ────────────────────────────────────────────────────────

function FormActions({ processing, onCancel }: { processing: boolean; onCancel: () => void }) {
    return (
        <div className="flex items-center gap-3 pt-1">
            <button type="submit" disabled={processing} className="rounded-lg px-5 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50" style={{ background: S.brand }} onMouseEnter={(e) => { if (!processing) (e.currentTarget as HTMLElement).style.background = '#8f3511' }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = S.brand }}>Salvar</button>
            <button type="button" onClick={onCancel} className="rounded-lg border px-5 py-2 text-sm font-semibold transition-colors" style={{ borderColor: S.inputBd, color: S.muted }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.brand; (e.currentTarget as HTMLElement).style.color = S.cream }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.inputBd; (e.currentTarget as HTMLElement).style.color = S.muted }}>Cancelar</button>
        </div>
    )
}

function Field({ id, label, children, error }: { id?: string; label: string; children: React.ReactNode; error?: string }) {
    return (
        <div>
            <label htmlFor={id} className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: S.label }}>{label}</label>
            {children}
            {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
        </div>
    )
}

function TextInput({ id, value, onChange, placeholder, type = 'text', autoComplete }: { id?: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; autoComplete?: string }) {
    return (
        <input id={id} type={type} value={value} autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={{ background: S.input, border: `1px solid ${S.inputBd}`, color: S.cream }} onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = S.brand }} onBlur={(e) => { (e.target as HTMLInputElement).style.borderColor = S.inputBd }} />
    )
}

function SelectInput({ id, value, onChange, children }: { id?: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
    return (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={{ background: S.input, border: `1px solid ${S.inputBd}`, color: S.cream }} onFocus={(e) => { (e.target as HTMLSelectElement).style.borderColor = S.brand }} onBlur={(e) => { (e.target as HTMLSelectElement).style.borderColor = S.inputBd }}>
            {children}
        </select>
    )
}

// ─── CSV Import modal ─────────────────────────────────────────────────────────

type ImportPhase = 'upload' | 'processing' | 'result'

function CsvImportModal({ onClose }: { onClose: () => void }) {
    const [phase, setPhase]     = useState<ImportPhase>('upload')
    const [file, setFile]       = useState<File | null>(null)
    const [dragging, setDragging] = useState(false)
    const [loading, setLoading] = useState(false)
    const [importData, setImportData] = useState<CsvImportRecord | null>(null)

    function handleFile(f: File) {
        if (!f.name.endsWith('.csv') && !f.name.endsWith('.txt')) return
        setFile(f)
    }

    async function handleSubmit() {
        if (!file) return
        setLoading(true)
        const form = new FormData()
        form.append('file', file)
        try {
            const res = await axios.post('/usuarios/csv-import', form, {
                headers: { 'Content-Type': 'multipart/form-data' },
            })
            const { import_id } = res.data
            setPhase('processing')

            if (window.Echo) {
                window.Echo
                    .private(`csv-import.${import_id}`)
                    .listen('.CsvImportUpdated', (e: { import: CsvImportRecord }) => {
                        if (e.import.status === 'done' || e.import.status === 'failed') {
                            setImportData(e.import)
                            setPhase('result')
                        }
                    })
            } else {
                const interval = setInterval(async () => {
                    try {
                        const histRes = await axios.get('/usuarios/csv-import')
                        const imports: CsvImportRecord[] = histRes.data.data || []
                        const match = imports.find(i => i.id === import_id)
                        if (match && (match.status === 'done' || match.status === 'failed')) {
                            clearInterval(interval)
                            setImportData(match)
                            setPhase('result')
                        }
                    } catch (e) {}
                }, 1500)
            }
        } catch (err: any) {
            console.error('Import upload error:', err.response?.data || err.message)
            setPhase('result')
            setImportData({
                id: 0,
                filename: file.name,
                status: 'failed',
                total_rows: 0,
                processed_rows: 0,
                error_rows: 0,
                skipped_rows: 0,
                error_message: err.response?.data?.message || err.message || 'Erro de rede',
                created_at: new Date().toISOString()
            } as any)
        } finally {
            setLoading(false)
        }
    }

    return (
        <ModalShell title="Importar Usuários via CSV" onClose={onClose}>
            {phase === 'upload' && (
                <div className="space-y-5">
                    <div
                        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f) }}
                        className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer"
                        style={{
                            borderColor: dragging ? S.brand : S.inputBd,
                            background: dragging ? 'rgba(168,64,20,0.06)' : 'transparent',
                        }}
                        onClick={() => document.getElementById('csv-file-input')?.click()}
                    >
                        <input
                            id="csv-file-input"
                            type="file"
                            accept=".csv,.txt"
                            className="hidden"
                            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
                        />
                        <p className="text-sm" style={{ color: S.muted }}>
                            {file
                                ? <span style={{ color: S.cream }}>{file.name}</span>
                                : <>Arraste um arquivo <span style={{ color: S.brand }}>.csv</span> ou clique para selecionar</>
                            }
                        </p>
                        <p className="mt-1 text-[11px]" style={{ color: S.label }}>Máximo 100 MB</p>
                    </div>

                    <div className="rounded-lg p-3 text-[11px] leading-relaxed" style={{ background: S.input, color: S.muted }}>
                        <p className="mb-1 font-semibold" style={{ color: S.label }}>Colunas esperadas:</p>
                        <code style={{ color: S.cream }}>codigo_pessoa, name, email, cargo (opcional), codigo_unidade (opcional)</code>
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                        <button
                            onClick={handleSubmit}
                            disabled={!file || loading}
                            className="rounded-lg px-5 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50"
                            style={{ background: S.brand }}
                        >
                            {loading ? 'Enviando…' : 'Iniciar importação'}
                        </button>
                        <button onClick={onClose} className="rounded-lg border px-5 py-2 text-sm font-semibold transition-colors"
                            style={{ borderColor: S.inputBd, color: S.muted }}>
                            Cancelar
                        </button>
                    </div>
                </div>
            )}

            {phase === 'processing' && (
                <div className="space-y-4 py-4 text-center">
                    <div className="mx-auto h-1.5 w-full overflow-hidden rounded-full" style={{ background: S.inputBd }}>
                        <div className="h-full animate-pulse rounded-full" style={{ background: S.brand, width: '60%' }} />
                    </div>
                    <p className="text-sm" style={{ color: S.muted }}>Processando arquivo… aguarde.</p>
                </div>
            )}

            {phase === 'result' && (
                <div className="space-y-4">
                    {importData ? (
                        <>
                            <StatusBadge status={importData.status} />
                            <div className="space-y-2 rounded-xl p-4" style={{ background: S.input }}>
                                {[
                                    { label: '✅ Processados', value: importData.processed_rows },
                                    { label: '⚠️ Erros',       value: importData.error_rows    },
                                    { label: '⏭️ Ignoradas',   value: importData.skipped_rows  },
                                ].map(({ label, value }) => (
                                    <div key={label} className="flex justify-between text-sm">
                                        <span style={{ color: S.muted }}>{label}</span>
                                        <span style={{ color: S.cream }}>{value} linhas</span>
                                    </div>
                                ))}
                            </div>
                            {importData.error_message && (
                                <p className="text-xs text-red-400">{importData.error_message}</p>
                            )}
                        </>
                    ) : (
                        <p className="text-sm text-red-400">Falha ao enviar o arquivo. Tente novamente.</p>
                    )}
                    <button onClick={onClose} className="rounded-lg border px-5 py-2 text-sm font-semibold transition-colors"
                        style={{ borderColor: S.inputBd, color: S.muted }}>
                        Fechar
                    </button>
                </div>
            )}
        </ModalShell>
    )
}

// ─── Import history modal ─────────────────────────────────────────────────────

function ImportHistoryModal({ onClose }: { onClose: () => void }) {
    const [imports, setImports] = useState<CsvImportRecord[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        axios.get('/usuarios/csv-import')
            .then((res) => setImports(res.data.data ?? []))
            .finally(() => setLoading(false))
    }, [])

    return (
        <ModalShell title="Histórico de Importações" onClose={onClose}>
            {loading ? (
                <p className="text-sm" style={{ color: S.muted }}>Carregando…</p>
            ) : imports.length === 0 ? (
                <p className="text-sm" style={{ color: S.muted }}>Nenhuma importação encontrada.</p>
            ) : (
                <div className="space-y-3">
                    {imports.map((imp) => (
                        <div key={imp.id} className="rounded-xl p-4 space-y-2" style={{ background: S.input, border: `1px solid ${S.inputBd}` }}>
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm truncate" style={{ color: S.cream }}>{imp.filename}</span>
                                <StatusBadge status={imp.status} />
                            </div>
                            <p className="text-[11px]" style={{ color: S.label }}>
                                {new Date(imp.created_at).toLocaleString('pt-BR')}
                            </p>
                            {(imp.status === 'done' || imp.status === 'failed') && (
                                <div className="flex gap-4 text-[11px]" style={{ color: S.muted }}>
                                    <span>✅ {imp.processed_rows}</span>
                                    <span>⚠️ {imp.error_rows}</span>
                                    <span>⏭️ {imp.skipped_rows}</span>
                                </div>
                            )}
                            {imp.error_message && (
                                <p className="text-[11px] text-red-400 truncate">{imp.error_message}</p>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </ModalShell>
    )
}

// ─── View modal ───────────────────────────────────────────────────────────────

function ViewModal({ usuario, onClose }: { usuario: Usuario; onClose: () => void }) {
    const fields = [
        { label: 'Nome',        value: usuario.name },
        { label: 'Email',       value: usuario.email },
        { label: 'Cod. Pessoa', value: usuario.cod_pessoa },
        { label: 'Perfil',      value: usuario.perfil },
        { label: 'Cargo',       value: usuario.cargo?.nome_cargo ?? '—' },
        { label: 'Setor',       value: usuario.unidade_seo?.descricao_seo ?? '—' },
        { label: 'Role',        value: usuario.roles[0] ?? '—' },
    ]
    return (
        <ModalShell title={`Usuário — ${usuario.name}`} onClose={onClose}>
            <div className="space-y-4">
                {fields.map(({ label, value }) => (
                    <div key={label}>
                        <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: S.label }}>{label}</span>
                        <p className="rounded-lg px-3 py-2 text-sm" style={{ background: S.input, border: `1px solid ${S.inputBd}`, color: S.cream }}>{value}</p>
                    </div>
                ))}
                <div className="pt-1">
                    <button type="button" onClick={onClose} className="rounded-lg border px-5 py-2 text-sm font-semibold transition-colors" style={{ borderColor: S.inputBd, color: S.muted }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.brand; (e.currentTarget as HTMLElement).style.color = S.cream }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.inputBd; (e.currentTarget as HTMLElement).style.color = S.muted }}>Fechar</button>
                </div>
            </div>
        </ModalShell>
    )
}

// ─── Create modal ─────────────────────────────────────────────────────────────

function CreateModal({ unidades, cargos, onClose }: { unidades: UnidadeSeo[]; cargos: Cargo[]; onClose: () => void }) {
    const [showPassword, setShowPassword] = useState(false)
    const form = useForm({ name: '', email: '', cod_pessoa: '', perfil: '', id_cargo: '', cod_unidade_seo: '', role: 'funcionario', password: '' })

    function handleSubmit(e: React.SyntheticEvent) {
        e.preventDefault()
        form.post('/usuarios', { preserveScroll: true, onSuccess: onClose })
    }

    return (
        <ModalShell title="Adicionar Usuário" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-5">
                <Field id="create_name" label="Nome" error={form.errors.name}>
                    <TextInput id="create_name" value={form.data.name} onChange={(v) => form.setData('name', v)} placeholder="Nome completo" />
                </Field>
                <Field id="create_email" label="Email" error={form.errors.email}>
                    <TextInput id="create_email" type="email" value={form.data.email} onChange={(v) => form.setData('email', v)} placeholder="email@exemplo.com" />
                </Field>
                <Field id="create_cod_pessoa" label="Cod. Pessoa" error={form.errors.cod_pessoa}>
                    <TextInput id="create_cod_pessoa" value={form.data.cod_pessoa} onChange={(v) => form.setData('cod_pessoa', v)} placeholder="Ex: 900001" />
                </Field>
                <Field id="create_perfil" label="Perfil" error={form.errors.perfil}>
                    <TextInput id="create_perfil" value={form.data.perfil} onChange={(v) => form.setData('perfil', v)} placeholder="Ex: colaborador" />
                </Field>
                <Field id="create_id_cargo" label="Cargo" error={form.errors.id_cargo}>
                    <SelectInput id="create_id_cargo" value={form.data.id_cargo} onChange={(v) => form.setData('id_cargo', v)}>
                        <option value="">Selecione um cargo</option>
                        {cargos.map((c) => <option key={c.id} value={c.id}>{c.nome_cargo}</option>)}
                    </SelectInput>
                </Field>
                <Field id="create_cod_unidade_seo" label="Setor (Unidade SEO)" error={form.errors.cod_unidade_seo}>
                    <SelectInput id="create_cod_unidade_seo" value={form.data.cod_unidade_seo} onChange={(v) => form.setData('cod_unidade_seo', v)}>
                        <option value="">Selecione um setor</option>
                        {unidades.map((u) => <option key={u.cod_unidade_seo} value={u.cod_unidade_seo}>{u.sigla_localizacao} — {u.descricao_seo}</option>)}
                    </SelectInput>
                </Field>
                <Field id="create_role" label="Role" error={form.errors.role}>
                    <SelectInput id="create_role" value={form.data.role} onChange={(v) => form.setData('role', v)}>
                        <option value="funcionario">Funcionário</option>
                        <option value="gestor">Gestor</option>
                        <option value="admin">Admin</option>
                    </SelectInput>
                </Field>
                <Field id="create_password" label="Senha" error={form.errors.password}>
                    <div className="relative">
                        <input id="create_password" type={showPassword ? 'text' : 'password'} value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} placeholder="Senha de acesso" className="w-full rounded-lg px-3 py-2 pr-10 text-sm outline-none" style={{ background: S.input, border: `1px solid ${S.inputBd}`, color: S.cream }} onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = S.brand }} onBlur={(e) => { (e.target as HTMLInputElement).style.borderColor = S.inputBd }} />
                        <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-2.5 top-1/2 -translate-y-1/2" style={{ color: S.muted }} aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>
                            {showPassword ? <EyeOff size={15} strokeWidth={1.6} /> : <Eye size={15} strokeWidth={1.6} />}
                        </button>
                    </div>
                </Field>
                <FormActions processing={form.processing} onCancel={onClose} />
            </form>
        </ModalShell>
    )
}

// ─── Edit modal ───────────────────────────────────────────────────────────────

function EditModal({ usuario, unidades, cargos, onClose }: { usuario: Usuario; unidades: UnidadeSeo[]; cargos: Cargo[]; onClose: () => void }) {
    const [showPassword, setShowPassword] = useState(false)
    const form = useForm({
        name:            usuario.name,
        email:           usuario.email,
        cod_pessoa:      usuario.cod_pessoa,
        perfil:          usuario.perfil ?? '',
        id_cargo:        usuario.id_cargo?.toString() ?? '',
        cod_unidade_seo: usuario.cod_unidade_seo?.toString() ?? '',
        role:            usuario.roles[0] ?? 'funcionario',
        password:        '',
    })

    function handleSubmit(e: React.SyntheticEvent) {
        e.preventDefault()
        form.put(`/usuarios/${usuario.id}`, { preserveScroll: true, onSuccess: onClose })
    }

    return (
        <ModalShell title={`Editar Usuário — ${usuario.name}`} onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-5">
                <Field id="edit_name" label="Nome" error={form.errors.name}>
                    <TextInput id="edit_name" value={form.data.name} onChange={(v) => form.setData('name', v)} placeholder="Nome completo" />
                </Field>
                <Field id="edit_email" label="Email" error={form.errors.email}>
                    <TextInput id="edit_email" type="email" autoComplete="username" value={form.data.email} onChange={(v) => form.setData('email', v)} placeholder="email@exemplo.com" />
                </Field>
                <Field id="edit_cod_pessoa" label="Cod. Pessoa" error={form.errors.cod_pessoa}>
                    <TextInput id="edit_cod_pessoa" value={form.data.cod_pessoa} onChange={(v) => form.setData('cod_pessoa', v)} placeholder="Ex: 900001" />
                </Field>
                <Field id="edit_perfil" label="Perfil" error={form.errors.perfil}>
                    <TextInput id="edit_perfil" value={form.data.perfil} onChange={(v) => form.setData('perfil', v)} placeholder="Ex: colaborador" />
                </Field>
                <Field id="edit_id_cargo" label="Cargo" error={form.errors.id_cargo}>
                    <SelectInput id="edit_id_cargo" value={form.data.id_cargo} onChange={(v) => form.setData('id_cargo', v)}>
                        <option value="">Selecione um cargo</option>
                        {cargos.map((c) => <option key={c.id} value={c.id}>{c.nome_cargo}</option>)}
                    </SelectInput>
                </Field>
                <Field id="edit_cod_unidade_seo" label="Setor (Unidade SEO)" error={form.errors.cod_unidade_seo}>
                    <SelectInput id="edit_cod_unidade_seo" value={form.data.cod_unidade_seo} onChange={(v) => form.setData('cod_unidade_seo', v)}>
                        <option value="">Selecione um setor</option>
                        {unidades.map((u) => <option key={u.cod_unidade_seo} value={u.cod_unidade_seo}>{u.sigla_localizacao} — {u.descricao_seo}</option>)}
                    </SelectInput>
                </Field>
                <Field id="edit_role" label="Role" error={form.errors.role}>
                    <SelectInput id="edit_role" value={form.data.role} onChange={(v) => form.setData('role', v)}>
                        <option value="funcionario">Funcionário</option>
                        <option value="gestor">Gestor</option>
                        <option value="admin">Admin</option>
                    </SelectInput>
                </Field>
                <Field id="edit_password" label="Senha" error={form.errors.password}>
                    <div className="relative">
                        <input id="edit_password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} placeholder="Deixe em branco para não alterar" className="w-full rounded-lg px-3 py-2 pr-10 text-sm outline-none" style={{ background: S.input, border: `1px solid ${S.inputBd}`, color: S.cream }} onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = S.brand }} onBlur={(e) => { (e.target as HTMLInputElement).style.borderColor = S.inputBd }} />
                        <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-2.5 top-1/2 -translate-y-1/2" style={{ color: S.muted }} aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>
                            {showPassword ? <EyeOff size={15} strokeWidth={1.6} /> : <Eye size={15} strokeWidth={1.6} />}
                        </button>
                    </div>
                </Field>
                <FormActions processing={form.processing} onCancel={onClose} />
            </form>
        </ModalShell>
    )
}

// ─── Bulk delete modal ────────────────────────────────────────────────────────

function BulkDeleteModal({ ids, onClose }: { ids: number[]; onClose: () => void }) {
    const [processing, setProcessing] = useState(false)

    function handleDelete() {
        setProcessing(true)
        router.delete('/usuarios/bulk-destroy', {
            data: { ids },
            preserveScroll: true,
            onSuccess: onClose,
            onFinish: () => setProcessing(false),
        })
    }

    return (
        <ModalShell title="Excluir Usuários Selecionados" onClose={onClose}>
            <div className="space-y-5">
                <div className="flex items-start gap-4 rounded-xl p-4" style={{ background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.22)' }}>
                    <AlertTriangle size={18} className="mt-0.5 flex-shrink-0 text-red-400" strokeWidth={1.6} />
                    <div>
                        <p className="text-sm font-semibold" style={{ color: S.cream }}>
                            Excluir {ids.length} usuário(s) selecionado(s)?
                        </p>
                        <p className="mt-1 text-xs leading-relaxed" style={{ color: S.muted }}>
                            Esta ação não pode ser desfeita. Os registros selecionados serão removidos permanentemente.
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3 pt-1">
                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={processing}
                        className="rounded-lg px-5 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50"
                        style={{ background: S.danger }}
                        onMouseEnter={(e) => { if (!processing) (e.currentTarget as HTMLElement).style.background = '#b91c1c' }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = S.danger }}
                    >
                        {processing ? 'Excluindo…' : `Excluir ${ids.length} usuário(s)`}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border px-5 py-2 text-sm font-semibold transition-colors"
                        style={{ borderColor: S.inputBd, color: S.muted }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.brand; (e.currentTarget as HTMLElement).style.color = S.cream }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.inputBd; (e.currentTarget as HTMLElement).style.color = S.muted }}
                    >
                        Cancelar
                    </button>
                </div>
            </div>
        </ModalShell>
    )
}

// ─── Delete modal ─────────────────────────────────────────────────────────────

function DeleteModal({ usuario, onClose }: { usuario: Usuario; onClose: () => void }) {
    const [processing, setProcessing] = useState(false)

    function handleDelete() {
        setProcessing(true)
        router.delete(`/usuarios/${usuario.id}`, { preserveScroll: true, onSuccess: onClose, onFinish: () => setProcessing(false) })
    }

    return (
        <ModalShell title="Desativar Usuário" onClose={onClose}>
            <div className="space-y-5">
                <div className="flex items-start gap-4 rounded-xl p-4" style={{ background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.22)' }}>
                    <AlertTriangle size={18} className="mt-0.5 flex-shrink-0 text-red-400" strokeWidth={1.6} />
                    <div>
                        <p className="text-sm font-semibold" style={{ color: S.cream }}>Desativar este usuário?</p>
                        <p className="mt-1 text-xs leading-relaxed" style={{ color: S.muted }}>
                            <span className="font-medium" style={{ color: S.cream }}>{usuario.name}</span> será desativado do sistema. O histórico de treinamentos será preservado.
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3 pt-1">
                    <button type="button" onClick={handleDelete} disabled={processing} className="rounded-lg px-5 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50" style={{ background: S.danger }} onMouseEnter={(e) => { if (!processing) (e.currentTarget as HTMLElement).style.background = '#b91c1c' }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = S.danger }}>
                        {processing ? 'Desativando…' : 'Confirmar desativação'}
                    </button>
                    <button type="button" onClick={onClose} className="rounded-lg border px-5 py-2 text-sm font-semibold transition-colors" style={{ borderColor: S.inputBd, color: S.muted }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.brand; (e.currentTarget as HTMLElement).style.color = S.cream }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.inputBd; (e.currentTarget as HTMLElement).style.color = S.muted }}>Cancelar</button>
                </div>
            </div>
        </ModalShell>
    )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function UsuariosIndex({ usuarios, unidades, cargos, situacoes, filtros: filtrosIniciais = {} }: Props) {
    const [modal, setModal]             = useState<ModalState>({ type: 'none' })
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())

    const allPageIds   = usuarios.data.map((u) => u.id)
    const allSelected  = allPageIds.length > 0 && allPageIds.every((id) => selectedIds.has(id))
    const someSelected = !allSelected && allPageIds.some((id) => selectedIds.has(id))

    function toggleAll() {
        setSelectedIds(allSelected ? new Set() : new Set(allPageIds))
    }

    function toggleOne(id: number) {
        setSelectedIds((prev) => {
            const next = new Set(prev)
            next.has(id) ? next.delete(id) : next.add(id)
            return next
        })
    }

    const COLUMNS = [
        {
            key: '_usuario_id' as const,
            label: (
                <input
                    type="checkbox"
                    checked={allSelected}
                    ref={(el) => { if (el) el.indeterminate = someSelected }}
                    onChange={toggleAll}
                    className="cursor-pointer accent-brand"
                    aria-label="Selecionar todos"
                />
            ),
            render: (_: unknown, row: UsuarioRow) => (
                <input
                    type="checkbox"
                    checked={selectedIds.has(row._usuario_id)}
                    onChange={() => toggleOne(row._usuario_id)}
                    onClick={(e) => e.stopPropagation()}
                    className="cursor-pointer accent-brand"
                    aria-label="Selecionar linha"
                />
            ),
        },
        { key: 'Nome'        as const, label: 'Nome'        },
        { key: 'Cod. Pessoa' as const, label: 'Cod. Pessoa' },
        { key: 'Cargo'       as const, label: 'Cargo'       },
        { key: 'Setor'       as const, label: 'Setor'       },
        { key: 'Situacao'    as const, label: 'Situação', render: (v: unknown) => <SituacaoBadge situacao={v as string | null} /> },
    ]

    const filterFields: FilterField[] = [
        { key: 'q',        label: 'Busca Geral', type: 'text',   placeholder: 'Nome ou Cod. Pessoa…' },
        { key: 'cargo',    label: 'Cargo',       type: 'select', options: [
            { value: '', label: 'Todos os cargos' },
            ...cargos.map((c) => ({ value: String(c.id), label: c.nome_cargo })),
        ]},
        { key: 'setor',    label: 'Setor',       type: 'select', options: [
            { value: '', label: 'Todos os setores' },
            ...unidades.map((u) => ({ value: String(u.cod_unidade_seo), label: `${u.sigla_localizacao} — ${u.descricao_seo}` })),
        ]},
        { key: 'situacao', label: 'Situação',    type: 'select', options: [
            { value: '', label: 'Todas as situações' },
            ...situacoes.map((s) => ({ value: s, label: s.charAt(0) + s.slice(1).toLowerCase() })),
        ]},
    ]

    const rows: UsuarioRow[] = usuarios.data.map((usuario) => ({
        _usuario_id:   usuario.id,
        _usuario:      usuario,
        Nome:          usuario.name,
        'Cod. Pessoa': usuario.cod_pessoa,
        Cargo:         usuario.cargo?.nome_cargo ?? '—',
        Setor:         usuario.unidade_seo?.descricao_seo ?? '—',
        Situacao:      usuario.situacao,
    }))

    function handleApplyFilters(values: Record<string, string>) {
        router.get('/usuarios', { q: values['q'], cargo: values['cargo'], setor: values['setor'], situacao: values['situacao'], page: 1 }, { preserveState: true })
    }

    function closeModal() { setModal({ type: 'none' }) }

    return (
        <AuthenticatedLayout title="Gestão de Usuários" breadcrumbs={[{ label: 'Usuários' }]}>
            <Head title="Gestão de Usuários" />
            <PageHeader
                title="Gestão de Usuários"
                actions={
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setModal({ type: 'import-history' })}
                            className="flex items-center gap-1.5 rounded-lg border border-text-muted/40 bg-surface-top px-4 py-2 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-mid hover:border-text-muted/70"
                        >
                            <History size={14} strokeWidth={1.8} />
                            Histórico
                        </button>
                        <button
                            type="button"
                            onClick={() => setModal({ type: 'import' })}
                            className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors"
                            style={{ background: '#16a34a' }}
                            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = '#15803d' }}
                            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = '#16a34a' }}
                        >
                            <Upload size={14} strokeWidth={1.8} />
                            Importar CSV
                        </button>
                        <button type="button" onClick={() => setModal({ type: 'create' })} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-hover">
                            + Adicionar
                        </button>
                    </div>
                }
            />

            <SearchFiltersPanel fields={filterFields} initialValues={filtrosIniciais} onApply={handleApplyFilters} />

            {selectedIds.size > 0 && (
                <div
                    className="flex items-center justify-between rounded-xl px-4 py-2.5"
                    style={{ background: 'rgba(220,38,38,0.10)', border: '1px solid rgba(220,38,38,0.25)' }}
                >
                    <span className="text-sm font-medium" style={{ color: S.cream }}>
                        {selectedIds.size} usuário(s) selecionado(s)
                    </span>
                    <button
                        type="button"
                        onClick={() => setModal({ type: 'bulk-delete' })}
                        className="rounded-lg px-4 py-1.5 text-sm font-semibold text-white transition-colors"
                        style={{ background: S.danger }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = '#b91c1c' }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = S.danger }}
                    >
                        Excluir selecionados
                    </button>
                </div>
            )}

            <DataTable columns={COLUMNS} rows={rows} actions={(row) => (
                <RowActions
                    onView={() => setModal({ type: 'view', usuario: row._usuario })}
                    onEdit={() => setModal({ type: 'edit', usuario: row._usuario })}
                    onDelete={() => setModal({ type: 'delete', usuario: row._usuario })}
                />
            )} />

            <Pagination currentPage={usuarios.current_page} lastPage={usuarios.last_page} baseUrl="/usuarios" />

            {modal.type === 'create'         && <CreateModal unidades={unidades} cargos={cargos} onClose={closeModal} />}
            {modal.type === 'view'           && <ViewModal usuario={modal.usuario} onClose={closeModal} />}
            {modal.type === 'edit'           && <EditModal usuario={modal.usuario} unidades={unidades} cargos={cargos} onClose={closeModal} />}
            {modal.type === 'delete'         && <DeleteModal usuario={modal.usuario} onClose={closeModal} />}
            {modal.type === 'bulk-delete'    && <BulkDeleteModal ids={[...selectedIds]} onClose={() => { closeModal(); setSelectedIds(new Set()) }} />}
            {modal.type === 'import'         && <CsvImportModal onClose={closeModal} />}
            {modal.type === 'import-history' && <ImportHistoryModal onClose={closeModal} />}
        </AuthenticatedLayout>
    )
}