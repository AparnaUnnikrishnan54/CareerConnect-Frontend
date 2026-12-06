import { faBell, faRightFromBracket } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React from 'react'
import { Link } from 'react-router-dom'

function RecruiterHeader() {
    return (
        <nav className='bg-white border-b border-gray-200 sticky top-0 z-50'>
            <div className=' px-3 py-1 flex items-center justify-between'>
                {/* logo */}
                <Link to='/recruiter-dashboard' className='flex items-center gap-2'>
                    <img src="/joblogo-removebg-preview.png" alt=""
                        style={{ height: '45px', width: '45px' }} />
                    <h1 className='text-xl md:text-2xl font-bold text-gray-900'>Career<span className='text-blue-600'>Connect</span></h1>
                </Link>


                <div className='flex flex-row items-center justify-center gap-5'>

                    <div>
                        {/* <Link to='/notification' className="w-full flex items-center gap-3 px-4 py-3 mt-3 rounded-xl text-sm font-semibold text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition">
                            <FontAwesomeIcon icon={faBell} />Notifications
                        </Link> */}
                        <Link to='/recruiter-dashboard/contact' className="w-full flex items-center gap-3 px-4 py-3 mt-3 rounded-xl text-base  text-gray-600  hover:text-blue-600 transition">
                           Contact Us
                        </Link>
                    </div>


{/* Logout */}
                    {/* <div>
                        
                        <button
                            type="button"
                            className="w-full flex items-center gap-3 px-4 py-3 mt-3 rounded-xl text-base font-semibold text-gray-600 hover:bg-red-50 hover:text-red-600 transition"
                        >
                            <FontAwesomeIcon icon={faRightFromBracket} />
                            Logout
                        </button>
                    </div> */}

                </div>
            </div>

        </nav>
    )
}

export default RecruiterHeader