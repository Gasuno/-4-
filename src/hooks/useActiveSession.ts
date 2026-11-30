import { useCallback, useEffect, useState } from 'react'
import { KEYS, loadJSON, saveJSON } from '../lib/storage'
import { QUESTION_MAP } from '../lib/questions'
import type { ActiveSession } from '../types/quiz'

function sanitize(s: ActiveSession | null): ActiveSession | null {
  if (!s || !Array.isArray(s.questionIds)) return null
  // 問題データ更新で消えた問題は除外
  const ids = s.questionIds.filter((id) => QUESTION_MAP.has(id))
  if (ids.length === 0 || s.currentIndex >= ids.length) return null
  return { ...s, questionIds: ids }
}

export function useActiveSession() {
  const [session, setSession] = useState<ActiveSession | null>(() => sanitize(loadJSON(KEYS.session, null)))

  useEffect(() => saveJSON(KEYS.session, session), [session])

  const start = useCallback((s: ActiveSession) => setSession(s), [])
  const clear = useCallback(() => setSession(null), [])

  const answer = useCallback((questionId: string, isCorrect: boolean, selectedIndex: number) => {
    setSession((s) => {
      if (!s || s.results.length > s.currentIndex) return s
      return { ...s, results: [...s.results, { questionId, isCorrect, selectedIndex }] }
    })
  }, [])

  const next = useCallback(() => {
    setSession((s) => (s ? { ...s, currentIndex: s.currentIndex + 1 } : s))
  }, [])

  return { session, start, clear, answer, next }
}
