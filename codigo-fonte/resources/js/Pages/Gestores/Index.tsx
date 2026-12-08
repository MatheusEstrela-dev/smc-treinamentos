// resources/js/Pages/Gestores/Index.tsx
import { useState, useMemo } from 'react'
import { Head, router, useForm } from '@inertiajs/react'
import { X, AlertTriangle, Search } from 'lucide-react'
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

interface UsuarioSimples {
    id: number
    name: string
    cod_pessoa: string
}

interface Gestor {
    id: number
    name: string
    cod_pessoa: string
    unidades_gerenciadas: UnidadeSeo[]
}

interface GestorRow {
    _gestor_id: number
    _gestor: Gestor
    Nome: string
    'Cod. Pessoa': string
    'Unidade SEO': string
    Setor: string
}

type ModalState =
    | { type: 'none' }
    | { type: 'create' }
    | { type: 'view'; gestor: Gestor }
    | { type: 'edit'; gestor: Gestor }
    | { type: 'delete'; gestor: Gestor }

interface Props extends PageProps {
    gestores: Gestor[]
    unidades: UnidadeSeo[]
    usuarios: UsuarioSimples[]
    filtros: { q?: string; setor?: string }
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

// ─── Unidade checkboxes ───────────────────────────────────────────────────────

function UnidadeCheckboxList({
    unidades,
    selected,
    onToggle,
    error,
}: {
    unidades: UnidadeSeo[]
    selected: string[]
    onToggle: (id: string) => void
    error?: string
}) {
    const [busca, setBusca] = useState('')

    const filtradas = useMemo(() => {
        const q = busca.trim().toLowerCase()
        if (!q) return unidades
        return unidades.filter(
            (u) =>
                String(u.cod_unidade_seo).includes(q) ||
                u.sigla_localizacao.toLowerCase().includes(q) ||
                u.descricao_seo.toLowerCase().includes(q),
        )
    }, [busca, unidades])

    return (
        <div>
            <span className="mb-2 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: S.label }}>
                Unidades SEO Gerenciadas
            </span>

            {/* Campo de busca */}
            <div
                className="mb-2 flex items-center gap-2 rounded-lg border px-3 py-1.5"
                style={{ borderColor: S.inputBd, background: S.input }}
            >
                <Search size={13} strokeWidth={1.8} style={{ color: S.muted, flexShrink: 0 }} />
                <input
                    type="text"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    placeholder="Buscar por número, sigla ou descrição…"
                    className="w-full bg-transparent text-xs outline-none placeholder:opacity-50"
                    style={{ color: S.cream }}
                />
                {busca && (
                    <button
                        type="button"
                        onClick={() => setBusca('')}
                        className="flex-shrink-0"
                        style={{ color: S.muted }}
                    >
                        <X size={12} strokeWidth={1.8} />
                    </button>
                )}
            </div>

            {/* Lista de checkboxes */}
            <div
                className="max-h-52 space-y-1 overflow-y-auto rounded-xl border p-3"
                style={{ borderColor: S.inputBd, background: S.input }}
            >
                {filtradas.map((u) => (
                    <label
                        key={u.cod_unidade_seo}
                        className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/[0.04]"
                    >
                        <input
                            type="checkbox"
                            checked={selected.includes(String(u.cod_unidade_seo))}
                            onChange={() => onToggle(String(u.cod_unidade_seo))}
                            className="h-4 w-4 rounded accent-brand"
                        />
                        <span className="text-sm" style={{ color: S.cream }}>
                            <span className="font-mono text-xs font-semibold" style={{ color: S.muted }}>#{u.cod_unidade_seo}</span>
                            <span className="ml-2 font-medium">{u.sigla_localizacao}</span>
                            <span className="ml-2 text-xs" style={{ color: S.muted }}>{u.descricao_seo}</span>
                        </span>
                    </label>
                ))}
                {filtradas.length === 0 && (
                    <p className="px-2 py-1 text-xs" style={{ color: S.muted }}>
                        {unidades.length === 0 ? 'Nenhuma unidade disponível.' : 'Nenhuma unidade encontrada.'}
                    </p>
                )}
            </div>

            {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
        </div>
    )
}

// ─── Modal shell ──────────────────────────────────────────────────────────────

function ModalShell({
    title,
    onClose,
    children,
}: {
    title: string
    onClose: () => void
    children: React.ReactNode
}) {
    return (
        <ModalBackdrop onClose={onClose}>
            <div
                className="flex flex-col overflow-hidden rounded-2xl shadow-2xl"
                style={{
                    width: '480px',
                    maxWidth: 'calc(100vw - 32px)',
                    maxHeight: 'calc(100vh - 64px)',
                    background: S.bg,
                    border: `1px solid ${S.border}`,
                    boxShadow: '0 32px 80px rgba(0,0,0,0.72)',
                }}
            >
                <div
                    className="flex h-12 flex-shrink-0 items-center justify-between px-5"
                    style={{ borderBottom: `1px solid ${S.border}` }}
                >
                    <span className="text-sm font-semibold" style={{ color: S.cream }}>{title}</span>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Fechar"
                        className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors"
                        style={{ color: S.muted }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = S.cream }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = S.muted }}
                    >
                        <X size={15} strokeWidth={1.6} />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
            </div>
        </ModalBackdrop>
    )
}

