import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="content-shell">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
        <section className="page-content">
          <Outlet />
        </section>
      </main>
    </div>
  )
}

export default DashboardLayout
