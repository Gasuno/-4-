import { useCallback, useEffect, useState } from 'react'
import { KEYS, loadJSON, saveJSON } from '../lib/storage'

export type ThemeMode = 'system' | 'light' | 'dark'
export type FontSize = 'normal' | 'large'

export interface Settings {
  theme: ThemeMode
  fontSize: FontSize
  prioritizeUnanswered: boolean
  shuffleChoices: boolean
}

const DEFAULTS: Settings = {
  theme: 'system',
  fontSize: 'normal',
  prioritizeUnanswered: true,
  shuffleChoices: false,
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => ({ ...DEFAULTS, ...loadJSON(KEYS.settings, {}) }))

  useEffect(() => saveJSON(KEYS.settings, settings), [settings])

  // テーマ（OS追従 or 手動）
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = settings.theme === 'dark' || (settings.theme === 'system' && mq.matches)
      document.documentElement.classList.toggle('dark', dark)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0f172a' : '#dc2626')
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [settings.theme])

  useEffect(() => {
    document.documentElement.classList.toggle('text-large', settings.fontSize === 'large')
  }, [settings.fontSize])

  const update = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((s) => ({ ...s, [key]: value }))
  }, [])

  return { settings, update }
}
