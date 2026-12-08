// resources/js/Pages/Treinamento/Lancamentos/Index.tsx
import { useState, useEffect } from 'react'
import { Head, useForm } from '@inertiajs/react'
import { BookOpen, Layers, Clock, CheckCircle, Calendar, Sparkles, Upload, X, User, Loader2 } from 'lucide-react'
import axios from 'axios'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import { ModalBackdrop } from '@/components/atoms/ModalBackdrop'
import type { PageProps } from '@/types'

interface Categoria {
    id: number
    nome_categoria: string
}

interface Subcategoria {
    id: number
    nome_subcategoria: string
    id_categoria: number
}

interface Props extends PageProps {
    categorias: Categoria[]
    subcategorias: Subcategoria[]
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

declare global {
    interface Window {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Echo: any
        axios: import('axios').AxiosInstance
    }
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
} as const

// ─── StatusBadge ──────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: CsvImportRecord['status'] }) {
    const map = {
        pending:    { label: 'Aguardando',  bg: 'rgba(234,179,8,0.15)',  color: '#ca8a04' },
        processing: { label: 'Processando', bg: 'rgba(59,130,246,0.15)', color: '#3b82f6' },
        done:       { label: 'Concluído',   bg: 'rgba(34,197,94,0.15)',  color: '#16a34a' },
        failed:     { label: 'Falhou',      bg: 'rgba(220,38,38,0.15)', color: '#dc2626' },
    }
    const { label, bg, color } = map[status]
    return (
        <span className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold" style={{ background: bg, color }}>
            {label}
        </span>
    )
}

// ─── ModalShell ───────────────────────────────────────────────────────────────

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

// ─── CSV Import Modal ─────────────────────────────────────────────────────────

type ImportPhase = 'upload' | 'processing' | 'result'

function friendlyImportError(raw: string | null): string {
    if (!raw) return 'Ocorreu um erro inesperado. Tente novamente.'
    try {
        const parsed = JSON.parse(raw)
        const detail: string = parsed?.detail ?? raw
        if (detail.toLowerCase().includes('colunas ausentes')) {
            return 'A planilha não contém os campos obrigatórios. Verifique se as colunas são: cod_pessoa, subcategoria, tipo, carga_horaria e data_realizacao.'
        }
        if (detail.toLowerCase().includes('cod_pessoa') && detail.toLowerCase().includes('não encontrado')) {
            return 'Um ou mais códigos de pessoa (cod_pessoa) não foram encontrados no sistema.'
        }
        if (detail.toLowerCase().includes('subcategoria') && detail.toLowerCase().includes('não encontrada')) {
            return 'Uma ou mais subcategorias informadas não existem no sistema. Verifique os nomes exatos.'
        }
        return detail
    } catch {
        return raw
    }
}

