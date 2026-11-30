import { Home, RotateCcw, Star } from 'lucide-react'
import { QUESTION_MAP } from '../lib/questions'
import type { ActiveSession, Category, StudyHistory } from '../types/quiz'
import { CATEGORIES, PASS_RATE } from '../types/quiz'
import { Card, CategoryBadge, pct, rateColor } from './ui'

interface Props {
  session: ActiveSession
  history: StudyHistory
  onToggleBookmark: (id: string) => void
  onRetryWrong: (ids: string[]) => void
  onHome: () => void
}

export function ResultView({ session, history, onToggleBookmark, onRetryWrong, onHome }: Props) {
  const { results } = session
  const correct = results.filter((r) => r.isCorrect).length
  const rate = results.length ? correct / results.length : 0
  const wrong = results.filter((r) => !r.isCorrect).map((r) => r.questionId)

  const byCat = {} as Record<Category, { c: number; n: number }>
  for (const r of results) {
    const q = QUESTION_MAP.get(r.questionId)
    if (!q) continue
    const s = (byCat[q.category] ??= { c: 0, n: 0 })
    s.n++
    if (r.isCorrect) s.c++
  }
  const cats = CATEGORIES.filter((c) => byCat[c.key])
  const passed = cats.every((c) => byCat[c.key].c / byCat[c.key].n >= PASS_RATE)

  return (
    <div className="fixed inset-0 flex flex-col bg-slate-50 dark:bg-slate-900">
      <div className="flex-1 overflow-y-auto pt-safe">
        <div className="mx-auto max-w-md space-y-4 p-4">
          <p className="pt-2 text-center text-sm text-slate-500 dark:text-slate-400">{session.mode}</p>
          <Card className="text-center">
            <div className="text-5xl font-black tabular-nums">
              {correct}
              <span className="text-2xl text-slate-400"> / {results.length}</span>
            </div>
            <div className="mt-1 text-lg font-bold">正答率 {Math.round(rate * 100)}%</div>
            <div
              className={`mt-3 inline-block rounded-full px-3 py-1 text-sm font-bold ${
                passed ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' : 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300'
              }`}
            >
              {passed ? '合格ライン到達' : '60%未満の科目あり'}
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 font-bold">科目別</h2>
            <div className="space-y-3">
              {cats.map((c) => {
                const s = byCat[c.key]
                const r = s.c / s.n
                return (
                  <div key={c.key}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-semibold">{c.short}</span>
                      <span className="tabular-nums">
                        {s.c}/{s.n}（{pct(r)}）
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                      <div className={`h-full rounded-full ${rateColor(r)}`} style={{ width: `${r * 100}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          {wrong.length > 0 && (
            <section>
              <h2 className="mb-2 px-1 font-bold">間違えた問題（{wrong.length}）</h2>
              <ul className="space-y-2">
                {wrong.map((id) => {
                  const q = QUESTION_MAP.get(id)!
                  const bm = !!history[id]?.isBookmarked
                  return (
                    <li key={id} className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
                      <div className="flex items-start gap-2">
                        <div className="flex-1 space-y-1">
                          <CategoryBadge category={q.category} />
                          <p className="text-sm">{q.question}</p>
                          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">正解：{q.choices[q.answerIndex]}</p>
                          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{q.explanation}</p>
                        </div>
                        <button type="button" aria-label="ブックマーク" onClick={() => onToggleBookmark(id)} className="flex min-h-12 min-w-12 items-center justify-center">
                          <Star size={22} className={bm ? 'fill-yellow-400 text-yellow-500' : 'text-slate-400'} />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
        </div>
      </div>
      <footer className="shrink-0 border-t border-slate-200 bg-white pb-safe dark:border-slate-700 dark:bg-slate-800">
        <div className="mx-auto grid max-w-md grid-cols-2 gap-2 p-3">
          <button
            type="button"
            disabled={wrong.length === 0}
            onClick={() => onRetryWrong(wrong)}
            className="flex min-h-14 items-center justify-center gap-1.5 rounded-2xl bg-red-600 font-bold text-white disabled:opacity-40"
          >
            <RotateCcw size={18} />
            間違いだけ再挑戦
          </button>
          <button type="button" onClick={onHome} className="flex min-h-14 items-center justify-center gap-1.5 rounded-2xl bg-slate-100 font-bold dark:bg-slate-700">
            <Home size={18} />
            ホームへ
          </button>
        </div>
      </footer>
    </div>
  )
}
