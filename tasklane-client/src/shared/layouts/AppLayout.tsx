import { Outlet } from 'react-router'
import { DashboardHeader } from '../../app/components/DashboardHeader'

export function AppLayout() {
  return (
    <div className="min-h-dvh bg-[#f3f6fd] px-[clamp(1rem,3vw,2.75rem)] pt-9 pb-22 text-[#0b1230]">
      <div className="mx-auto max-w-[96rem]">
        <DashboardHeader />
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
