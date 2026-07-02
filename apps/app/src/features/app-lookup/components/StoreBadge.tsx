import { STORE_LABELS } from '../parseStoreUrl'
import type { StoreType } from '../types'

const STYLES: Record<StoreType, string> = {
  'app-store': 'bg-blue-100 text-blue-700 ring-blue-200',
  'google-play': 'bg-green-100 text-green-700 ring-green-200',
}

export function StoreBadge({ store }: { store: StoreType }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${STYLES[store]}`}
    >
      {STORE_LABELS[store]}
    </span>
  )
}