// ─── Shared form actions ──────────────────────────────────────────────────────

function FormActions({ processing, onCancel }: { processing: boolean; onCancel: () => void }) {
    return (
        <div className="flex items-center gap-3 pt-1">
            <button
                type="submit"
                disabled={processing}
                className="rounded-lg px-5 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50"
                style={{ background: S.brand }}
                onMouseEnter={(e) => { if (!processing) (e.currentTarget as HTMLElement).style.background = '#8f3511' }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = S.brand }}
            >
                Salvar
            </button>
            <button
                type="button"
                onClick={onCancel}
                className="rounded-lg border px-5 py-2 text-sm font-semibold transition-colors"
                style={{ borderColor: S.inputBd, color: S.muted }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.brand; (e.currentTarget as HTMLElement).style.color = S.cream }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.inputBd; (e.currentTarget as HTMLElement).style.color = S.muted }}
            >
                Cancelar
            </button>
        </div>
    )
}

// ─── View modal ───────────────────────────────────────────────────────────────

function ViewModal({ gestor, onClose }: { gestor: Gestor; onClose: () => void }) {
    return (
        <ModalShell title={`Gestor — ${gestor.name}`} onClose={onClose}>
            <div className="space-y-4">
                {[
                    { label: 'Nome',        value: gestor.name },
                    { label: 'Cod. Pessoa', value: gestor.cod_pessoa },
                ].map(({ label, value }) => (
                    <div key={label}>
                        <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: S.label }}>{label}</span>
                        <p className="rounded-lg px-3 py-2 text-sm" style={{ background: S.input, border: `1px solid ${S.inputBd}`, color: S.cream }}>{value}</p>
                    </div>
                ))}

                <div>
                    <span className="mb-2 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: S.label }}>
                        Unidades SEO Gerenciadas
                    </span>
                    {gestor.unidades_gerenciadas.length > 0 ? (
                        <div className="space-y-1 rounded-xl border p-3" style={{ borderColor: S.inputBd, background: S.input }}>
                            {gestor.unidades_gerenciadas.map((u) => (
                                <div key={u.cod_unidade_seo} className="flex items-center gap-2 rounded-lg px-2 py-1.5">
                                    <span className="font-mono text-xs font-semibold" style={{ color: S.muted }}>#{u.cod_unidade_seo}</span>
                                    <span className="text-sm font-medium" style={{ color: S.cream }}>{u.sigla_localizacao}</span>
                                    <span className="text-xs" style={{ color: S.muted }}>{u.descricao_seo}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="rounded-lg px-3 py-2 text-sm" style={{ background: S.input, border: `1px solid ${S.inputBd}`, color: S.muted }}>
                            Nenhuma unidade vinculada.
                        </p>
                    )}
                </div>

                <div className="pt-1">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border px-5 py-2 text-sm font-semibold transition-colors"
                        style={{ borderColor: S.inputBd, color: S.muted }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.brand; (e.currentTarget as HTMLElement).style.color = S.cream }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.inputBd; (e.currentTarget as HTMLElement).style.color = S.muted }}
                    >
                        Fechar
                    </button>
                </div>
            </div>
        </ModalShell>
    )
}

// ─── Create modal ─────────────────────────────────────────────────────────────