function CsvImportModal({ onClose }: { onClose: () => void }) {
    const [phase, setPhase]         = useState<ImportPhase>('upload')
    const [file, setFile]           = useState<File | null>(null)
    const [dragging, setDragging]   = useState(false)
    const [loading, setLoading]     = useState(false)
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
            const res = await axios.post('/lancamentos/csv-import', form, {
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
                        const histRes = await axios.get('/lancamentos/csv-import')
                        const imports: CsvImportRecord[] = histRes.data.data || []
                        const match = imports.find(i => i.id === import_id)
                        if (match && (match.status === 'done' || match.status === 'failed')) {
                            clearInterval(interval)
                            setImportData(match)
                            setPhase('result')
                        }
                    } catch (_) {}
                }, 1500)
            }
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { message?: string } }; message?: string }
            setPhase('result')
            setImportData({
                id: 0,
                filename: file.name,
                status: 'failed',
                total_rows: 0,
                processed_rows: 0,
                error_rows: 0,
                skipped_rows: 0,
                error_message: axiosErr.response?.data?.message || axiosErr.message || 'Erro de rede',
                created_at: new Date().toISOString(),
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <ModalShell title="Importar Lançamentos via CSV" onClose={onClose}>
            {phase === 'upload' && (
                <div className="space-y-5">
                    <div
                        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f) }}
                        className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer"
                        style={{ borderColor: dragging ? S.brand : S.inputBd, background: dragging ? 'rgba(168,64,20,0.06)' : 'transparent' }}
                        onClick={() => document.getElementById('lancamento-csv-input')?.click()}
                    >
                        <input
                            id="lancamento-csv-input"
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
                        <code style={{ color: S.cream }}>
                            cod_pessoa, subcategoria, tipo, carga_horaria, data_realizacao,{' '}
                            nome_curso (opcional), categoria (opcional)
                        </code>
                        <p className="mt-2" style={{ color: S.label }}>
                            Tipos válidos: <span style={{ color: S.cream }}>CURSO, TREINAMENTO, MENTORIA</span>
                        </p>
                        <p style={{ color: S.label }}>
                            Carga horária: <span style={{ color: S.cream }}>HH:MM ou decimal (ex: 1.5)</span>
                        </p>
                        <p style={{ color: S.label }}>
                            Data: <span style={{ color: S.cream }}>YYYY-MM-DD ou DD/MM/YYYY</span>
                        </p>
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
                                    { label: '⚠️ Erros',      value: importData.error_rows    },
                                    { label: '⏭️ Ignoradas',  value: importData.skipped_rows  },
                                ].map(({ label, value }) => (
                                    <div key={label} className="flex justify-between text-sm">
                                        <span style={{ color: S.muted }}>{label}</span>
                                        <span style={{ color: S.cream }}>{value} linhas</span>
                                    </div>
                                ))}
                            </div>
                            {importData.status === 'failed' && (
                                <p className="text-xs text-red-400">{friendlyImportError(importData.error_message)}</p>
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

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getLocalDate() {
    return new Date().toLocaleDateString('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        year:  'numeric',
        month: '2-digit',
        day:   '2-digit',
    }).split('/').reverse().join('-')
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LancamentosIndex({ categorias = [], subcategorias = [], auth }: Props) {
    const [selectedCat, setSelectedCat] = useState('')
    const [filteredSubs, setFilteredSubs] = useState<Subcategoria[]>([])
    const [showImport, setShowImport] = useState(false)
    const [funcionarioNome, setFuncionarioNome] = useState<string | null>(null)
    const [buscandoFuncionario, setBuscandoFuncionario] = useState(false)
    const [funcionarioErro, setFuncionarioErro] = useState(false)

    const isGestorOrAdmin = auth?.user?.roles?.some((r: string) => r === 'admin' || r === 'gestor') ?? false
    const isAdmin = auth?.user?.roles?.some((r: string) => r === 'admin') ?? false

    const { data, setData, post, processing, errors, reset } = useForm({
        tipo:             'CURSO',
        id_subcategoria:  '',
        carga_horaria:    '',
        nome_curso:       '',
        data_realizacao:  getLocalDate(),
        cod_pessoa_alvo:  '',
    })

    useEffect(() => {
        if (selectedCat) {
            setFilteredSubs(subcategorias.filter(s => s.id_categoria === Number(selectedCat)))
            setData('id_subcategoria', '')
        } else {
            setFilteredSubs([])
        }
    }, [selectedCat])

    useEffect(() => {
        if (!isAdmin) return
        const cod = data.cod_pessoa_alvo.trim()
        if (!cod) {
            setFuncionarioNome(null)
            setFuncionarioErro(false)
            return
        }
        setBuscandoFuncionario(true)
        setFuncionarioNome(null)
        setFuncionarioErro(false)
        const timer = setTimeout(async () => {
            try {
                const res = await axios.get('/lancamentos/buscar-funcionario', { params: { cod_pessoa: cod } })
                if (res.data?.found && res.data?.nome) {
                    setFuncionarioNome(res.data.nome)
                    setFuncionarioErro(false)
                } else {
                    setFuncionarioNome(null)
                    setFuncionarioErro(true)
                }
            } catch {
                setFuncionarioNome(null)
                setFuncionarioErro(true)
            } finally {
                setBuscandoFuncionario(false)
            }
        }, 400)
        return () => clearTimeout(timer)
    }, [data.cod_pessoa_alvo])

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        post(route('lancamentos.store'), {
            onSuccess: () => {
                reset()
                setSelectedCat('')
                setFuncionarioNome(null)
                setFuncionarioErro(false)
            }
        })
    }

    return (
        <AuthenticatedLayout title="Registrar Treinamento">
            <Head title="Novo Lançamento" />

            {showImport && <CsvImportModal onClose={() => setShowImport(false)} />}

            <div className="grid h-full min-h-[calc(100vh-64px)] lg:grid-cols-2">

                {/* ── Painel esquerdo — hero ── */}
                <div className="relative hidden lg:flex flex-col justify-between p-12 overflow-hidden"
                    style={{ background: '#0f0a074d' }}>

                    {/* glow */}
                    <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#A84014] opacity-10 blur-[120px]" />
                    <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-[#A84014] opacity-10 blur-[120px]" />

                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#A84014]/30 bg-[#A84014]/10 px-4 py-1.5 text-xs font-semibold text-[#A84014] uppercase tracking-widest">
                            <Sparkles size={12} />
                            SMC Treinamentos
                        </div>
                    </div>

                    <div className="relative z-10 space-y-6">
                        <h1 className="text-4xl font-bold leading-tight text-white">
                            Registre seu<br />
                            <span style={{ color: '#A84014' }}>treinamento</span>
                        </h1>
                        <p className="text-white/40 text-base leading-relaxed max-w-xs">
                            Preencha os dados ao lado para registrar sua participação em cursos, treinamentos e mentorias.
                        </p>

                        <div className="space-y-3 pt-4">
                            {[
                                { icon: BookOpen, text: 'Informe o nome do curso ou treinamento' },
                                { icon: Layers,   text: 'Selecione a categoria e subcategoria' },
                                { icon: Clock,    text: 'Registre a carga horária realizada' },
                            ].map(({ icon: Icon, text }) => (
                                <div key={text} className="flex items-center gap-3">
                                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-[#A84014]/10">
                                        <Icon size={15} style={{ color: '#A84014' }} />
                                    </div>
                                    <span className="text-sm text-white/50">{text}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative z-10 text-xs text-white/20">
                        © {new Date().getFullYear()} Sociedade Mineira de Cultura
                    </div>
                </div>

                {/* ── Painel direito — formulário ── */}
                <div className="flex items-center justify-center p-6 lg:p-12"
                    style={{ background: '#0f0a07' }}>
                    <div className="w-full max-w-md space-y-8">

                        <div className="flex items-start justify-between gap-4">
                            <div className="space-y-1">
                                <h2 className="text-2xl font-bold text-white">Novo Registro</h2>
                                <p className="text-sm text-white/40">Todos os campos são obrigatórios</p>
                            </div>
                            {isGestorOrAdmin && (
                                <button
                                    type="button"
                                    onClick={() => setShowImport(true)}
                                    className="flex flex-shrink-0 items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors"
                                    style={{ borderColor: 'rgba(168,64,20,0.35)', color: '#A84014' }}
                                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(168,64,20,0.08)' }}
                                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
                                >
                                    <Upload size={13} strokeWidth={2} />
                                    Importar CSV
                                </button>
                            )}
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">

                            {/* Lançar para (apenas admin) */}
                            {isAdmin && (
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">
                                        Lançar para
                                        <span className="ml-1 normal-case" style={{ color: 'rgba(255,245,238,0.25)' }}></span>
                                    </label>
                                    <div className="group relative">
                                        <input
                                            type="text"
                                            placeholder="Ex: 00123456"
                                            className="w-full rounded-xl border border-white/5 bg-white/[0.04] py-3.5 pl-4 pr-11 text-sm text-white placeholder:text-white/20 outline-none transition focus:border-[#A84014]/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#A84014]/20"
                                            value={data.cod_pessoa_alvo}
                                            onChange={e => setData('cod_pessoa_alvo', e.target.value)}
                                        />
                                        <div className="pointer-events-none absolute right-4 top-3.5">
                                            {buscandoFuncionario
                                                ? <Loader2 size={16} className="animate-spin" style={{ color: 'rgba(255,245,238,0.30)' }} />
                                                : <User size={16} className="transition group-focus-within:text-[#A84014]" style={{ color: 'rgba(255,245,238,0.20)' }} />
                                            }
                                        </div>
                                    </div>
                                    {funcionarioNome && (
                                        <p className="flex items-center gap-1.5 text-xs font-medium" style={{ color: '#4ade80' }}>
                                            <CheckCircle size={12} />
                                            {funcionarioNome}
                                        </p>
                                    )}
                                    {funcionarioErro && (
                                        <p className="text-xs" style={{ color: '#f87171' }}>Funcionário não encontrado para este código.</p>
                                    )}
                                    {errors.cod_pessoa_alvo && <p className="text-xs" style={{ color: '#f87171' }}>{errors.cod_pessoa_alvo}</p>}
                                </div>
                            )}

                            {/* Nome do Curso */}
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Nome do Curso</label>
                                <div className="group relative">
                                    <input
                                        type="text"
                                        placeholder="Ex: Gestão de Projetos Avançada"
                                        className="w-full rounded-xl border border-white/5 bg-white/[0.04] py-3.5 pl-4 pr-11 text-sm text-white placeholder:text-white/20 outline-none transition focus:border-[#A84014]/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#A84014]/20"
                                        value={data.nome_curso}
                                        onChange={e => setData('nome_curso', e.target.value)}
                                        required
                                    />
                                    <BookOpen size={16} className="absolute right-4 top-3.5 text-white/20 transition group-focus-within:text-[#A84014]" />
                                </div>
                                {errors.nome_curso && <p className="text-xs text-red-400">{errors.nome_curso}</p>}
                            </div>

                            {/* Categoria */}
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Categoria</label>
                                <div className="group relative">
                                    <select
                                        className="w-full appearance-none rounded-xl border border-white/5 bg-white/[0.04] py-3.5 pl-4 pr-11 text-sm text-white outline-none transition focus:border-[#A84014]/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#A84014]/20"
                                        value={selectedCat}
                                        onChange={e => setSelectedCat(e.target.value)}
                                        required
                                    >
                                        <option value="" className="bg-[#1a1310]">Selecione...</option>
                                        {categorias.map(cat => (
                                            <option key={cat.id} value={cat.id} className="bg-[#1a1310]">{cat.nome_categoria}</option>
                                        ))}
                                    </select>
                                    <Layers size={16} className="pointer-events-none absolute right-4 top-3.5 text-white/20 transition group-focus-within:text-[#A84014]" />
                                </div>
                            </div>

                            {/* Subcategoria */}
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Subcategoria</label>
                                <div className="group relative">
                                    <select
                                        className="w-full appearance-none rounded-xl border border-white/5 bg-white/[0.04] py-3.5 pl-4 pr-11 text-sm text-white outline-none transition focus:border-[#A84014]/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#A84014]/20 disabled:cursor-not-allowed disabled:opacity-30"
                                        value={data.id_subcategoria}
                                        onChange={e => setData('id_subcategoria', e.target.value)}
                                        disabled={!selectedCat}
                                        required
                                    >
                                        <option value="" className="bg-[#1a1310]">
                                            {selectedCat ? 'Selecione...' : 'Selecione a categoria primeiro'}
                                        </option>
                                        {filteredSubs.map(sub => (
                                            <option key={sub.id} value={sub.id} className="bg-[#1a1310]">{sub.nome_subcategoria}</option>
                                        ))}
                                    </select>
                                    <Layers size={16} className="pointer-events-none absolute right-4 top-3.5 text-white/20 transition group-focus-within:text-[#A84014]" />
                                </div>
                                {errors.id_subcategoria && <p className="text-xs text-red-400">{errors.id_subcategoria}</p>}
                            </div>

                            {/* Tipo + Data */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Tipo</label>
                                    <div className="group relative">
                                        <select
                                            className="w-full appearance-none rounded-xl border border-white/5 bg-white/[0.04] py-3.5 pl-4 pr-10 text-sm text-white outline-none transition focus:border-[#A84014]/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#A84014]/20"
                                            value={data.tipo}
                                            onChange={e => setData('tipo', e.target.value)}
                                        >
                                            <option value="CURSO" className="bg-[#1a1310]">Curso</option>
                                            <option value="TREINAMENTO" className="bg-[#1a1310]">Treinamento</option>
                                            <option value="MENTORIA" className="bg-[#1a1310]">Mentoria</option>
                                        </select>
                                        <Layers size={14} className="pointer-events-none absolute right-3 top-4 text-white/20" />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Data</label>
                                    <div className="group relative">
                                        <input
                                            type="date"
                                            className="w-full rounded-xl border border-white/5 bg-white/[0.04] py-3.5 pl-4 pr-10 text-sm text-white outline-none transition focus:border-[#A84014]/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#A84014]/20"
                                            value={data.data_realizacao}
                                            onChange={e => setData('data_realizacao', e.target.value)}
                                            required
                                        />
                                        <Calendar size={14} className="pointer-events-none absolute right-3 top-4 text-white/20 transition group-focus-within:text-[#A84014]" />
                                    </div>
                                </div>
                            </div>

                            {/* Carga Horária */}
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Duração</label>
                                <div className="group flex items-center rounded-xl border border-white/5 bg-white/[0.04] transition focus-within:border-[#A84014]/50 focus-within:bg-white/[0.07] focus-within:ring-2 focus-within:ring-[#A84014]/20">
                                    <Clock size={16} className="ml-4 flex-shrink-0 text-white/20 transition group-focus-within:text-[#A84014]" />
                                    <input
                                        type="time"
                                        step="60"
                                        className="w-full border-none bg-transparent py-3.5 pr-4 text-right text-sm font-bold text-white outline-none focus:ring-0"
                                        value={data.carga_horaria}
                                        onChange={e => setData('carga_horaria', e.target.value)}
                                        required
                                    />
                                </div>
                                {errors.carga_horaria && <p className="text-xs text-red-400">{errors.carga_horaria}</p>}
                            </div>

                            {/* Botão */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="flex w-full items-center justify-center gap-3 rounded-xl py-4 text-sm font-bold uppercase tracking-widest text-white transition-all hover:-translate-y-0.5 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50"
                                style={{ background: 'linear-gradient(135deg, #A84014, #8f3511)', boxShadow: '0 8px 20px -8px rgba(168,64,20,0.6)' }}
                            >
                                {processing ? (
                                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                ) : (
                                    <>
                                        <CheckCircle size={17} />
                                        Finalizar Lançamento
                                    </>
                                )}
                            </button>

                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    )
}
