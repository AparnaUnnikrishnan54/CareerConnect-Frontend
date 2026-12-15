import { faBell, faRightFromBracket } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyNotificationsAPI } from '../../api/allApi/notificationAPI'

function RecruiterHeader() {
    const [unreadCount, setUnreadCount] = useState(0)

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const response = await getMyNotificationsAPI()
                setUnreadCount(response.data.unreadCount)
            } catch (error) {
                console.error(error)
            }
        }

        fetchNotifications()
    }, [])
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
                        <Link to='/recruiter-dashboard/notifications' className="w-full flex items-center gap-3 px-4 py-3 mt-3 rounded-xl text-sm font-semibold text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition">
                            <span className="relative">
                                <FontAwesomeIcon icon={faBell} />
                                {unreadCount > 0 && (
                                    <span className="absolute -top-3 -right-3 min-w-5 h-5 px-1 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                                        {unreadCount}+
                                    </span>
                                )}
                            </span>
                            Notifications
                        </Link>
                    </div>

                    <div>
                        <Link to='/recruiter-dashboard/contact' className="w-full flex items-center gap-3 px-4 py-3 mt-3 rounded-xl text-base  text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition">
                            Contact Us
                        </Link>
                    </div>

                </div>
            </div>

        </nav>
    )
}

export default RecruiterHeader