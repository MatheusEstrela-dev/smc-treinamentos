import { useState, type ComponentType } from 'react'
import { Head, router } from '@inertiajs/react'
import { Download } from 'lucide-react'
import { CheckCircleIcon, ClockIcon, TrashIcon, XCircleIcon } from '@heroicons/react/24/outline'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import { PageHeader } from '@/components/molecules/PageHeader'
import { DataTable } from '@/components/molecules/DataTable'
import { Pagination } from '@/components/molecules/Pagination'
import { SearchFiltersPanel, type FilterField } from '@/components/molecules/SearchFiltersPanel'
import type { PageProps } from '@/types'

type LancamentoStatus = 'PENDENTE' | 'AUTORIZADO' | 'CANCELADO'
type LancamentoTipo = 'CURSO' | 'MENTORIA' | 'TREINAMENTO'

const STATUS_CFG: Record<LancamentoStatus, { label: string; cls: string; Icon: ComponentType<{ className?: string }> }> = {
    PENDENTE: { label: 'Pendente', Icon: ClockIcon, cls: 'bg-yellow-500/15 text-yellow-400 ring-yellow-500/30' },
    AUTORIZADO: { label: 'Autorizado', Icon: CheckCircleIcon, cls: 'bg-green-500/15 text-green-400 ring-green-500/30' },
    CANCELADO: { label: 'Cancelado', Icon: XCircleIcon, cls: 'bg-red-500/15 text-red-400 ring-red-500/30' },
}

interface UnidadeSeo {
    cod_unidade_seo: number
    sigla_localizacao: string
    descricao_seo: string
}

interface HistoricoLancamento {
    id: number
    tipo: LancamentoTipo
    status: LancamentoStatus
    carga_horaria: number | string
    data_realizacao: string
    funcionario: string
    cod_pessoa: string
    cod_unidade_seo: number
    sigla_localizacao: string
    descricao_seo: string
    curso: string
    categoria: string
}

interface PaginatedLancamentos {
    data: HistoricoLancamento[]
    current_page: number
    last_page: number
}

interface HistoricoRow {
    _lancamento: HistoricoLancamento
    Funcionario: string
    Curso: string
    Tipo: string
    Horas: string
    Unidade: string
    Data: string
    Status: LancamentoStatus
}

interface HistoricoProps extends PageProps {
    modo?: 'admin' | 'gestor' | 'colaborador' | 'funcionario'
    lancamentos: PaginatedLancamentos
    unidades?: UnidadeSeo[]
    filtros?: Record<string, string>
    status?: LancamentoStatus[]
    tipos?: LancamentoTipo[]
    podeGerenciar?: boolean
}

