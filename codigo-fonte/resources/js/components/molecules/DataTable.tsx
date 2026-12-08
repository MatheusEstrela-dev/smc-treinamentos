// resources/js/components/molecules/DataTable.tsx
import { type ReactNode } from 'react'

interface Column<T> {
    key: keyof T
    label: string | ReactNode
    render?: (value: T[keyof T], row: T) => ReactNode
}

interface DataTableProps<T> {
    columns: Column<T>[]
    rows: T[]
    actions?: (row: T) => ReactNode
    actionsLabel?: string
}

export function DataTable<T>({ columns, rows, actions, actionsLabel = 'AÇÕES' }: DataTableProps<T>) {
    return (
        <div className="overflow-hidden rounded-xl border border-shell-border">
            <table className="w-full text-sm">
                <thead>
                    <tr className="border-b border-shell-border bg-surface-base">
                        {columns.map((col) => (
                            <th
                                key={String(col.key)}
                                className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-text-muted"
                            >
                                {col.label}
                            </th>
                        ))}
                        {actions && (
                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                                {actionsLabel}
                            </th>
                        )}
                    </tr>
                </thead>
                <tbody className="divide-y divide-shell-border">
                    {rows.map((row, i) => (
                        <tr key={i} className="transition-colors hover:bg-white/[0.02]">
                            {columns.map((col) => (
                                <td
                                    key={String(col.key)}
                                    className="px-4 py-3 text-[12.5px] text-text-primary"
                                >
                                    {col.render ? col.render(row[col.key], row) : String(row[col.key])}
                                </td>
                            ))}
                            {actions && (
                                <td className="px-4 py-3">
                                    {actions(row)}
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
