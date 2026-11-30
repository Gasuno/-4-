import { useMemo, useState } from 'react'
import { BottomNav, type Tab } from './components/BottomNav'
import { HomeView } from './components/HomeView'
import { QuizView } from './components/QuizView'
import { ResultView } from './components/ResultView'
import { ReviewListView } from './components/ReviewListView'
import { SettingsView } from './components/SettingsView'
import { useActiveSession } from './hooks/useActiveSession'
import { useStudyHistory } from './hooks/useStudyHistory'
import { useSettings } from './hooks/useTheme'
import { buildSession, pickQuestions, QUESTIONS, type Mode } from './lib/questions'
import type { ActiveSession } from './types/quiz'

type Screen = 'tabs' | 'quiz' | 'result'

export default function App() {
  const { history, record, toggleBookmark, reset, replace, stats } = useStudyHistory()
  const { session, start, clear, answer, next } = useActiveSession()
  const { settings, update } = useSettings()
  const [tab, setTab] = useState<Tab>('home')
  const [screen, setScreen] = useState<Screen>('tabs')
  const [finished, setFinished] = useState<ActiveSession | null>(null)

  const bookmarkCount = useMemo(() => QUESTIONS.filter((q) => history[q.id]?.isBookmarked).length, [history])
  const weakCount = useMemo(
    () => QUESTIONS.filter((q) => {
      const r = history[q.id]
      return r && r.attempts > 0 && (!r.isLastCorrect || r.correctCount < r.attempts)
    }).length,
    [history],
  )

  const begin = (mode: Mode) => {
    const ids = pickQuestions(mode, history, { prioritizeUnanswered: settings.prioritizeUnanswered })
    if (ids.length === 0) return
    start(buildSession(mode, ids, settings.shuffleChoices))
    setScreen('quiz')
  }

  const handleNext = () => {
    if (!session) return
    if (session.currentIndex + 1 >= session.questionIds.length) {
      setFinished(session)
      clear()
      setScreen('result')
    } else {
      next()
    }
  }

  if (screen === 'quiz' && session) {
    return (
      <QuizView
        session={session}
        history={history}
        onAnswer={(id, ok, sel) => {
          if (session.results.length > session.currentIndex) return
          record(id, ok)
          answer(id, ok, sel)
        }}
        onNext={handleNext}
        onExit={() => setScreen('tabs')}
        onToggleBookmark={toggleBookmark}
      />
    )
  }

  if (screen === 'result' && finished) {
    return (
      <ResultView
        session={finished}
        history={history}
        onToggleBookmark={toggleBookmark}
        onRetryWrong={(ids) => begin({ kind: 'list', ids, label: '間違えた問題に再挑戦' })}
        onHome={() => {
          setFinished(null)
          setScreen('tabs')
          setTab('home')
        }}
      />
    )
  }

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <main className="mx-auto max-w-md px-4 pt-safe pb-[calc(5rem+env(safe-area-inset-bottom))]">
        {tab === 'home' && (
          <HomeView
            stats={stats}
            session={session}
            settings={settings}
            onSetting={update}
            onResume={() => setScreen('quiz')}
            onStart={begin}
            bookmarkCount={bookmarkCount}
            weakCount={weakCount}
          />
        )}
        {tab === 'review' && (
          <ReviewListView
            history={history}
            onToggleBookmark={toggleBookmark}
            onStartList={(ids, label) => begin({ kind: 'list', ids, label })}
          />
        )}
        {tab === 'settings' && (
          <SettingsView settings={settings} onSetting={update} history={history} onReplaceHistory={replace} onReset={reset} />
        )}
      </main>
      <BottomNav tab={tab} onChange={setTab} />
    </div>
  )
}
