// resources/js/components/molecules/SearchFiltersPanel.tsx
import { useState } from 'react'
import { SlidersHorizontal, ChevronDown, ChevronRight } from 'lucide-react'

export type FilterFieldType = 'text' | 'select' | 'date'

export interface FilterField {
    key: string
    label: string
    type: FilterFieldType
    placeholder?: string
    options?: { value: string; label: string }[]
}

export interface SearchFiltersPanelProps {
    fields: FilterField[]
    onApply: (values: Record<string, string>) => void
    initialValues?: Record<string, string>
    defaultOpen?: boolean
}

function buildEmpty(fields: FilterField[]): Record<string, string> {
    return Object.fromEntries(fields.map((f) => [f.key, '']))
}

export function SearchFiltersPanel({
    fields,
    onApply,
    initialValues = {},
    defaultOpen = true,
}: SearchFiltersPanelProps) {
    const [open, setOpen] = useState(defaultOpen)
    const [values, setValues] = useState<Record<string, string>>({
        ...buildEmpty(fields),
        ...initialValues,
    })

    const set = (key: string, value: string) =>
        setValues((prev) => ({ ...prev, [key]: value }))

    const handleClear = () => {
        const empty = buildEmpty(fields)
        setValues(empty)
        onApply(empty)
    }

    return (
        <div className="mb-4 rounded-xl border border-shell-border bg-surface-base">
            {/* Header */}
            <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                className="flex w-full items-center justify-between px-4 py-3 text-left"
            >
                <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                    <SlidersHorizontal size={14} strokeWidth={1.75} />
                    Filtros de Pesquisa
                </span>
                {open
                    ? <ChevronDown size={14} className="text-text-muted" />
                    : <ChevronRight size={14} className="text-text-muted" />
                }
            </button>

            {/* Body — grid-rows trick for smooth height + fade */}
            <div
                className="grid transition-[grid-template-rows,opacity] duration-300 ease-in-out"
                style={{
                    gridTemplateRows: open ? '1fr' : '0fr',
                    opacity: open ? 1 : 0,
                }}
            >
                <div className="overflow-hidden">
                    <div className="grid grid-cols-1 gap-3 px-4 pb-3 sm:grid-cols-2 lg:grid-cols-4">
                        {fields.map((field) => (
                            <div key={field.key}>
                                <label
                                    htmlFor={`filter-${field.key}`}
                                    className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-text-muted"
                                >
                                    {field.label}
                                </label>

                                {field.type === 'select' ? (
                                    <select
                                        id={`filter-${field.key}`}
                                        value={values[field.key]}
                                        onChange={(e) => set(field.key, e.target.value)}
                                        className="w-full rounded-lg border border-shell-border bg-surface-mid px-3 py-2 text-sm text-text-primary focus:border-brand focus:outline-none"
                                    >
                                        {(field.options ?? []).map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        id={`filter-${field.key}`}
                                        type={field.type === 'date' ? 'date' : 'text'}
                                        value={values[field.key]}
                                        onChange={(e) => set(field.key, e.target.value)}
                                        placeholder={field.placeholder}
                                        className="w-full rounded-lg border border-shell-border bg-surface-mid px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none"
                                    />
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-2 border-t border-shell-border px-4 py-2.5">
                        <button
                            type="button"
                            onClick={handleClear}
                            className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-[12px] font-semibold text-red-400 transition-colors hover:bg-red-500/20"
                        >
                            ✕ Limpar
                        </button>
                        <button
                            type="button"
                            onClick={() => onApply(values)}
                            className="rounded-lg bg-brand px-4 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-brand-hover"
                        >
                            Aplicar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
