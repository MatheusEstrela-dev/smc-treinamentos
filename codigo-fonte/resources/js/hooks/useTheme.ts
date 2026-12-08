// resources/js/hooks/useTheme.ts
import { useState, useEffect } from 'react'

export type ThemePreference = 'dark' | 'light' | 'system'

function getStored(): ThemePreference {
    const v = localStorage.getItem('smc:theme')
    return v === 'dark' || v === 'light' || v === 'system' ? v : 'system'
}

export function useTheme() {
    // Start with 'system' so SSR and first client render always match.
    // The real stored preference is applied in useEffect after hydration.
    const [preference, setPreferenceState] = useState<ThemePreference>('system')
    const [systemDark, setSystemDark] = useState<boolean>(false)

    const resolvedDark =
        preference === 'dark' || (preference === 'system' && systemDark)

    // After hydration: read stored preference and actual system dark value
    useEffect(() => {
        setPreferenceState(getStored())
        setSystemDark(window.matchMedia('(prefers-color-scheme: dark)').matches)
    }, [])

    // Sync .dark class on <html> whenever resolved value changes
    useEffect(() => {
        document.documentElement.classList.toggle('dark', resolvedDark)
    }, [resolvedDark])

    // Listen for OS-level theme changes
    useEffect(() => {
        const mq = window.matchMedia('(prefers-color-scheme: dark)')
        const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches)
        mq.addEventListener('change', handler)
        return () => mq.removeEventListener('change', handler)
    }, [])

    function setPreference(p: ThemePreference) {
        localStorage.setItem('smc:theme', p)
        setPreferenceState(p)
    }

    function cyclePreference() {
        const order: ThemePreference[] = ['system', 'dark', 'light']
        const next = order[(order.indexOf(preference) + 1) % order.length]
        setPreference(next)
    }

    return { preference, setPreference, cyclePreference, resolvedDark }
}
