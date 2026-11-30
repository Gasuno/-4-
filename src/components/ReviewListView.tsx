import { ChevronDown, Play, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { QUESTIONS } from '../lib/questions'
import type { Category, StudyHistory } from '../types/quiz'
import { CATEGORIES } from '../types/quiz'
import { CategoryBadge, Segmented, pct } from './ui'

type Filter = 'wrong' | 'bookmark' | 'all'

interface Props {
  history: StudyHistory
  onToggleBookmark: (id: string) => void
  onStartList: (ids: string[], label: string) => void
}

const FILTER_LABEL: Record<Filter, string> = { wrong: '間違えた問題', bookmark: 'ブックマーク', all: '全問題' }

export function ReviewListView({ history, onToggleBookmark, onStartList }: Props) {
  const [filter, setFilter] = useState<Filter>('wrong')
  const [cat, setCat] = useState<Category | 'all'>('all')
  const [open, setOpen] = useState<string | null>(null)

  const list = useMemo(
    () =>
      QUESTIONS.filter((q) => {
        if (cat !== 'all' && q.category !== cat) return false
        const r = history[q.id]
        if (filter === 'wrong') return !!r && r.attempts > 0 && !r.isLastCorrect
        if (filter === 'bookmark') return !!r?.isBookmarked
        return true
      }),
    [history, filter, cat],
  )

  return (
    <div className="space-y-3">
      <h1 className="pt-2 text-xl font-extrabold">復習リスト</h1>
      <Segmented<Filter>
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'wrong', label: '間違えた' },
          { value: 'bookmark', label: 'ブックマーク' },
          { value: 'all', label: '全問題' },
        ]}
      />
      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {[{ key: 'all' as const, short: 'すべて' }, ...CATEGORIES].map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setCat(c.key)}
            className={`min-h-9 shrink-0 rounded-full px-3 text-xs font-bold ring-1 ${
              cat === c.key ? 'bg-slate-900 text-white ring-slate-900 dark:bg-white dark:text-slate-900 dark:ring-white' : 'bg-white ring-slate-200 dark:bg-slate-800 dark:ring-slate-700'
            }`}
          >
            {c.short}
          </button>
        ))}
      </div>

      {list.length > 0 && (
        <button
          type="button"
          onClick={() => onStartList(list.map((q) => q.id), `${FILTER_LABEL[filter]}から出題`)}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-red-600 font-bold text-white active:bg-red-700"
        >
          <Play size={18} fill="currentColor" />
          このリストから出題（{list.length}問）
        </button>
      )}

      {list.length === 0 ? (
        <p className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
          {filter === 'wrong' ? '間違えた問題はまだありません' : filter === 'bookmark' ? '★をつけた問題がここに表示されます' : '問題がありません'}
        </p>
      ) : (
        <ul className="space-y-2">
          {list.map((q) => {
            const r = history[q.id]
            const isOpen = open === q.id
            const acc = r && r.attempts ? r.correctCount / r.attempts : null
            return (
              <li key={q.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
                <div className="flex items-start">
                  <button type="button" onClick={() => setOpen(isOpen ? null : q.id)} className="flex min-h-12 flex-1 items-start gap-2 p-3 text-left">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <CategoryBadge category={q.category} />
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {q.subCategory}
                          {acc !== null && `・正答率${pct(acc)}`}
                        </span>
                      </div>
                      <p className={`text-sm ${isOpen ? '' : 'line-clamp-2'}`}>{q.question}</p>
                    </div>
                    <ChevronDown size={18} className={`mt-1 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <button type="button" aria-label="ブックマーク" onClick={() => onToggleBookmark(q.id)} className="flex min-h-12 min-w-12 items-center justify-center">
                    <Star size={20} className={r?.isBookmarked ? 'fill-yellow-400 text-yellow-500' : 'text-slate-300 dark:text-slate-500'} />
                  </button>
                </div>
                {isOpen && (
                  <div className="space-y-2 border-t border-slate-100 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900/40">
                    {q.type === 'choice' && (
                      <ol className="list-decimal space-y-0.5 pl-5 text-slate-600 dark:text-slate-300">
                        {q.choices.map((c, i) => (
                          <li key={i} className={i === q.answerIndex ? 'font-bold text-emerald-700 dark:text-emerald-400' : ''}>
                            {c}
                          </li>
                        ))}
                      </ol>
                    )}
                    <p className="font-bold text-emerald-700 dark:text-emerald-400">正解：{q.choices[q.answerIndex]}</p>
                    <p className="leading-relaxed text-slate-600 dark:text-slate-300">{q.explanation}</p>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