function CreateModal({
    usuarios,
    unidades,
    onClose,
}: {
    usuarios: UsuarioSimples[]
    unidades: UnidadeSeo[]
    onClose: () => void
}) {
    const form = useForm({ user_id: '', unidades_seo_ids: [] as string[] })

    function toggleUnidade(id: string) {
        const curr = form.data.unidades_seo_ids
        form.setData('unidades_seo_ids', curr.includes(id) ? curr.filter((v) => v !== id) : [...curr, id])
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        form.post('/gestores', { preserveScroll: true, onSuccess: onClose })
    }

    return (
        <ModalShell title="Adicionar Gestor" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label
                        htmlFor="user_id"
                        className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider"
                        style={{ color: S.label }}
                    >
                        Usuário
                    </label>
                    <select
                        id="user_id"
                        value={form.data.user_id}
                        onChange={(e) => form.setData('user_id', e.target.value)}
                        className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                        style={{ background: S.input, border: `1px solid ${S.inputBd}`, color: form.data.user_id ? S.cream : S.muted }}
                        onFocus={(e) => { (e.target as HTMLSelectElement).style.borderColor = S.brand }}
                        onBlur={(e)  => { (e.target as HTMLSelectElement).style.borderColor = S.inputBd }}
                    >
                        <option value="">Selecione um usuário…</option>
                        {usuarios.map((u) => (
                            <option key={u.id} value={String(u.id)}>
                                {u.name} — {u.cod_pessoa}
                            </option>
                        ))}
                    </select>
                    {usuarios.length === 0 && (
                        <p className="mt-1 text-xs" style={{ color: S.muted }}>
                            Nenhum usuário elegível (sem role gestor) disponível.
                        </p>
                    )}
                    {form.errors.user_id && <p className="mt-1 text-xs text-red-400">{form.errors.user_id}</p>}
                </div>

                <UnidadeCheckboxList
                    unidades={unidades}
                    selected={form.data.unidades_seo_ids}
                    onToggle={toggleUnidade}
                    error={form.errors.unidades_seo_ids as string | undefined}
                />

                <FormActions processing={form.processing} onCancel={onClose} />
            </form>
        </ModalShell>
    )
}

// ─── Edit modal ───────────────────────────────────────────────────────────────

function EditModal({
    gestor,
    unidades,
    onClose,
}: {
    gestor: Gestor
    unidades: UnidadeSeo[]
    onClose: () => void
}) {
    const form = useForm({
        unidades_seo_ids: gestor.unidades_gerenciadas.map((u) => String(u.cod_unidade_seo)),
    })

    function toggleUnidade(id: string) {
        const curr = form.data.unidades_seo_ids
        form.setData('unidades_seo_ids', curr.includes(id) ? curr.filter((v) => v !== id) : [...curr, id])
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        form.put(`/gestores/${gestor.id}`, { preserveScroll: true, onSuccess: onClose })
    }

    return (
        <ModalShell title={`Editar Gestor — ${gestor.name}`} onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <span
                        className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider"
                        style={{ color: S.label }}
                    >
                        Usuário
                    </span>
                    <p
                        className="rounded-lg px-3 py-2 text-sm"
                        style={{ background: S.input, border: `1px solid ${S.inputBd}`, color: S.muted }}
                    >
                        {gestor.name}
                        <span className="ml-2 text-xs opacity-60">— {gestor.cod_pessoa}</span>
                    </p>
                </div>

                <UnidadeCheckboxList
                    unidades={unidades}
                    selected={form.data.unidades_seo_ids}
                    onToggle={toggleUnidade}
                    error={form.errors.unidades_seo_ids as string | undefined}
                />

                <FormActions processing={form.processing} onCancel={onClose} />
            </form>
        </ModalShell>
    )
}

// ─── Delete confirmation modal ────────────────────────────────────────────────

