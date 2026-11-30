import { Bookmark, BookOpen, FlaskConical, Flame, Gavel, Play, Target, Timer, Zap } from 'lucide-react'
import type { ReactNode } from 'react'
import type { CategoryStat } from '../hooks/useStudyHistory'
import type { Settings } from '../hooks/useTheme'
import type { Mode } from '../lib/questions'
import type { ActiveSession, Category } from '../types/quiz'
import { CATEGORIES, PASS_RATE } from '../types/quiz'
import { Card, Toggle, pct, rateColor } from './ui'

interface Props {
  stats: Record<Category, CategoryStat>
  session: ActiveSession | null
  settings: Settings
  onSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void
  onResume: () => void
  onStart: (m: Mode) => void
  bookmarkCount: number
  weakCount: number
}

const CAT_ICON: Record<Category, ReactNode> = {
  law: <Gavel size={18} />,
  physics_chemistry: <FlaskConical size={18} />,
  properties_extinguishing: <Flame size={18} />,
}

export function HomeView({ stats, session, settings, onSetting, onResume, onStart, bookmarkCount, weakCount }: Props) {
  const allPass = CATEGORIES.every((c) => (stats[c.key]?.rate ?? 0) >= PASS_RATE)
  return (
    <div className="space-y-4">
      <header className="pt-2">
        <h1 className="text-xl font-extrabold">乙4 一問一答</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">各科目60%以上で合格ライン</p>
      </header>

      {session && (
        <button
          type="button"
          onClick={onResume}
          className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-red-600 px-4 py-3 text-left text-white shadow-md active:bg-red-700"
        >
          <Play size={22} fill="currentColor" />
          <span className="flex-1">
            <span className="block font-bold">前回の続きから</span>
            <span className="block text-xs opacity-90">
              {session.mode}・{session.currentIndex + 1} / {session.questionIds.length}問目
            </span>
          </span>
        </button>
      )}

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">科目別達成度</h2>
          {allPass && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">全科目クリア</span>}
        </div>
        <div className="space-y-3">
          {CATEGORIES.map((c) => {
            const s = stats[c.key]
            const rate = s?.rate ?? null
            return (
              <div key={c.key}>
                <div className="mb-1 flex items-baseline justify-between text-sm">
                  <span className="flex items-center gap-1.5 font-semibold">
                    {CAT_ICON[c.key]}
                    {c.short}
                  </span>
                  <span className="tabular-nums">
                    <span className="text-base font-bold">{pct(rate)}</span>
                    <span className="ml-1 text-xs text-slate-500 dark:text-slate-400">
                      {s?.answeredQuestions ?? 0}/{s?.totalQuestions ?? 0}問
                    </span>
                  </span>
                </div>
                <div className="relative h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                  <div className={`h-full rounded-full ${rateColor(rate)}`} style={{ width: `${Math.round((rate ?? 0) * 100)}%` }} />
                  <div className="absolute top-0 h-full w-0.5 bg-slate-500/60" style={{ left: '60%' }} />
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      <section className="space-y-2">
        <h2 className="px-1 text-sm font-bold text-slate-500 dark:text-slate-400">クイックスタート</h2>
        <div className="grid grid-cols-2 gap-2">
          <StartButton primary icon={<Zap size={20} />} label="サクッと5問" sub="全科目ランダム" onClick={() => onStart({ kind: 'quick', count: 5 })} />
          <StartButton primary icon={<Zap size={20} />} label="サクッと10問" sub="全科目ランダム" onClick={() => onStart({ kind: 'quick', count: 10 })} />
        </div>
        <StartButton icon={<Timer size={20} />} label="本番形式（35問）" sub="法令15・物化10・性消10" onClick={() => onStart({ kind: 'exam' })} />
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map((c) => (
            <StartButton key={c.key} compact icon={CAT_ICON[c.key]} label={c.short} onClick={() => onStart({ kind: 'category', category: c.key })} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <StartButton icon={<Target size={20} />} label="苦手克服" sub={`${weakCount}問`} disabled={weakCount === 0} onClick={() => onStart({ kind: 'weak' })} />
          <StartButton icon={<Bookmark size={20} />} label="ブックマーク" sub={`${bookmarkCount}問`} disabled={bookmarkCount === 0} onClick={() => onStart({ kind: 'bookmark' })} />
        </div>
      </section>

      <Card className="py-2">
        <Toggle label="未回答の問題を優先" checked={settings.prioritizeUnanswered} onChange={(v) => onSetting('prioritizeUnanswered', v)} />
        <div className="border-t border-slate-100 dark:border-slate-700" />
        <Toggle label="選択肢をシャッフル（5択問題）" checked={settings.shuffleChoices} onChange={(v) => onSetting('shuffleChoices', v)} />
      </Card>

      <p className="flex items-center justify-center gap-1 pb-2 text-xs text-slate-400">
        <BookOpen size={14} /> オフラインでも使えます
      </p>
    </div>
  )
}

function StartButton({
  icon,
  label,
  sub,
  onClick,
  primary,
  compact,
  disabled,
}: {
  icon: ReactNode
  label: string
  sub?: string
  onClick: () => void
  primary?: boolean
  compact?: boolean
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex min-h-14 w-full items-center gap-2 rounded-2xl px-3 py-3 text-left shadow-sm ring-1 transition-colors disabled:opacity-40 ${
        compact ? 'flex-col justify-center gap-1 text-center' : ''
      } ${
        primary
          ? 'bg-red-50 text-red-700 ring-red-200 active:bg-red-100 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900'
          : 'bg-white ring-slate-200 active:bg-slate-50 dark:bg-slate-800 dark:ring-slate-700 dark:active:bg-slate-700'
      }`}
    >
      {icon}
      <span className="min-w-0">
        <span className="block text-sm font-bold">{label}</span>
        {sub && <span className="block text-xs text-slate-500 dark:text-slate-400">{sub}</span>}
      </span>
    </button>
  )
}
