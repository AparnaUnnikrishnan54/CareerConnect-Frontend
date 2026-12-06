
import React from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { Outlet } from 'react-router-dom'
import AdminHeader from '../components/AdminHeader'

function AdminLayout() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col p-3">

      {/* Admin Header */}
      <AdminHeader />

      {/* Main Dashboard Layout */}
      <div className="flex flex-1 flex-col md:flex-row bg-white border border-gray-200 rounded-2xl min-h-0">

        {/* Sidebar */}
        <aside className="w-full md:w-64 md:shrink-0 border-b md:border-b-0 md:border-r border-gray-200">
          <AdminSidebar />
        </aside>

        {/* Page Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-x-auto">
          <Outlet />
        </main>

      </div>

    </div>
  )
}

export default AdminLayout
