// resources/js/components/atoms/ModalBackdrop.tsx
import type { ReactNode } from 'react'

interface ModalBackdropProps {
    onClose: () => void
    children: ReactNode
}

export function ModalBackdrop({ onClose, children }: ModalBackdropProps) {
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ background: 'rgba(8, 4, 2, 0.72)', backdropFilter: 'blur(4px)' }}
            onMouseDown={onClose}
        >
            {/* stop propagation so clicking inside doesn't close */}
            <div onMouseDown={(e) => e.stopPropagation()}>
                {children}
            </div>
        </div>
    )
}
