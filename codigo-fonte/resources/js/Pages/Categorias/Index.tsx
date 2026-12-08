// resources/js/Pages/Categorias/Index.tsx
import { useState, useMemo } from 'react'
import { Head, router, useForm } from '@inertiajs/react'
import { ChevronDownIcon } from '@heroicons/react/24/outline'
import { X, AlertTriangle, Pencil, Trash2, Plus, Search } from 'lucide-react'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import { PageHeader } from '@/components/molecules/PageHeader'
import { ModalBackdrop } from '@/components/atoms/ModalBackdrop'
import type { PageProps } from '@/types'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Subcategoria {
    id: number
    nome_subcategoria: string
}

interface Categoria {
    id: number
    nome_categoria: string
    subcategorias: Subcategoria[]
}

interface Props extends PageProps {
    categorias: Categoria[]
}

type ModalState =
    | { type: 'none' }
    | { type: 'createCategoria' }
    | { type: 'editCategoria'; categoria: Categoria }
    | { type: 'deleteCategoria'; categoria: Categoria }
    | { type: 'createSubcategoria'; categoria: Categoria }
    | { type: 'editSubcategoria'; subcategoria: Subcategoria }
    | { type: 'deleteSubcategoria'; subcategoria: Subcategoria }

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

// ─── Modal shell ──────────────────────────────────────────────────────────────

function ModalShell({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
    return (
        <ModalBackdrop onClose={onClose}>
            <div
                className="flex flex-col overflow-hidden rounded-2xl shadow-2xl"
                style={{ width: '420px', maxWidth: 'calc(100vw - 32px)', maxHeight: 'calc(100vh - 64px)', background: S.bg, border: `1px solid ${S.border}`, boxShadow: '0 32px 80px rgba(0,0,0,0.72)' }}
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

// ─── Shared form components ───────────────────────────────────────────────────

function FormActions({ processing, onCancel, submitLabel = 'Salvar' }: { processing: boolean; onCancel: () => void; submitLabel?: string }) {
    return (
        <div className="flex items-center gap-3 pt-1">
            <button type="submit" disabled={processing} className="rounded-lg px-5 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50" style={{ background: S.brand }} onMouseEnter={(e) => { if (!processing) (e.currentTarget as HTMLElement).style.background = '#8f3511' }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = S.brand }}>
                {processing ? 'Salvando…' : submitLabel}
            </button>
            <button type="button" onClick={onCancel} className="rounded-lg border px-5 py-2 text-sm font-semibold transition-colors" style={{ borderColor: S.inputBd, color: S.muted }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.brand; (e.currentTarget as HTMLElement).style.color = S.cream }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.inputBd; (e.currentTarget as HTMLElement).style.color = S.muted }}>
                Cancelar
            </button>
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

function TextInput({ id, value, onChange, placeholder }: { id?: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
    return (
        <input
            id={id}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-lg px-3 py-2 text-sm outline-none"
            style={{ background: S.input, border: `1px solid ${S.inputBd}`, color: S.cream }}
            onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = S.brand }}
            onBlur={(e) => { (e.target as HTMLInputElement).style.borderColor = S.inputBd }}
        />
    )
}

// ─── Modals: Categoria ────────────────────────────────────────────────────────

function CreateCategoriaModal({ onClose }: { onClose: () => void }) {
    const form = useForm({ nome_categoria: '' })

    function handleSubmit(e: React.SyntheticEvent) {
        e.preventDefault()
        form.post('/categorias', { preserveScroll: true, onSuccess: onClose })
    }

    return (
        <ModalShell title="Nova Categoria" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-5">
                <Field id="cc_nome" label="Nome da Categoria" error={form.errors.nome_categoria}>
                    <TextInput id="cc_nome" value={form.data.nome_categoria} onChange={(v) => form.setData('nome_categoria', v)} placeholder="Ex: Liderança e Gestão" />
                </Field>
                <FormActions processing={form.processing} onCancel={onClose} submitLabel="Criar Categoria" />
            </form>
        </ModalShell>
    )
}

function EditCategoriaModal({ categoria, onClose }: { categoria: Categoria; onClose: () => void }) {
    const form = useForm({ nome_categoria: categoria.nome_categoria })

    function handleSubmit(e: React.SyntheticEvent) {
        e.preventDefault()
        form.patch(`/categorias/${categoria.id}`, { preserveScroll: true, onSuccess: onClose })
    }

    return (
        <ModalShell title="Editar Categoria" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-5">
                <Field id="ec_nome" label="Nome da Categoria" error={form.errors.nome_categoria}>
                    <TextInput id="ec_nome" value={form.data.nome_categoria} onChange={(v) => form.setData('nome_categoria', v)} placeholder="Ex: Liderança e Gestão" />
                </Field>
                <FormActions processing={form.processing} onCancel={onClose} />
            </form>
        </ModalShell>
    )
}

function DeleteCategoriaModal({ categoria, onClose }: { categoria: Categoria; onClose: () => void }) {
    const [processing, setProcessing] = useState(false)

    function handleDelete() {
        setProcessing(true)
        router.delete(`/categorias/${categoria.id}`, { preserveScroll: true, onSuccess: onClose, onFinish: () => setProcessing(false) })
    }

    return (
        <ModalShell title="Excluir Categoria" onClose={onClose}>
            <div className="space-y-5">
                <div className="flex items-start gap-4 rounded-xl p-4" style={{ background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.22)' }}>
                    <AlertTriangle size={18} className="mt-0.5 flex-shrink-0 text-red-400" strokeWidth={1.6} />
                    <div>
                        <p className="text-sm font-semibold" style={{ color: S.cream }}>Excluir "{categoria.nome_categoria}"?</p>
                        <p className="mt-1 text-xs leading-relaxed" style={{ color: S.muted }}>
                            Esta ação também excluirá as {categoria.subcategorias.length} subcategoria(s) vinculadas. Não pode ser desfeita.
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3 pt-1">
                    <button type="button" onClick={handleDelete} disabled={processing} className="rounded-lg px-5 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50" style={{ background: S.danger }} onMouseEnter={(e) => { if (!processing) (e.currentTarget as HTMLElement).style.background = '#b91c1c' }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = S.danger }}>
                        {processing ? 'Excluindo…' : 'Confirmar exclusão'}
                    </button>
                    <button type="button" onClick={onClose} className="rounded-lg border px-5 py-2 text-sm font-semibold transition-colors" style={{ borderColor: S.inputBd, color: S.muted }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.brand; (e.currentTarget as HTMLElement).style.color = S.cream }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.inputBd; (e.currentTarget as HTMLElement).style.color = S.muted }}>
                        Cancelar
                    </button>
                </div>
            </div>
        </ModalShell>
    )
}

