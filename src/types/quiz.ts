export type Category = 'law' | 'physics_chemistry' | 'properties_extinguishing'

export type QuestionType = 'marubatsu' | 'choice'

export interface Question {
  id: string
  category: Category
  subCategory: string
  type: QuestionType
  question: string
  choices: string[]
  answerIndex: number
  explanation: string
}

export interface QuestionRecord {
  questionId: string
  attempts: number
  correctCount: number
  lastAnsweredAt: string // ISO 8601
  isLastCorrect: boolean
  isBookmarked: boolean
}

export type StudyHistory = Record<string, QuestionRecord>

export interface SessionResult {
  questionId: string
  isCorrect: boolean
  selectedIndex?: number
}

export interface ActiveSession {
  mode: string
  questionIds: string[]
  currentIndex: number
  results: SessionResult[]
  startedAt: string
  /** 選択肢シャッフル時の表示順（元の選択肢インデックスの並び） */
  choiceOrders?: Record<string, number[]>
}

export const CATEGORIES: { key: Category; label: string; short: string }[] = [
  { key: 'law', label: '危険物に関する法令', short: '法令' },
  { key: 'physics_chemistry', label: '基礎的な物理学及び基礎的な化学', short: '物理・化学' },
  { key: 'properties_extinguishing', label: '危険物の性質並びにその火災予防及び消火の方法', short: '性質・消火' },
]

export const categoryShort = (c: Category) => CATEGORIES.find((x) => x.key === c)?.short ?? c

export const PASS_RATE = 0.6
