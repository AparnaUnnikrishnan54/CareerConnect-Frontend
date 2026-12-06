import React from 'react'
import { Link } from 'react-router-dom'


function AdminHeader() {
  return (
    <nav className='bg-white border-b border-gray-200 sticky top-0 z-50'>
        <div className=' px-10 py-2 flex items-center justify-between'>
            {/* logo */}
            <Link to='/admin-dashboard' className='flex items-center gap-2'>
                <img src="/joblogo-removebg-preview.png" alt="" 
                style={{height:'45px' , width:'45px' }}/>
                <h1 className='text-xl md:text-2xl font-bold text-gray-900'>Career<span className='text-blue-600'>Connect</span></h1>
            </Link>

        </div>   
        
    </nav>
  )
}

export default AdminHeader