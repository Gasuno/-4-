import raw from '../data/questions.json'
import type { ActiveSession, Category, Question, StudyHistory } from '../types/quiz'

export const QUESTIONS = raw as Question[]
export const QUESTION_MAP = new Map(QUESTIONS.map((q) => [q.id, q]))

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** 本番の出題数：法令15・物化10・性消10 */
export const EXAM_COUNTS: Record<Category, number> = {
  law: 15,
  physics_chemistry: 10,
  properties_extinguishing: 10,
}

export type Mode =
  | { kind: 'quick'; count: number }
  | { kind: 'exam' }
  | { kind: 'category'; category: Category }
  | { kind: 'weak' }
  | { kind: 'bookmark' }
  | { kind: 'list'; ids: string[]; label: string }

export const modeLabel = (m: Mode): string => {
  switch (m.kind) {
    case 'quick':
      return `サクッと${m.count}問`
    case 'exam':
      return '本番形式（35問）'
    case 'category':
      return { law: '法令', physics_chemistry: '物理・化学', properties_extinguishing: '性質・消火' }[m.category] + '演習'
    case 'weak':
      return '苦手克服'
    case 'bookmark':
      return 'ブックマーク'
    case 'list':
      return m.label
  }
}

export interface PickOptions {
  prioritizeUnanswered: boolean
}

/** 未回答を優先する場合は、シャッフル後に未回答を前に寄せる */
function order(pool: Question[], history: StudyHistory, opt: PickOptions): Question[] {
  const s = shuffle(pool)
  if (!opt.prioritizeUnanswered) return s
  const unanswered = s.filter((q) => !history[q.id]?.attempts)
  const answered = s.filter((q) => history[q.id]?.attempts)
  return [...unanswered, ...answered]
}

export function accuracy(history: StudyHistory, id: string): number | null {
  const r = history[id]
  if (!r || r.attempts === 0) return null
  return r.correctCount / r.attempts
}

export function pickQuestions(mode: Mode, history: StudyHistory, opt: PickOptions): string[] {
  switch (mode.kind) {
    case 'quick':
      return order(QUESTIONS, history, opt).slice(0, mode.count).map((q) => q.id)
    case 'exam': {
      const ids: string[] = []
      for (const cat of Object.keys(EXAM_COUNTS) as Category[]) {
        const pool = QUESTIONS.filter((q) => q.category === cat)
        ids.push(...order(pool, history, opt).slice(0, EXAM_COUNTS[cat]).map((q) => q.id))
      }
      return ids
    }
    case 'category':
      return order(
        QUESTIONS.filter((q) => q.category === mode.category),
        history,
        opt,
      )
        .slice(0, 10)
        .map((q) => q.id)
    case 'weak': {
      // 直近不正解 → 正答率が低い順。回答済みで正答率100%の問題は除外
      const pool = QUESTIONS.filter((q) => {
        const r = history[q.id]
        return r && r.attempts > 0 && (!r.isLastCorrect || r.correctCount < r.attempts)
      })
      return shuffle(pool)
        .sort((a, b) => {
          const ra = history[a.id]!
          const rb = history[b.id]!
          if (ra.isLastCorrect !== rb.isLastCorrect) return ra.isLastCorrect ? 1 : -1
          return accuracy(history, a.id)! - accuracy(history, b.id)!
        })
        .slice(0, 10)
        .map((q) => q.id)
    }
    case 'bookmark':
      return shuffle(QUESTIONS.filter((q) => history[q.id]?.isBookmarked)).map((q) => q.id)
    case 'list':
      return shuffle(mode.ids)
  }
}

export function buildSession(mode: Mode, ids: string[], shuffleChoices: boolean): ActiveSession {
  const choiceOrders: Record<string, number[]> = {}
  if (shuffleChoices) {
    for (const id of ids) {
      const q = QUESTION_MAP.get(id)
      if (q && q.type === 'choice') choiceOrders[id] = shuffle(q.choices.map((_, i) => i))
    }
  }
  return {
    mode: modeLabel(mode),
    questionIds: ids,
    currentIndex: 0,
    results: [],
    startedAt: new Date().toISOString(),
    choiceOrders,
  }
}