function StatusBadge({ value }: { value: LancamentoStatus }) {
    const cfg = STATUS_CFG[value]
    const { Icon } = cfg

    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${cfg.cls}`}>
            <Icon className="h-3.5 w-3.5" />
            {cfg.label}
        </span>
    )
}

function formatDate(value: string): string {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString('pt-BR')
}

function formatHoras(value: number | string): string {
    const parsed = Number(value)

    if (Number.isNaN(parsed)) {
        return String(value)
    }

    return `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(parsed)}h`
}

function tipoLabel(tipo: string): string {
    return tipo.charAt(0) + tipo.slice(1).toLowerCase()
}

export default function HistoricoIndex({
    lancamentos,
    unidades = [],
    filtros = {},
    status = ['PENDENTE', 'AUTORIZADO', 'CANCELADO'],
    tipos = ['CURSO', 'MENTORIA', 'TREINAMENTO'],
    modo,
    podeGerenciar = false,
}: HistoricoProps) {
    const [processingId, setProcessingId] = useState<number | null>(null)
    const isGestor = modo === 'gestor'

    const filterFields: FilterField[] = [
        { key: 'q', label: 'Busca Geral', type: 'text', placeholder: 'Funcionario, codigo pessoa ou curso...' },
        {
            key: 'unidade',
            label: 'Unidade SEO',
            type: 'select',
            options: [
                { value: '', label: 'Todas as unidades' },
                ...unidades.map((u) => ({
                    value: String(u.cod_unidade_seo),
                    label: `${u.sigla_localizacao} - ${u.descricao_seo}`,
                })),
            ],
        },
        {
            key: 'status',
            label: 'Status',
            type: 'select',
            options: [
                { value: '', label: 'Todos' },
                ...status.map((s) => ({ value: s, label: STATUS_CFG[s].label })),
            ],
        },
        {
            key: 'tipo',
            label: 'Tipo',
            type: 'select',
            options: [
                { value: '', label: 'Todos' },
                ...tipos.map((t) => ({ value: t, label: tipoLabel(t) })),
            ],
        },
        { key: 'inicio', label: 'Inicio', type: 'date' },
        { key: 'fim', label: 'Fim', type: 'date' },
    ]

    const rows: HistoricoRow[] = lancamentos.data.map((l) => ({
        _lancamento: l,
        Funcionario: l.funcionario,
        Curso: l.curso,
        Tipo: tipoLabel(l.tipo),
        Horas: formatHoras(l.carga_horaria),
        Unidade: `${l.sigla_localizacao} - ${l.descricao_seo}`,
        Data: formatDate(l.data_realizacao),
        Status: l.status,
    }))

    function handleExportar() {
        const params = new URLSearchParams()
        Object.entries(filtros).forEach(([k, v]) => { if (v) params.set(k, v) })
        window.location.href = `/historico/exportar?${params.toString()}`
    }

    function applyFilters(values: Record<string, string>) {
        router.get('/historico', {
            q: values.q,
            unidade: values.unidade,
            status: values.status,
            tipo: values.tipo,
            inicio: values.inicio,
            fim: values.fim,
            page: 1,
        }, { preserveState: true })
    }

    function changeStatus(lancamento: HistoricoLancamento, nextStatus: string) {
        setProcessingId(lancamento.id)
        router.patch(`/historico/lancamentos/${lancamento.id}/status`, { status: nextStatus }, {
            preserveScroll: true,
            onFinish: () => setProcessingId(null),
        })
    }

    function removeRecord(lancamento: HistoricoLancamento) {
        if (!window.confirm(`Remover o registro de ${lancamento.curso} de ${lancamento.funcionario}?`)) return

        setProcessingId(lancamento.id)
        router.delete(`/historico/lancamentos/${lancamento.id}`, {
            preserveScroll: true,
            onFinish: () => setProcessingId(null),
        })
    }

    return (
        <AuthenticatedLayout title="Historico de Registros" breadcrumbs={[{ label: 'Historico' }]}>
            <Head title="Historico de Registros" />
            <PageHeader
                title="Historico de Registros"
                subtitle={isGestor
                    ? 'Registros de treinamentos dos funcionarios das suas unidades SEO'
                    : 'Registros de treinamentos cadastrados no sistema'}
                actions={
                    <button
                        type="button"
                        onClick={handleExportar}
                        className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors"
                        style={{ background: '#16a34a' }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = '#15803d' }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = '#16a34a' }}
                    >
                        <Download size={14} strokeWidth={1.8} />
                        Exportar Excel
                    </button>
                }
            />

            <SearchFiltersPanel fields={filterFields} initialValues={filtros} onApply={applyFilters} />

            <DataTable
                columns={[
                    { key: 'Funcionario' as const, label: 'Funcionario' },
                    { key: 'Curso' as const, label: 'Curso' },
                    { key: 'Tipo' as const, label: 'Tipo' },
                    { key: 'Horas' as const, label: 'Carga Horaria' },
                    { key: 'Unidade' as const, label: 'Unidade SEO' },
                    { key: 'Data' as const, label: 'Data' },
                    { key: 'Status' as const, label: 'Status', render: (value) => <StatusBadge value={value as LancamentoStatus} /> },
                ]}
                rows={rows}
                actions={podeGerenciar ? (row) => (
                    <div className="flex items-center gap-2">
                        <select
                            value={row._lancamento.status}
                            disabled={processingId === row._lancamento.id}
                            onChange={(e) => changeStatus(row._lancamento, e.target.value)}
                            className="rounded-lg border border-shell-border bg-surface-mid px-2 py-1 text-xs text-text-primary focus:border-brand focus:outline-none disabled:opacity-50"
                        >
                            {status.map((s) => <option key={s} value={s}>{STATUS_CFG[s].label}</option>)}
                        </select>
                        <button
                            type="button"
                            onClick={() => removeRecord(row._lancamento)}
                            disabled={processingId === row._lancamento.id}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-red-400 transition-colors hover:bg-red-500/15 disabled:opacity-50"
                            title="Excluir registro"
                            aria-label="Excluir registro"
                        >
                            <TrashIcon className="h-4 w-4" />
                        </button>
                    </div>
                ) : undefined}
                actionsLabel={podeGerenciar ? 'Status / Acoes' : undefined}
            />

            {rows.length === 0 && (
                <div className="mt-3 rounded-xl border border-shell-border bg-surface-base px-4 py-4 text-sm text-text-muted">
                    Nenhum registro encontrado.
                </div>
            )}

            <Pagination currentPage={lancamentos.current_page} lastPage={lancamentos.last_page} baseUrl="/historico" />
        </AuthenticatedLayout>
    )
}
