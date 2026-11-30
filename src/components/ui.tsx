import type { ReactNode } from 'react'
import type { Category } from '../types/quiz'
import { PASS_RATE, categoryShort } from '../types/quiz'

export const CATEGORY_BADGE: Record<Category, string> = {
  law: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200',
  physics_chemistry: 'bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-200',
  properties_extinguishing: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200',
}

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${CATEGORY_BADGE[category]}`}>
      {categoryShort(category)}
    </span>
  )
}

export function rateColor(rate: number | null) {
  if (rate === null) return 'bg-slate-300 dark:bg-slate-600'
  if (rate >= PASS_RATE) return 'bg-emerald-500'
  if (rate >= 0.4) return 'bg-orange-500'
  return 'bg-red-500'
}

export const pct = (r: number | null) => (r === null ? '—' : `${Math.round(r * 100)}%`)

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 ${className}`}>
      {children}
    </div>
  )
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex min-h-12 w-full items-center justify-between gap-3 py-2 text-left"
    >
      <span className="text-sm">{label}</span>
      <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? 'bg-red-600' : 'bg-slate-300 dark:bg-slate-600'}`}>
        <span
          className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5.5' : 'translate-x-0.5'}`}
        />
      </span>
    </button>
  )
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`min-h-11 flex-1 rounded-lg text-sm font-semibold transition-colors ${
            value === o.value ? 'bg-white text-slate-900 shadow dark:bg-slate-700 dark:text-white' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Modal({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 pb-safe" onClick={onClose}>
      <div
        className="mb-4 w-full max-w-md rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}
