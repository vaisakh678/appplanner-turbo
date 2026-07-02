export function ScreenshotCarousel({ screenshots }: { screenshots: string[] }) {
  if (screenshots.length === 0) return null

  return (
    <div className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2">
      {screenshots.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={`Screenshot ${i + 1}`}
          loading="lazy"
          className="h-64 w-auto shrink-0 snap-start rounded-xl border border-zinc-200 object-cover dark:border-zinc-800"
        />
      ))}
    </div>
  )
}
