import React from 'react'
import { Outlet } from 'react-router-dom'
import UserHeader from '../components/UserHeader'
import { UserProfileProvider } from '../../context/UserProfileContext'
function DashboardLayout() {
  return (
    <UserProfileProvider>
        <div>
            <UserHeader/>
            <main className='px-5 py-2 min-h-screen'>
                <Outlet/>
            </main>
        </div>
    </UserProfileProvider>
  )
}

export default DashboardLayout