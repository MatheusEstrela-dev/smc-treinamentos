import { AxiosInstance } from 'axios'

declare module '*.png' { const src: string; export default src }
declare module '*.jpg' { const src: string; export default src }
declare module '*.svg' { const src: string; export default src }
import { route as routeFn } from 'ziggy-js'

declare global {
    interface Window {
        axios: AxiosInstance
    }
    var route: typeof routeFn
}

// Tipos globais Inertia.js para o projeto SMC
export type RoleSlug = 'admin' | 'gestor' | 'colaborador'

export type PageProps<T extends Record<string, unknown> = Record<string, unknown>> = T & {
    auth: {
        user: {
            id: number
            name: string
            email: string
            codigo_pessoa: string
            roles: RoleSlug[]
            perfil: RoleSlug
        } | null
    }
    flash: {
        success?: string
        error?: string
        warning?: string
    }
}
