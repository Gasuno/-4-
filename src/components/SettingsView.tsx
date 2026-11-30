import { ClipboardCopy, ClipboardPaste, Download, Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { isValidHistory } from '../hooks/useStudyHistory'
import type { FontSize, Settings, ThemeMode } from '../hooks/useTheme'
import { QUESTIONS } from '../lib/questions'
import type { StudyHistory } from '../types/quiz'
import { Card, Modal, Segmented } from './ui'

interface Props {
  settings: Settings
  onSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void
  history: StudyHistory
  onReplaceHistory: (h: StudyHistory) => void
  onReset: () => void
}

function parseBackup(text: string): StudyHistory | null {
  try {
    const v = JSON.parse(text)
    const h = v && typeof v === 'object' && 'history' in v ? v.history : v
    return isValidHistory(h) ? h : null
  } catch {
    return null
  }
}

export function SettingsView({ settings, onSetting, history, onReplaceHistory, onReset }: Props) {
  const [msg, setMsg] = useState<string | null>(null)
  const [pasteOpen, setPasteOpen] = useState(false)
  const [pasteText, setPasteText] = useState('')
  const [resetOpen, setResetOpen] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const flash = (m: string) => {
    setMsg(m)
    window.setTimeout(() => setMsg(null), 2500)
  }
  const backupText = () => JSON.stringify({ app: 'otsu4-quiz', version: 1, exportedAt: new Date().toISOString(), history })

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(backupText())
      flash('学習履歴をコピーしました')
    } catch {
      flash('コピーできませんでした')
    }
  }
  const exportFile = () => {
    const blob = new Blob([backupText()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `otsu4-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }
  const restore = (text: string) => {
    const h = parseBackup(text)
    if (!h) return flash('データの形式が正しくありません')
    onReplaceHistory(h)
    flash('学習履歴を復元しました')
    setPasteOpen(false)
    setPasteText('')
  }
  const importFile = async (f: File | undefined) => {
    if (f) restore(await f.text())
    if (fileRef.current) fileRef.current.value = ''
  }

  const answered = Object.values(history).filter((r) => r.attempts > 0).length

  return (
    <div className="space-y-4">
      <h1 className="pt-2 text-xl font-extrabold">設定</h1>

      <Card className="space-y-4">
        <div>
          <h2 className="mb-2 text-sm font-bold">テーマ</h2>
          <Segmented<ThemeMode>
            value={settings.theme}
            onChange={(v) => onSetting('theme', v)}
            options={[
              { value: 'system', label: 'システム' },
              { value: 'light', label: 'ライト' },
              { value: 'dark', label: 'ダーク' },
            ]}
          />
        </div>
        <div>
          <h2 className="mb-2 text-sm font-bold">文字サイズ</h2>
          <Segmented<FontSize>
            value={settings.fontSize}
            onChange={(v) => onSetting('fontSize', v)}
            options={[
              { value: 'normal', label: '標準' },
              { value: 'large', label: '大' },
            ]}
          />
        </div>
      </Card>

      <Card className="space-y-2">
        <h2 className="text-sm font-bold">バックアップ</h2>
        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          iPhoneのSafariは、しばらく使わないとデータが消えることがあります。ときどきバックアップしておくと安心です。
        </p>
        <div className="grid grid-cols-2 gap-2">
          <ActionButton icon={<ClipboardCopy size={18} />} label="コピー" onClick={copy} />
          <ActionButton icon={<ClipboardPaste size={18} />} label="貼り付けて復元" onClick={() => setPasteOpen(true)} />
          <ActionButton icon={<Download size={18} />} label="ファイルに保存" onClick={exportFile} />
          <ActionButton icon={<Upload size={18} />} label="ファイルから復元" onClick={() => fileRef.current?.click()} />
        </div>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => importFile(e.target.files?.[0])} />
      </Card>

      <Card className="space-y-2">
        <h2 className="text-sm font-bold">学習履歴</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          回答済み {answered} / {QUESTIONS.length} 問
        </p>
        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-red-50 font-semibold text-red-700 ring-1 ring-red-200 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900"
        >
          <Trash2 size={18} />
          学習履歴をリセット
        </button>
      </Card>

      <p className="pb-2 text-center text-xs text-slate-400">乙4 一問一答・問題数 {QUESTIONS.length}</p>

      {msg && (
        <div className="fixed inset-x-0 bottom-24 z-50 flex justify-center px-4">
          <div className="rounded-full bg-slate-900 px-4 py-2 text-sm text-white shadow-lg dark:bg-white dark:text-slate-900">{msg}</div>
        </div>
      )}

      {pasteOpen && (
        <Modal onClose={() => setPasteOpen(false)}>
          <p className="mb-2 font-bold">バックアップを貼り付け</p>
          <textarea
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            rows={5}
            className="mb-3 w-full rounded-xl bg-slate-100 p-3 font-mono text-xs dark:bg-slate-900"
            placeholder='{"app":"otsu4-quiz", ...}'
          />
          <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">現在の学習履歴は上書きされます。</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setPasteOpen(false)} className="min-h-12 rounded-xl bg-slate-100 font-semibold dark:bg-slate-700">
              キャンセル
            </button>
            <button type="button" onClick={() => restore(pasteText)} className="min-h-12 rounded-xl bg-red-600 font-semibold text-white">
              復元する
            </button>
          </div>
        </Modal>
      )}

      {resetOpen && (
        <Modal onClose={() => setResetOpen(false)}>
          <p className="mb-1 font-bold">学習履歴をリセットしますか？</p>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">回答記録とブックマークがすべて消えます。元に戻せません。</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setResetOpen(false)} className="min-h-12 rounded-xl bg-slate-100 font-semibold dark:bg-slate-700">
              キャンセル
            </button>
            <button
              type="button"
              onClick={() => {
                onReset()
                setResetOpen(false)
                flash('リセットしました')
              }}
              className="min-h-12 rounded-xl bg-red-600 font-semibold text-white"
            >
              リセット
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function ActionButton({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-2 text-sm font-semibold ring-1 ring-slate-200 active:bg-slate-200 dark:bg-slate-700 dark:ring-slate-600"
    >
      {icon}
      {label}
    </button>
  )
}