// ─── Modals: Subcategoria ─────────────────────────────────────────────────────

function CreateSubcategoriaModal({ categoria, onClose }: { categoria: Categoria; onClose: () => void }) {
    const form = useForm({ nome_subcategoria: '' })

    function handleSubmit(e: React.SyntheticEvent) {
        e.preventDefault()
        form.post(`/categorias/${categoria.id}/subcategorias`, { preserveScroll: true, onSuccess: onClose })
    }

    return (
        <ModalShell title={`Nova Subcategoria — ${categoria.nome_categoria}`} onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-5">
                <Field id="cs_nome" label="Nome da Subcategoria" error={form.errors.nome_subcategoria}>
                    <TextInput id="cs_nome" value={form.data.nome_subcategoria} onChange={(v) => form.setData('nome_subcategoria', v)} placeholder="Ex: Comunicação Assertiva" />
                </Field>
                <FormActions processing={form.processing} onCancel={onClose} submitLabel="Criar Subcategoria" />
            </form>
        </ModalShell>
    )
}

function EditSubcategoriaModal({ subcategoria, onClose }: { subcategoria: Subcategoria; onClose: () => void }) {
    const form = useForm({ nome_subcategoria: subcategoria.nome_subcategoria })

    function handleSubmit(e: React.SyntheticEvent) {
        e.preventDefault()
        form.patch(`/subcategorias/${subcategoria.id}`, { preserveScroll: true, onSuccess: onClose })
    }

    return (
        <ModalShell title="Editar Subcategoria" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-5">
                <Field id="es_nome" label="Nome da Subcategoria" error={form.errors.nome_subcategoria}>
                    <TextInput id="es_nome" value={form.data.nome_subcategoria} onChange={(v) => form.setData('nome_subcategoria', v)} placeholder="Ex: Comunicação Assertiva" />
                </Field>
                <FormActions processing={form.processing} onCancel={onClose} />
            </form>
        </ModalShell>
    )
}

