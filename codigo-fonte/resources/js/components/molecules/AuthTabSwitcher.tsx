export type TabId = 'login' | 'forgot'

interface AuthTabSwitcherProps {
    activeTab: TabId
    onTabChange: (tab: TabId) => void
}

export function AuthTabSwitcher({ activeTab, onTabChange }: AuthTabSwitcherProps) {
    return (
        <div className="smd-tabs">
            <button
                type="button"
                className={['smd-tab', activeTab === 'forgot' ? 'smd-tab-active' : ''].filter(Boolean).join(' ')}
                onClick={() => onTabChange('forgot')}
            >
                Esqueci Senha
            </button>
            <button
                type="button"
                className={['smd-tab', activeTab === 'login' ? 'smd-tab-active' : ''].filter(Boolean).join(' ')}
                onClick={() => onTabChange('login')}
            >
                Login
            </button>
        </div>
    )
}