function DeleteModal({ gestor, onClose }: { gestor: Gestor; onClose: () => void }) {
    const [processing, setProcessing] = useState(false)

    function handleDelete() {
        setProcessing(true)
        router.delete(`/gestores/${gestor.id}`, {
            preserveScroll: true,
            onSuccess: onClose,
            onFinish: () => setProcessing(false),
        })
    }

    return (
        <ModalShell title="Remover Gestor" onClose={onClose}>
            <div className="space-y-5">
                <div
                    className="flex items-start gap-4 rounded-xl p-4"
                    style={{ background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.22)' }}
                >
                    <AlertTriangle size={18} className="mt-0.5 flex-shrink-0 text-red-400" strokeWidth={1.6} />
                    <div>
                        <p className="text-sm font-semibold" style={{ color: S.cream }}>
                            Remover acesso de gestor?
                        </p>
                        <p className="mt-1 text-xs leading-relaxed" style={{ color: S.muted }}>
                            <span className="font-medium" style={{ color: S.cream }}>{gestor.name}</span> perderá o
                            perfil de gestor e será desassociado de todas as suas unidades SEO. O usuário continuará no
                            sistema e poderá ser reativado como gestor a qualquer momento.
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
                        {processing ? 'Removendo…' : 'Confirmar remoção'}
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

// ─── Table config ─────────────────────────────────────────────────────────────

const COLUMNS = [
    { key: 'Nome'        as const, label: 'Nome'        },
    { key: 'Cod. Pessoa' as const, label: 'Cod. Pessoa' },
    { key: 'Unidade SEO' as const, label: 'Unidade SEO' },
    { key: 'Setor'       as const, label: 'Setor'       },
]

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function GestoresIndex({ gestores, unidades, usuarios, filtros }: Props) {
    const [modal, setModal] = useState<ModalState>({ type: 'none' })

    const filterFields: FilterField[] = [
        { key: 'q',    label: 'Busca Geral', type: 'text',   placeholder: 'Nome, código pessoa…' },
        { key: 'setor', label: 'Unidade SEO', type: 'select', options: [
            { value: '', label: 'Todas as unidades' },
            ...unidades.map((u) => ({
                value: String(u.cod_unidade_seo),
                label: `${u.sigla_localizacao} — ${u.descricao_seo}`,
            })),
        ]},
    ]

    const rows: GestorRow[] = gestores.flatMap((gestor) =>
        gestor.unidades_gerenciadas.length > 0
            ? gestor.unidades_gerenciadas.map((u) => ({
                _gestor_id:    gestor.id,
                _gestor:       gestor,
                Nome:          gestor.name,
                'Cod. Pessoa': gestor.cod_pessoa,
                'Unidade SEO': u.sigla_localizacao,
                Setor:         u.descricao_seo,
            }))
            : [{
                _gestor_id:    gestor.id,
                _gestor:       gestor,
                Nome:          gestor.name,
                'Cod. Pessoa': gestor.cod_pessoa,
                'Unidade SEO': '—',
                Setor:         '—',
            }]
    )

    function handleApplyFilters(values: Record<string, string>) {
        router.get('/gestores', { q: values['q'], setor: values['setor'] }, { preserveState: true })
    }

    function closeModal() {
        setModal({ type: 'none' })
    }

    return (
        <AuthenticatedLayout title="Cadastro de Gestor" breadcrumbs={[{ label: 'Gestores' }]}>
            <Head title="Cadastro de Gestor" />

            <PageHeader
                title="Cadastro de Gestor"
                actions={
                    <button
                        type="button"
                        onClick={() => setModal({ type: 'create' })}
                        className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
                    >
                        + Adicionar
                    </button>
                }
            />

            <SearchFiltersPanel fields={filterFields} onApply={handleApplyFilters} />

            <DataTable
                columns={COLUMNS}
                rows={rows}
                actions={(row) => (
                    <RowActions
                        onView={() => setModal({ type: 'view', gestor: row._gestor })}
                        onEdit={() => setModal({ type: 'edit', gestor: row._gestor })}
                        onDelete={() => setModal({ type: 'delete', gestor: row._gestor })}
                    />
                )}
            />

            <Pagination currentPage={1} lastPage={1} baseUrl="/gestores" />

            {modal.type === 'create' && (
                <CreateModal usuarios={usuarios} unidades={unidades} onClose={closeModal} />
            )}
            {modal.type === 'view' && (
                <ViewModal gestor={modal.gestor} onClose={closeModal} />
            )}
            {modal.type === 'edit' && (
                <EditModal gestor={modal.gestor} unidades={unidades} onClose={closeModal} />
            )}
            {modal.type === 'delete' && (
                <DeleteModal gestor={modal.gestor} onClose={closeModal} />
            )}
        </AuthenticatedLayout>
    )
}
