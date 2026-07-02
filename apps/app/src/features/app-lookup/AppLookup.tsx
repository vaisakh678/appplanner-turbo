import { useState } from 'react'
import { fetchAppComparison } from './fetchAppComparison'
import type { FetchState } from './types'
import { AppUrlInput } from './AppUrlInput'
import { AppComparison } from './AppComparison'
import { ComparisonSkeleton } from './components/ComparisonSkeleton'
import { ErrorState } from './components/ErrorState'

export function AppLookup() {
  const [state, setState] = useState<FetchState>({ status: 'idle' })
  const [lastUrl, setLastUrl] = useState('')

  async function fetchFor(url: string) {
    setLastUrl(url)
    setState({ status: 'loading' })
    try {
      const data = await fetchAppComparison(url)
      setState({ status: 'success', data })
    } catch (err) {
      setState({
        status: 'error',
        error: err instanceof Error ? err.message : 'Something went wrong.',
      })
    }
  }

  return (
    <div className="w-full space-y-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <AppUrlInput
          onSubmit={fetchFor}
          disabled={state.status === 'loading'}
        />
      </div>

      {state.status === 'loading' && (
        <div className="space-y-3">
          <ComparisonSkeleton />
          <p className="text-center text-sm text-zinc-400">
            Searching both stores with AI — this can take up to ~30 seconds…
          </p>
        </div>
      )}

      {state.status === 'error' && (
        <ErrorState
          message={state.error}
          onRetry={lastUrl ? () => fetchFor(lastUrl) : undefined}
        />
      )}

      {state.status === 'success' && <AppComparison data={state.data} />}
    </div>
  )
}