function DeleteSubcategoriaModal({ subcategoria, onClose }: { subcategoria: Subcategoria; onClose: () => void }) {
    const [processing, setProcessing] = useState(false)

    function handleDelete() {
        setProcessing(true)
        router.delete(`/subcategorias/${subcategoria.id}`, { preserveScroll: true, onSuccess: onClose, onFinish: () => setProcessing(false) })
    }

    return (
        <ModalShell title="Excluir Subcategoria" onClose={onClose}>
            <div className="space-y-5">
                <div className="flex items-start gap-4 rounded-xl p-4" style={{ background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.22)' }}>
                    <AlertTriangle size={18} className="mt-0.5 flex-shrink-0 text-red-400" strokeWidth={1.6} />
                    <div>
                        <p className="text-sm font-semibold" style={{ color: S.cream }}>Excluir "{subcategoria.nome_subcategoria}"?</p>
                        <p className="mt-1 text-xs leading-relaxed" style={{ color: S.muted }}>
                            Esta ação não pode ser desfeita.
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3 pt-1">
                    <button type="button" onClick={handleDelete} disabled={processing} className="rounded-lg px-5 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50" style={{ background: S.danger }} onMouseEnter={(e) => { if (!processing) (e.currentTarget as HTMLElement).style.background = '#b91c1c' }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = S.danger }}>
                        {processing ? 'Excluindo…' : 'Confirmar exclusão'}
                    </button>
                    <button type="button" onClick={onClose} className="rounded-lg border px-5 py-2 text-sm font-semibold transition-colors" style={{ borderColor: S.inputBd, color: S.muted }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.brand; (e.currentTarget as HTMLElement).style.color = S.cream }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.inputBd; (e.currentTarget as HTMLElement).style.color = S.muted }}>
                        Cancelar
                    </button>
                </div>
            </div>
        </ModalShell>
    )
}

// ─── Subcategoria chip ────────────────────────────────────────────────────────

function SubcategoriaChip({
    subcategoria,
    onEdit,
    onDelete,
}: {
    subcategoria: Subcategoria
    onEdit: () => void
    onDelete: () => void
}) {
    const [hovered, setHovered] = useState(false)

    return (
        <div
            className="flex items-center gap-1 rounded-lg border border-shell-border bg-surface-mid px-2.5 py-1.5 text-[12px] text-text-muted"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            <span>{subcategoria.nome_subcategoria}</span>
            {hovered && (
                <span className="ml-1.5 flex items-center gap-1">
                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onEdit() }}
                        title="Editar subcategoria"
                        className="flex h-5 w-5 items-center justify-center rounded transition-colors text-text-muted hover:text-text-primary"
                    >
                        <Pencil size={12} strokeWidth={1.8} />
                    </button>
                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onDelete() }}
                        title="Excluir subcategoria"
                        className="flex h-5 w-5 items-center justify-center rounded transition-colors text-text-muted hover:text-red-400"
                    >
                        <Trash2 size={12} strokeWidth={1.8} />
                    </button>
                </span>
            )}
        </div>
    )
}

// ─── Category card ────────────────────────────────────────────────────────────

