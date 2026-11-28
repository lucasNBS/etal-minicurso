import { CircleCheck } from 'lucide-react'

export function HomePage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-slate-50 px-6 text-slate-950">
      <div className="flex flex-col items-center gap-4 text-center">
        <CircleCheck aria-hidden="true" className="size-8 text-emerald-700" />
        <h1 className="text-4xl font-semibold tracking-tight">TaskLane</h1>
        <p className="text-slate-600">A base do frontend está pronta.</p>
      </div>
    </main>
  )
}
