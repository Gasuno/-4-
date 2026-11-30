import { Home, ListChecks, Settings } from 'lucide-react'

export type Tab = 'home' | 'review' | 'settings'

const ITEMS: { key: Tab; label: string; Icon: typeof Home }[] = [
  { key: 'home', label: 'ホーム', Icon: Home },
  { key: 'review', label: '復習リスト', Icon: ListChecks },
  { key: 'settings', label: '設定', Icon: Settings },
]

export function BottomNav({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-safe backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
      <div className="mx-auto flex max-w-md">
        {ITEMS.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold ${
              tab === key ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Icon size={22} strokeWidth={tab === key ? 2.5 : 2} />
            {label}
          </button>
        ))}
      </div>
    </nav>
  )
}
