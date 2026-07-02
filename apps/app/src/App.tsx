import { AppLookup } from './features/app-lookup/AppLookup'

function App() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl px-4 py-10 sm:py-16">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          App Planner
        </h1>
        <p className="mt-2 text-zinc-500">
          Paste an App Store or Google Play link to compare the app across both
          stores side by side.
        </p>
      </header>

      <AppLookup />
    </main>
  )
}

export default App
