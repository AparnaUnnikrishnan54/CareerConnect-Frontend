import { faBars, faBell, faLock, faSignOutAlt, faUser, faXmark } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useUserProfile } from '../../context/UserProfileContext'
import { logoutUser } from '../../utils/logout'
import { getMyNotificationsAPI } from '../../api/allApi/notificationAPI'


function UserHeader() {
    const [showDropdown, setShowDropdown] = useState(false)
    const [showMenu, setShowMenu] = useState(false)
    const { profile } = useUserProfile()
    const navigate = useNavigate()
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

    const getProfileImageURL = (image) => {
        if (!image) return ''

        return image.startsWith('http')
            ? image
            : `${import.meta.env.VITE_API_URL}${image}`
    }

    return (
        <nav className='bg-white border-b border-gray-200 sticky top-0 z-50'>
            <div className=' px-10 py-1 flex items-center justify-between'>
                {/* logo */}
                <Link to='/user-dashboard' className='flex items-center gap-2'>
                    <img src="/joblogo-removebg-preview.png" alt=""
                        style={{ height: '45px', width: '45px' }} />
                    <h1 className='text-lg md:text-xl  font-bold text-gray-900'>Career<span className='text-blue-600'>Connect</span></h1>
                </Link>

                {/* profile pic,nav links */}
                <div className='flex items-center gap-1 md:gap-7 lg:gap-15'>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-7">
                        <Link to="/user-dashboard/applications"
                            className="text-base text-gray-700 hover:text-blue-600">
                            Applied Jobs
                        </Link>

                        <Link to="/user-dashboard/saved-jobs"
                            className="text-base text-gray-700 hover:text-blue-600">
                            Saved Jobs
                        </Link>

                        <Link to="/user-dashboard/interviews"
                            className="text-base text-gray-700 hover:text-blue-600">
                            My Interviews
                        </Link>

                        <Link to="/user-dashboard/contact"
                            className="text-base text-gray-700 hover:text-blue-600">
                            Contact Us
                        </Link>

                        <Link to="/user-dashboard/notification"
                            className="text-base  text-gray-900 hover:text-blue-600">

                            <span className="relative mr-1">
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

                    {/* Mobile Menu */}
                    <div className="relative md:hidden">

                        <button
                            type="button"
                            onClick={() => setShowMenu(!showMenu)}
                            className="text-gray-700 hover:text-blue-600 text-xl px-3 py-2"
                        >
                            <FontAwesomeIcon icon={showMenu ? faXmark : faBars} />
                        </button>

                        {showMenu && (
                            <div className="absolute right-0 top-full mt-3 w-52 bg-white border border-gray-200 rounded-xl shadow-lg py-2 z-50">

                                <Link to="/user-dashboard/applications"
                                    onClick={() => setShowMenu(false)}
                                    className="block px-4 py-3 text-sm text-gray-700 hover:bg-blue-50">
                                    Applied Jobs
                                </Link>

                                <Link to="/user-dashboard/saved-jobs"
                                    onClick={() => setShowMenu(false)}
                                    className="block px-4 py-3 text-sm text-gray-700 hover:bg-blue-50">
                                    Saved Jobs
                                </Link>

                                <Link to="/user-dashboard/interviews"
                                    onClick={() => setShowMenu(false)}
                                    className="block px-4 py-3 text-sm text-gray-700 hover:bg-blue-50">
                                    My Interviews
                                </Link>

                                <Link to="/user-dashboard/contact"
                                    onClick={() => setShowMenu(false)}
                                    className="block px-4 py-3 text-sm text-gray-700 hover:bg-blue-50">
                                    Contact Us
                                </Link>

                                <Link to="/user-dashboard/notification"
                                    onClick={() => setShowMenu(false)}
                                    className="block px-4 py-3 text-sm text-gray-700 hover:bg-blue-50">

                                    <span className="relative mr-2">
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
                        )}
                    </div>

                    {/* profile dropdown */}
                    <div className='relative'>
                        <button
                            type="button"
                            onClick={() => setShowDropdown(!showDropdown)}
                            className="flex flex-col items-center justify-center gap-1 focus:outline-none"
                        >
                            {profile.profileImage ? (
                                <img
                                    src={getProfileImageURL(profile.profileImage)}
                                    alt="Profile"
                                    className="w-15 h-15 rounded-full object-cover border border-gray-200"
                                />
                            ) : (
                                <div >
                                    <img src="https://static.vecteezy.com/system/resources/previews/002/534/006/original/social-media-chatting-online-blank-profile-picture-head-and-body-icon-people-standing-icon-grey-background-free-vector.jpg" alt=""
                                        className="w-10 h-10 rounded-full  flex items-center justify-center  border border-gray-200" />
                                </div>
                            )}

                            {/* <span className="text-sm font-medium text-gray-900 max-w-24 truncate">
                                {profile.username || 'User'}
                            </span> */}
                        </button>


                        {/* dropdown */}
                        {
                            showDropdown && (
                                <div className='absolute right-0 mt-3 w-56 bg-white border border-gray-200 rounded-xl shadow-lg py-2 z-50'>

                                    {/* User Details */}
                                    <div className='px-4 py-3'>
                                        <p className='text-sm font-semibold text-gray-800'>
                                            {profile.username || 'User'}
                                        </p>

                                        <p className='text-xs text-gray-500 mt-1'>
                                            {profile.email || JSON.parse(sessionStorage.getItem('user') || '{}').email}
                                        </p>
                                    </div>

                                    <div className='border-t border-gray-100 my-1'></div>

                                    {/* My Profile */}
                                    <Link
                                        to='/user-dashboard/profile'
                                        onClick={() => setShowDropdown(false)}
                                        className='flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-100'
                                    >
                                        <FontAwesomeIcon icon={faUser} />
                                        My Profile
                                    </Link>

                                    {/* Change Password */}
                                    <Link
                                        to='/user-dashboard/change-password'
                                        onClick={() => setShowDropdown(false)}
                                        className='flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-100'
                                    >
                                        <FontAwesomeIcon icon={faLock} />
                                        Change Password
                                    </Link>

                                    <div className='border-t border-gray-100 my-1'></div>

                                    {/* Logout */}
                                    <button
                                        type='button'
                                        onClick={() => logoutUser(navigate)}
                                        className='w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-gray-100'
                                    >
                                        <FontAwesomeIcon icon={faSignOutAlt} />
                                        Logout
                                    </button>

                                </div>
                            )
                        }
                    </div>
                </div>





            </div>




        </nav>
    )
}

export default UserHeader