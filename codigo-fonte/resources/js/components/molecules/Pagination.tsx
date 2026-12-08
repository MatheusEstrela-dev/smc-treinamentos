import { router } from '@inertiajs/react'

const btnNav =
    'flex h-8 w-8 items-center justify-center rounded-lg border border-shell-border text-sm text-text-muted transition-colors hover:border-brand hover:text-brand disabled:pointer-events-none disabled:opacity-30'

interface PaginationProps {
    currentPage: number
    lastPage: number
    baseUrl: string
}


export function Pagination({ currentPage, lastPage, baseUrl }: PaginationProps) {
    if (lastPage <= 1) return null

    function goTo(page: number) {
        const params = new URLSearchParams(window.location.search)
        params.set('page', String(page))
        router.get(baseUrl, Object.fromEntries(params), { preserveScroll: true })
    }

    // Lógica para truncar a paginação com reticências
    const getPageNumbers = () => {
        const pages: (number | string)[] = []

        if (lastPage <= 7) {
            // Se tiver poucas páginas, mostra todas
            for (let i = 1; i <= lastPage; i++) pages.push(i)
        } else {
            // Se estiver no começo
            if (currentPage <= 4) {
                pages.push(1, 2, 3, 4, 5, '...', lastPage)
            } 
            // Se estiver no final
            else if (currentPage >= lastPage - 3) {
                pages.push(1, '...', lastPage - 4, lastPage - 3, lastPage - 2, lastPage - 1, lastPage)
            } 
            // Se estiver no meio
            else {
                pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', lastPage)
            }
        }
        return pages
    }

    return (
        <div className="mt-4 flex items-center justify-end gap-1">
            <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => goTo(currentPage - 1)}
                className={btnNav}
            >
                ‹
            </button>

            {getPageNumbers().map((page, index) => {
                // Renderiza as reticências
                if (page === '...') {
                    return (
                        <span 
                            key={`ellipsis-${index}`} 
                            className="flex h-8 w-8 items-center justify-center text-sm text-text-muted"
                        >
                            ...
                        </span>
                    )
                }

                // Renderiza os botões clicáveis numéricos
                return (
                    <button
                        key={`page-${page}`}
                        type="button"
                        onClick={() => goTo(page as number)}
                        className={[
                            'flex h-8 w-8 items-center justify-center rounded-lg border text-sm transition-colors',
                            page === currentPage
                                ? 'border-brand bg-brand-muted font-semibold text-brand'
                                : 'border-shell-border text-text-muted hover:border-brand hover:text-brand',
                        ].join(' ')}
                    >
                        {page}
                    </button>
                )
            })}

            <button
                type="button"
                disabled={currentPage === lastPage}
                onClick={() => goTo(currentPage + 1)}
                className={btnNav}
            >
                ›
            </button>
        </div>
    )
}