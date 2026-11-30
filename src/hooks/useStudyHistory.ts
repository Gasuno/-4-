import { useCallback, useEffect, useMemo, useState } from 'react'
import { KEYS, loadJSON, saveJSON } from '../lib/storage'
import { QUESTIONS } from '../lib/questions'
import type { Category, QuestionRecord, StudyHistory } from '../types/quiz'

export interface CategoryStat {
  attempts: number
  correct: number
  answeredQuestions: number
  totalQuestions: number
  rate: number | null
}

export function useStudyHistory() {
  const [history, setHistory] = useState<StudyHistory>(() => loadJSON(KEYS.history, {}))

  useEffect(() => saveJSON(KEYS.history, history), [history])

  const record = useCallback((questionId: string, isCorrect: boolean) => {
    setHistory((h) => {
      const prev: QuestionRecord = h[questionId] ?? {
        questionId,
        attempts: 0,
        correctCount: 0,
        lastAnsweredAt: '',
        isLastCorrect: false,
        isBookmarked: false,
      }
      return {
        ...h,
        [questionId]: {
          ...prev,
          attempts: prev.attempts + 1,
          correctCount: prev.correctCount + (isCorrect ? 1 : 0),
          lastAnsweredAt: new Date().toISOString(),
          isLastCorrect: isCorrect,
        },
      }
    })
  }, [])

  const toggleBookmark = useCallback((questionId: string) => {
    setHistory((h) => {
      const prev: QuestionRecord = h[questionId] ?? {
        questionId,
        attempts: 0,
        correctCount: 0,
        lastAnsweredAt: '',
        isLastCorrect: false,
        isBookmarked: false,
      }
      return { ...h, [questionId]: { ...prev, isBookmarked: !prev.isBookmarked } }
    })
  }, [])

  const reset = useCallback(() => setHistory({}), [])
  const replace = useCallback((h: StudyHistory) => setHistory(h), [])

  const stats = useMemo(() => {
    const out = {} as Record<Category, CategoryStat>
    for (const q of QUESTIONS) {
      const s = (out[q.category] ??= { attempts: 0, correct: 0, answeredQuestions: 0, totalQuestions: 0, rate: null })
      s.totalQuestions++
      const r = history[q.id]
      if (r && r.attempts > 0) {
        s.attempts += r.attempts
        s.correct += r.correctCount
        s.answeredQuestions++
      }
    }
    for (const s of Object.values(out)) s.rate = s.attempts ? s.correct / s.attempts : null
    return out
  }, [history])

  return { history, record, toggleBookmark, reset, replace, stats }
}

export function isValidHistory(v: unknown): v is StudyHistory {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false
  return Object.values(v as Record<string, unknown>).every((r) => {
    if (!r || typeof r !== 'object') return false
    const x = r as Record<string, unknown>
    return typeof x.questionId === 'string' && typeof x.attempts === 'number' && typeof x.correctCount === 'number'
  })
}