function CategoryCard({
    categoria,
    onEdit,
    onDelete,
    onAddSub,
    onEditSub,
    onDeleteSub,
}: {
    categoria: Categoria
    onEdit: () => void
    onDelete: () => void
    onAddSub: () => void
    onEditSub: (sub: Subcategoria) => void
    onDeleteSub: (sub: Subcategoria) => void
}) {
    const [open, setOpen] = useState(true)

    return (
        <div className="rounded-xl border border-shell-border bg-surface-base">
            <div className="flex items-center justify-between px-5 py-4">
                <button
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    className="flex flex-1 items-center gap-3 text-left"
                >
                    <span className="font-semibold text-text-primary">{categoria.nome_categoria}</span>
                    <span className="rounded-full bg-surface-mid px-2 py-0.5 text-[11px] text-text-muted">
                        {categoria.subcategorias.length}
                    </span>
                    <ChevronDownIcon
                        className={`h-4 w-4 text-text-muted transition-transform duration-200 ${open ? 'rotate-0' : '-rotate-90'}`}
                    />
                </button>

                <div className="ml-3 flex items-center gap-1">
                    <button
                        type="button"
                        onClick={onEdit}
                        title="Editar categoria"
                        className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-surface-mid text-text-muted hover:text-text-primary"
                    >
                        <Pencil size={16} strokeWidth={1.7} />
                    </button>
                    <button
                        type="button"
                        onClick={onDelete}
                        title="Excluir categoria"
                        className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-surface-mid text-text-muted hover:text-red-400"
                    >
                        <Trash2 size={16} strokeWidth={1.7} />
                    </button>
                </div>
            </div>

            <div
                className="grid transition-[grid-template-rows,opacity] duration-300 ease-in-out"
                style={{ gridTemplateRows: open ? '1fr' : '0fr', opacity: open ? 1 : 0 }}
            >
                <div className="overflow-hidden">
                    <div className="border-t border-shell-border px-5 py-3">
                        {categoria.subcategorias.length === 0 ? (
                            <p className="text-[12px] italic text-text-muted">Nenhuma subcategoria cadastrada.</p>
                        ) : (
                            <div className="flex flex-wrap gap-2">
                                {categoria.subcategorias.map((s) => (
                                    <SubcategoriaChip
                                        key={s.id}
                                        subcategoria={s}
                                        onEdit={() => onEditSub(s)}
                                        onDelete={() => onDeleteSub(s)}
                                    />
                                ))}
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={onAddSub}
                            className="mt-3 flex items-center gap-1.5 rounded-lg border border-dashed px-3 py-1.5 text-[12px] transition-colors text-text-muted hover:text-text-primary"
                            style={{ borderColor: 'rgba(168,64,20,0.30)' }}
                            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.brand }}
                            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(168,64,20,0.30)' }}
                        >
                            <Plus size={11} strokeWidth={2} />
                            Nova subcategoria
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CategoriasIndex({ categorias }: Props) {
    const [modal, setModal] = useState<ModalState>({ type: 'none' })
    const [search, setSearch] = useState('')

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase()
        if (!q) return categorias
        return categorias.filter(
            (c) =>
                c.nome_categoria.toLowerCase().includes(q) ||
                c.subcategorias.some((s) => s.nome_subcategoria.toLowerCase().includes(q))
        )
    }, [categorias, search])

    function closeModal() { setModal({ type: 'none' }) }

    return (
        <AuthenticatedLayout title="Categorias" breadcrumbs={[{ label: 'Categorias' }]}>
            <Head title="Categorias" />
            <PageHeader
                title="Categorias e Subcategorias"
                subtitle="Taxonomia de treinamentos"
                actions={
                    <button
                        type="button"
                        onClick={() => setModal({ type: 'createCategoria' })}
                        className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
                    >
                        + Nova Categoria
                    </button>
                }
            />

            <div className="relative mb-4">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" strokeWidth={1.8} />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filtrar por categoria ou subcategoria…"
                    className="w-full rounded-lg py-2 pl-9 pr-4 text-sm outline-none bg-surface-mid text-text-primary"
                    style={{ border: `1px solid ${S.inputBd}` }}
                    onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = S.brand }}
                    onBlur={(e) => { (e.target as HTMLInputElement).style.borderColor = S.inputBd }}
                />
            </div>

            {filtered.length === 0 ? (
                <p className="text-sm text-text-muted">
                    {search ? 'Nenhuma categoria encontrada para o filtro aplicado.' : 'Nenhuma categoria cadastrada.'}
                </p>
            ) : (
                <div className="flex flex-col gap-3">
                    {filtered.map((cat) => (
                        <CategoryCard
                            key={cat.id}
                            categoria={cat}
                            onEdit={() => setModal({ type: 'editCategoria', categoria: cat })}
                            onDelete={() => setModal({ type: 'deleteCategoria', categoria: cat })}
                            onAddSub={() => setModal({ type: 'createSubcategoria', categoria: cat })}
                            onEditSub={(sub) => setModal({ type: 'editSubcategoria', subcategoria: sub })}
                            onDeleteSub={(sub) => setModal({ type: 'deleteSubcategoria', subcategoria: sub })}
                        />
                    ))}
                </div>
            )}

            {modal.type === 'createCategoria'    && <CreateCategoriaModal onClose={closeModal} />}
            {modal.type === 'editCategoria'      && <EditCategoriaModal categoria={modal.categoria} onClose={closeModal} />}
            {modal.type === 'deleteCategoria'    && <DeleteCategoriaModal categoria={modal.categoria} onClose={closeModal} />}
            {modal.type === 'createSubcategoria' && <CreateSubcategoriaModal categoria={modal.categoria} onClose={closeModal} />}
            {modal.type === 'editSubcategoria'   && <EditSubcategoriaModal subcategoria={modal.subcategoria} onClose={closeModal} />}
            {modal.type === 'deleteSubcategoria' && <DeleteSubcategoriaModal subcategoria={modal.subcategoria} onClose={closeModal} />}
        </AuthenticatedLayout>
    )
}
