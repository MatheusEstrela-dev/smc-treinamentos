// resources/js/components/atoms/LordIconButton.tsx
import { PencilSquareIcon, TrashIcon, EyeIcon } from '@heroicons/react/24/outline'

interface LordIconButtonProps {
    label: string
    variant: 'edit' | 'delete' | 'view'
    onClick?: () => void
}

const config = {
    edit: {
        Icon:        PencilSquareIcon,
        wrapperClass: 'hover:bg-yellow-500/15 hover:text-yellow-400 hover:shadow-[0_0_8px_rgba(250,204,21,0.25)]',
        iconClass:    'group-hover:scale-110 group-hover:-rotate-12',
    },
    delete: {
        Icon:        TrashIcon,
        wrapperClass: 'hover:bg-red-500/15 hover:text-red-400 hover:shadow-[0_0_8px_rgba(248,113,113,0.25)]',
        iconClass:    'group-hover:scale-110 group-hover:translate-y-px',
    },
    view: {
        Icon:        EyeIcon,
        wrapperClass: 'hover:bg-blue-500/15 hover:text-blue-400 hover:shadow-[0_0_8px_rgba(96,165,250,0.25)]',
        iconClass:    'group-hover:scale-110',
    },
} satisfies Record<LordIconButtonProps['variant'], { Icon: React.ComponentType<{ className?: string }>, wrapperClass: string, iconClass: string }>

import type React from 'react'

export function LordIconButton({ label, variant, onClick }: LordIconButtonProps) {
    const { Icon, wrapperClass, iconClass } = config[variant]

    return (
        <button
            type="button"
            aria-label={label}
            onClick={onClick}
            className={`group rounded-lg p-1.5 text-text-muted transition-all duration-150 ${wrapperClass}`}
        >
            <Icon className={`h-[18px] w-[18px] transition-transform duration-150 ${iconClass}`} />
        </button>
    )
}
