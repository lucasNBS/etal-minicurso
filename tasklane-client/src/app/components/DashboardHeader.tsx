import { Check } from 'lucide-react'

export function DashboardHeader() {
  return (
    <header className="mb-7 text-center min-[36rem]:mb-[3.35rem]">
      <h1 className="flex items-center justify-center gap-[clamp(0.75rem,1.5vw,1.15rem)] text-[length:clamp(2.35rem,4vw,3.6rem)] leading-[1.05] font-[750] tracking-[-0.045em]">
        <span
          className="grid size-[1.08em] place-items-center rounded-[0.29em] bg-linear-[145deg,#4b91ff,#337df3] text-white"
          aria-hidden="true"
        >
          <Check className="size-[0.69em] stroke-[2.5]" />
        </span>
        <span>
          Task<span className="text-[#075fe8]">Lane</span>
        </span>
      </h1>
      <p className="mt-[0.85rem] text-[length:clamp(1.05rem,1.8vw,1.5rem)] text-[#4a587b]">
        Organize suas tarefas com simplicidade
      </p>
    </header>
  )
}
