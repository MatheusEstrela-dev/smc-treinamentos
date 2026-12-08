interface AuthFeaturesProps {
    features: string[]
    animClass?: string
}

export function AuthFeatures({ features, animClass }: AuthFeaturesProps) {
    const wrapperClass = ['feats', animClass].filter(Boolean).join(' ')

    return (
        <div className={wrapperClass}>
            {features.map((feature) => (
                <div key={feature} className="feat">
                    <span className="feat-em">—</span>
                    {feature}
                </div>
            ))}
        </div>
    )
}
