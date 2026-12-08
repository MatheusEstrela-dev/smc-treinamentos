interface Stat {
    value: string
    label: string
}

interface AuthStatsProps {
    stats: Stat[]
    animClass?: string
}

export function AuthStats({ stats, animClass }: AuthStatsProps) {
    const wrapperClass = ['stats', animClass].filter(Boolean).join(' ')

    return (
        <div className={wrapperClass}>
            {stats.map((stat) => (
                <div key={stat.label} className="stat">
                    <span className="stat-v">{stat.value}</span>
                    <span className="stat-l">{stat.label}</span>
                </div>
            ))}
        </div>
    )
}
