import { ArrowRight, Check, Star, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { QUESTION_MAP } from '../lib/questions'
import type { ActiveSession, StudyHistory } from '../types/quiz'
import { CategoryBadge, Modal } from './ui'

interface Props {
  session: ActiveSession
  history: StudyHistory
  onAnswer: (questionId: string, isCorrect: boolean, selectedIndex: number) => void
  onNext: () => void
  onExit: () => void
  onToggleBookmark: (id: string) => void
}

export function QuizView({ session, history, onAnswer, onNext, onExit, onToggleBookmark }: Props) {
  const idx = session.currentIndex
  const total = session.questionIds.length
  const qid = session.questionIds[idx]
  const q = QUESTION_MAP.get(qid)!
  const result = session.results.length > idx ? session.results[idx] : null
  const answered = result !== null
  const order = session.choiceOrders?.[qid] ?? q.choices.map((_, i) => i)
  const bookmarked = !!history[qid]?.isBookmarked
  const isLast = idx === total - 1

  const scrollRef = useRef<HTMLDivElement>(null)
  const feedbackRef = useRef<HTMLDivElement>(null)
  const touchX = useRef<number | null>(null)
  const [confirmExit, setConfirmExit] = useState(false)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [idx])

  useEffect(() => {
    if (answered) feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [answered])

  const choose = (originalIndex: number) => {
    if (answered) return
    navigator.vibrate?.(10)
    onAnswer(qid, originalIndex === q.answerIndex, originalIndex)
  }

  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return
    const dx = e.changedTouches[0].clientX - touchX.current
    touchX.current = null
    if (answered && dx < -70) onNext()
  }

  const isMarubatsu = q.type === 'marubatsu'

  return (
    <div className="fixed inset-0 flex flex-col bg-slate-50 dark:bg-slate-900" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {/* 上部ヘッダー */}
      <header className="shrink-0 border-b border-slate-200 bg-white pt-safe dark:border-slate-700 dark:bg-slate-800">
        <div className="mx-auto flex max-w-md items-center gap-2 px-2 py-1">
          <button type="button" onClick={() => setConfirmExit(true)} className="flex min-h-12 items-center px-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <X size={20} className="mr-1" />
            中断
          </button>
          <div className="flex-1 text-center text-sm font-bold tabular-nums">
            {idx + 1} / {total}
          </div>
          <button
            type="button"
            onClick={() => onToggleBookmark(qid)}
            aria-label="ブックマーク"
            className="flex min-h-12 min-w-12 items-center justify-center"
          >
            <Star size={24} className={bookmarked ? 'fill-yellow-400 text-yellow-500' : 'text-slate-400'} />
          </button>
        </div>
        <div className="h-1 bg-slate-100 dark:bg-slate-700">
          <div className="h-full bg-red-600 transition-all" style={{ width: `${((idx + (answered ? 1 : 0)) / total) * 100}%` }} />
        </div>
      </header>

      {/* 中央（閲覧エリア） */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto max-w-md space-y-4 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={q.category} />
            <span className="text-xs text-slate-500 dark:text-slate-400">{q.subCategory}</span>
          </div>
          <p className="text-[1.0625rem] leading-relaxed font-medium whitespace-pre-wrap">{q.question}</p>

          {!isMarubatsu && answered && (
            <ol className="space-y-1.5">
              {order.map((orig, i) => {
                const correct = orig === q.answerIndex
                const picked = orig === result!.selectedIndex
                return (
                  <li
                    key={orig}
                    className={`flex gap-2 rounded-xl px-3 py-2 text-sm ${
                      correct
                        ? 'bg-emerald-50 font-semibold text-emerald-800 ring-1 ring-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-200 dark:ring-emerald-800'
                        : picked
                          ? 'bg-red-50 text-red-800 ring-1 ring-red-300 dark:bg-red-950/40 dark:text-red-200 dark:ring-red-800'
                          : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <span className="tabular-nums">{i + 1}.</span>
                    <span className="flex-1">{q.choices[orig]}</span>
                    {correct && <Check size={18} />}
                    {picked && !correct && <X size={18} />}
                  </li>
                )
              })}
            </ol>
          )}

          {answered && (
            <div ref={feedbackRef} className="space-y-3">
              <div
                className={`flex items-center gap-2 rounded-xl px-4 py-3 text-lg font-extrabold text-white ${
                  result!.isCorrect ? 'bg-emerald-500' : 'bg-red-500'
                }`}
              >
                {result!.isCorrect ? <Check size={24} strokeWidth={3} /> : <X size={24} strokeWidth={3} />}
                {result!.isCorrect ? '正解！' : `不正解（正解：${isMarubatsu ? q.choices[q.answerIndex] : order.indexOf(q.answerIndex) + 1}）`}
              </div>
              <div className="rounded-xl bg-white p-4 text-sm leading-relaxed shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
                <div className="mb-1 text-xs font-bold text-slate-500 dark:text-slate-400">解説</div>
                {q.explanation}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 下部固定（親指ゾーン） */}
      <footer className="shrink-0 border-t border-slate-200 bg-white pb-safe dark:border-slate-700 dark:bg-slate-800">
        <div className="mx-auto max-w-md p-3">
          {answered ? (
            <button
              type="button"
              onClick={onNext}
              className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-red-600 text-lg font-bold text-white active:bg-red-700"
            >
              {isLast ? '結果を見る' : '次の問題へ'}
              <ArrowRight size={22} />
            </button>
          ) : isMarubatsu ? (
            <div className="grid grid-cols-2 gap-3">
              {order.map((orig) => (
                <button
                  key={orig}
                  type="button"
                  onClick={() => choose(orig)}
                  className="min-h-20 rounded-2xl bg-slate-100 text-4xl font-black ring-1 ring-slate-200 active:bg-slate-200 dark:bg-slate-700 dark:ring-slate-600 dark:active:bg-slate-600"
                >
                  <span className={q.choices[orig] === '○' ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'}>{q.choices[orig]}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="max-h-[55vh] space-y-2 overflow-y-auto">
              {order.map((orig, i) => (
                <button
                  key={orig}
                  type="button"
                  onClick={() => choose(orig)}
                  className="flex min-h-12 w-full items-start gap-2 rounded-xl bg-slate-100 px-3 py-2.5 text-left text-sm ring-1 ring-slate-200 active:bg-slate-200 dark:bg-slate-700 dark:ring-slate-600 dark:active:bg-slate-600"
                >
                  <span className="font-bold tabular-nums text-red-600 dark:text-red-400">{i + 1}</span>
                  <span className="flex-1">{q.choices[orig]}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </footer>

      {confirmExit && (
        <Modal onClose={() => setConfirmExit(false)}>
          <p className="mb-1 font-bold">演習を中断しますか？</p>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">途中経過は保存され、ホームの「前回の続きから」で再開できます。</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setConfirmExit(false)} className="min-h-12 rounded-xl bg-slate-100 font-semibold dark:bg-slate-700">
              続ける
            </button>
            <button type="button" onClick={onExit} className="min-h-12 rounded-xl bg-red-600 font-semibold text-white">
              中断して戻る
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
