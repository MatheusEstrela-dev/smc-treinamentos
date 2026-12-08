import { SmdAuthLayout } from '@/components/templates/SmdAuthLayout'
import { SmdLoginPanel } from '@/components/organisms/SmdLoginPanel'

interface Props {
    status?: string
}

export default function Login({ status }: Props) {
    return (
        <SmdAuthLayout title="Entrar">
            <SmdLoginPanel status={status} />
        </SmdAuthLayout>
    )
}
