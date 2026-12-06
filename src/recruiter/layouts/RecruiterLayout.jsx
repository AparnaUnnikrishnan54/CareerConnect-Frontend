import React from 'react'
import RecruiterSidebar from '../components/RecruiterSidebar'
import { Outlet } from 'react-router-dom'
import RecruiterHeader from '../components/RecruiterHeader'
import { RecruiterProfileProvider } from '../../context/RecruiterProfileContext'

function RecruiterLayout() {
  return (
    <RecruiterProfileProvider>
      <div className='min-h-screen bg-gray-50'>
      <RecruiterHeader/>
        <div className=' bg-white border border-gray-200 rounded-2xl overflow-hidden flex flex-col md:flex-row '>
            <RecruiterSidebar/>
            <main className='flex-1 min-w-0 p-6'>
                <Outlet/>
            </main>
        </div>
    </div>
    </RecruiterProfileProvider>
  )
}

export default RecruiterLayout