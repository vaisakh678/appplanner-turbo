import { useState } from 'react'
import { detectStore, STORE_LABELS } from './parseStoreUrl'

interface AppUrlInputProps {
  onSubmit: (url: string) => void
  disabled?: boolean
}

export function AppUrlInput({ onSubmit, disabled }: AppUrlInputProps) {
  const [value, setValue] = useState('')

  const store = detectStore(value)
  const hasInput = value.trim().length > 0
  const isValid = store !== null
  const canSubmit = isValid && !disabled

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    onSubmit(value.trim())
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <label
        htmlFor="app-url"
        className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
      >
        App Store or Google Play link
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="app-url"
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder="https://apps.apple.com/…  or  https://play.google.com/…"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="flex-1 rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-accent focus:ring-2 focus:ring-accent/30 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
        <button
          type="submit"
          disabled={!canSubmit}
          className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {disabled ? 'Fetching…' : 'Fetch details'}
        </button>
      </div>

      <div className="mt-1.5 h-5 text-xs">
        {hasInput && isValid && (
          <span className="text-green-600 dark:text-green-400">
            ✓ {STORE_LABELS[store]} link detected — we'll compare both stores
          </span>
        )}
        {hasInput && !isValid && (
          <span className="text-amber-600 dark:text-amber-400">
            Enter a valid apps.apple.com or play.google.com URL
          </span>
        )}
      </div>
    </form>
  )
}
