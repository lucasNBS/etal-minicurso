import { Button } from '@/shared/components/Button'

export function NotFoundPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#f3f6fd] px-4 py-16 text-[#0b1230]">
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <p className="text-lg font-bold text-[#075de6]">404</p>
        <h1 className="text-2xl font-bold">Página não encontrada</h1>
        <p className="text-[#4a587b]">
          O endereço que você tentou acessar não corresponde a uma página do
          Tasklane.
        </p>
        <Button to="/" className="mt-2">
          Voltar para a lista de tarefas
        </Button>
      </div>
    </main>
  )
}
