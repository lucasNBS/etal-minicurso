import { lazy } from 'react'
import { Outlet, Route, Routes } from 'react-router'
import { AppLayout } from '@/app/layouts/AppLayout'

const DashboardPage = lazy(() =>
  import('@/features/task/pages/DashboardPage').then(({ DashboardPage }) => ({
    default: DashboardPage,
  })),
)

const TaskFormPage = lazy(() =>
  import('@/features/task/pages/TaskFormPage').then(({ TaskFormPage }) => ({
    default: TaskFormPage,
  })),
)

const EditTaskPage = lazy(() =>
  import('@/features/task/pages/EditTaskPage').then(({ EditTaskPage }) => ({
    default: EditTaskPage,
  })),
)

const NotFoundPage = lazy(() =>
  import('@/app/pages/NotFoundPage').then(({ NotFoundPage }) => ({
    default: NotFoundPage,
  })),
)

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route element={<Outlet />}>
          <Route index element={<DashboardPage />} />
          <Route path="tasks/new" element={<TaskFormPage />} />
          <Route path="tasks/:id/edit" element={<EditTaskPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
