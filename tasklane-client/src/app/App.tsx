import { Route, Routes } from 'react-router'
import { DashboardPage } from '../features/task/pages/DashboardPage'
import { EditTaskPage } from '../features/task/pages/EditTaskPage'
import { TaskFormPage } from '../features/task/pages/TaskFormPage'
import { AppLayout } from '../shared/layouts/AppLayout'

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="tasks/new" element={<TaskFormPage />} />
        <Route path="tasks/:id/edit" element={<EditTaskPage />} />
      </Route>
    </Routes>
  )
}
