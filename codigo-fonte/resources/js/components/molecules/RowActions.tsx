// resources/js/components/molecules/RowActions.tsx
import { LordIconButton } from '@/components/atoms/LordIconButton'

interface RowActionsProps {
    onView?:   () => void
    onEdit?:   () => void
    onDelete?: () => void
}

export function RowActions({ onView, onEdit, onDelete }: RowActionsProps) {
    return (
        <div className="flex items-center gap-1">
            <LordIconButton label="Visualizar" variant="view"   onClick={onView}   />
            <LordIconButton label="Editar"     variant="edit"   onClick={onEdit}   />
            <LordIconButton label="Excluir"    variant="delete" onClick={onDelete} />
        </div>
    )
}
