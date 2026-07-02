import type { AppComparison as AppComparisonData, AppDetails } from './types'
import { StoreBadge } from './components/StoreBadge'
import { RatingStars } from './components/RatingStars'
import { ScreenshotCarousel } from './components/ScreenshotCarousel'
import { formatDate } from './format'

const NOT_AVAILABLE = (
  <span className="font-normal text-zinc-400">Not on this store</span>
)

/** Builds the public store page URL from the store-native app id. */
function storeUrl(app: AppDetails): string {
  return app.store === 'app-store'
    ? `https://apps.apple.com/app/id${app.id}`
    : `https://play.google.com/store/apps/details?id=${app.id}`
}

/** Renders a value from a store entry, or a "not available" marker when the app is missing there. */
function cell(
  app: AppDetails | null,
  render: (app: AppDetails) => React.ReactNode,
): React.ReactNode {
  return app ? render(app) : NOT_AVAILABLE
}

/** One comparison row: a label with the App Store value and the Play value. */
function Row({
  label,
  appStore,
  googlePlay,
}: {
  label: string
  appStore: React.ReactNode
  googlePlay: React.ReactNode
}) {
  return (
    <>
      <dt className="self-center text-xs font-medium tracking-wide text-zinc-400 uppercase">
        {label}
      </dt>
      <dd className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
        {appStore}
      </dd>
      <dd className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
        {googlePlay}
      </dd>
    </>
  )
}

function DescriptionColumn({ app }: { app: AppDetails }) {
  return (
    <div>
      <div className="mb-2">
        <StoreBadge store={app.store} />
      </div>
      <p className="text-sm whitespace-pre-line text-zinc-600 dark:text-zinc-400">
        {app.description}
      </p>
    </div>
  )
}

export function AppComparison({ data }: { data: AppComparisonData }) {
  const { appStore, googlePlay } = data
  // Same app on both stores — either entry can carry the shared identity.
  const primary = appStore ?? googlePlay
  if (!primary) return null // API rejects this case with a 404; guard anyway
  const { name, developer, iconUrl } = primary

  const stores = [appStore, googlePlay].filter(
    (app): app is AppDetails => app !== null,
  )

  // Stores often list the same app under slightly different names/developers
  // (e.g. "WhatsApp Inc." vs "WhatsApp LLC") — only show those rows when they
  // actually differ, so the grid stays free of redundant lines.
  const namesDiffer =
    appStore !== null && googlePlay !== null && appStore.name !== googlePlay.name
  const developersDiffer =
    appStore !== null &&
    googlePlay !== null &&
    appStore.developer !== googlePlay.developer

  return (
    <article className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      {/* Shared identity */}
      <div className="flex items-center gap-4 p-6">
        {iconUrl ? (
          <img
            src={iconUrl}
            alt={`${name} icon`}
            className="h-20 w-20 shrink-0 rounded-2xl border border-zinc-200 object-cover dark:border-zinc-800"
          />
        ) : (
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-100 text-2xl font-bold text-zinc-400 dark:border-zinc-800 dark:bg-zinc-800">
            {name.charAt(0)}
          </div>
        )}
        <div className="min-w-0">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            {name}
          </h2>
          <p className="text-sm text-accent">{developer}</p>
          <p className="mt-1 text-xs text-zinc-400">
            {stores.length === 2
              ? 'Comparing this app across both stores'
              : `Only available on ${stores[0]?.store === 'app-store' ? 'the App Store' : 'Google Play'}`}
          </p>
        </div>
      </div>

      {/* Attribute comparison grid */}
      <div className="border-t border-zinc-100 px-6 py-5 dark:border-zinc-800">
        <dl className="grid grid-cols-[auto_1fr_1fr] items-start gap-x-6 gap-y-4">
          {/* Column headers */}
          <div />
          <div>
            <StoreBadge store="app-store" />
          </div>
          <div>
            <StoreBadge store="google-play" />
          </div>

          {namesDiffer && (
            <Row
              label="Name"
              appStore={cell(appStore, (a) => a.name)}
              googlePlay={cell(googlePlay, (a) => a.name)}
            />
          )}
          {developersDiffer && (
            <Row
              label="Developer"
              appStore={cell(appStore, (a) => a.developer)}
              googlePlay={cell(googlePlay, (a) => a.developer)}
            />
          )}
          <Row
            label="Rating"
            appStore={cell(appStore, (a) => (
              <RatingStars rating={a.rating} ratingCount={a.ratingCount} />
            ))}
            googlePlay={cell(googlePlay, (a) => (
              <RatingStars rating={a.rating} ratingCount={a.ratingCount} />
            ))}
          />
          <Row
            label="Price"
            appStore={cell(appStore, (a) => a.price)}
            googlePlay={cell(googlePlay, (a) => a.price)}
          />
          <Row
            label="Category"
            appStore={cell(appStore, (a) => a.category)}
            googlePlay={cell(googlePlay, (a) => a.category)}
          />
          <Row
            label="Version"
            appStore={cell(appStore, (a) => a.version)}
            googlePlay={cell(googlePlay, (a) => a.version)}
          />
          <Row
            label="Size"
            appStore={cell(appStore, (a) => a.size || '—')}
            googlePlay={cell(googlePlay, (a) => a.size || '—')}
          />
          <Row
            label="Released"
            appStore={cell(appStore, (a) =>
              a.releasedAt ? formatDate(a.releasedAt) : '—',
            )}
            googlePlay={cell(googlePlay, (a) =>
              a.releasedAt ? formatDate(a.releasedAt) : '—',
            )}
          />
          <Row
            label="Updated"
            appStore={cell(appStore, (a) => formatDate(a.updatedAt))}
            googlePlay={cell(googlePlay, (a) => formatDate(a.updatedAt))}
          />
          <Row
            label="Age"
            appStore={cell(appStore, (a) => a.ageRating)}
            googlePlay={cell(googlePlay, (a) => a.ageRating)}
          />
          <Row
            label="App ID"
            appStore={cell(appStore, (a) => (
              <code className="text-xs">{a.id}</code>
            ))}
            googlePlay={cell(googlePlay, (a) => (
              <code className="text-xs">{a.id}</code>
            ))}
          />
          <Row
            label="Link"
            appStore={cell(appStore, (a) => (
              <a
                href={storeUrl(a)}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-accent hover:underline"
              >
                View in store ↗
              </a>
            ))}
            googlePlay={cell(googlePlay, (a) => (
              <a
                href={storeUrl(a)}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-accent hover:underline"
              >
                View in store ↗
              </a>
            ))}
          />
        </dl>
      </div>

      {/* Descriptions */}
      <div className="border-t border-zinc-100 px-6 py-5 dark:border-zinc-800">
        <h3 className="mb-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          About this app
        </h3>
        <div className="grid gap-6 sm:grid-cols-2">
          {stores.map((app) => (
            <DescriptionColumn key={app.store} app={app} />
          ))}
        </div>
      </div>

      {/* Screenshots per store (only stores that returned real image URLs) */}
      {stores.some((app) => app.screenshots.length > 0) && (
        <div className="space-y-5 border-t border-zinc-100 px-6 py-5 dark:border-zinc-800">
          {stores
            .filter((app) => app.screenshots.length > 0)
            .map((app) => (
              <div key={app.store}>
                <div className="mb-3">
                  <StoreBadge store={app.store} />
                </div>
                <ScreenshotCarousel screenshots={app.screenshots} />
              </div>
            ))}
        </div>
      )}
    </article>
  )
}
