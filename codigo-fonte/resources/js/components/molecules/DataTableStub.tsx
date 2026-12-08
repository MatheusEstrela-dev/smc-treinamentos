// resources/js/components/molecules/DataTableStub.tsx

interface DataTableStubProps {
    columns: string[]
    rows: Record<string, unknown>[]
}

export function DataTableStub({ columns, rows }: DataTableStubProps) {
    return (
        <div className="overflow-hidden rounded-xl border border-shell-border">
            <table className="w-full text-sm">
                <thead>
                    <tr className="border-b border-shell-border bg-surface-base">
                        {columns.map((col) => (
                            <th
                                key={col}
                                className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-text-muted"
                            >
                                {col}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-shell-border">
                    {rows.map((row, i) => (
                        <tr
                            key={i}
                            className="transition-colors hover:bg-white/[0.02]"
                        >
                            {columns.map((col) => (
                                <td
                                    key={col}
                                    className="px-4 py-3 text-[12.5px] text-text-primary"
                                >
                                    {String(row[col] ?? row[col.toLowerCase()] ?? '—')}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
