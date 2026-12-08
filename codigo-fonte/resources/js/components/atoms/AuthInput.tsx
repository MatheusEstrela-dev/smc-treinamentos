import type { ComponentProps, Ref } from 'react'

interface AuthInputProps extends ComponentProps<'input'> {
    hasError?: boolean
    ref?: Ref<HTMLInputElement>
}

export function AuthInput({ hasError, className, ref, ...props }: AuthInputProps) {
    const classes = ['finput', hasError ? 'err' : '', className ?? '']
        .filter(Boolean)
        .join(' ')

    return <input ref={ref} className={classes} {...props} />
}
