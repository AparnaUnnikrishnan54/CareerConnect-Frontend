
import {
  faGauge,
  faBriefcase,
  faUsers,
  faBuilding,
  faLock,
  faCalendar,faRightFromBracket
} from '@fortawesome/free-solid-svg-icons'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useRecruiterProfile } from '../../context/RecruiterProfileContext'
import { logoutUser } from '../../utils/logout'

function RecruiterSidebar() {

  const {profile}=useRecruiterProfile()
  const navigate=useNavigate()

  const mainItems = [
    {
      name: 'Company Profile',
      path: '/recruiter-dashboard/company-profile',
      icon: faBuilding
    },
    {
      name: 'Dashboard',
      path: '/recruiter-dashboard',
      icon: faGauge,
      end: true
    }
  ]

  const jobItems = [
    {
      name: 'Job Postings',
      path: '/recruiter-dashboard/my-jobs',
      icon: faBriefcase
    },
    {
      name: 'Applicants',
      path: '/recruiter-dashboard/applicants',
      icon: faUsers
    },
    {
      name: 'Interviews',
      path: '/recruiter-dashboard/interview',
      icon: faCalendar
    }
  ]

  const accountItems=[
    {
    name: 'Change Password',
    path: '/recruiter-dashboard/change-password',
    icon: faLock
}]

  const renderMenuItems = (items) => (
    <div className="space-y-2">
      {items.map((item) => (
        <NavLink
          key={item.name}
          to={item.path}
          end={item.end}
          className={({ isActive }) =>
            `flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${isActive
              ? 'bg-blue-50 text-blue-700'
              : 'text-gray-600 hover:bg-gray-50 hover:text-blue-600'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-base ${isActive
                ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                : 'bg-gray-50 text-gray-500'
                }`}>
                <FontAwesomeIcon icon={item.icon} />
              </div>

              {item.name}
            </>
          )}
        </NavLink>
      ))}
    </div>
  )
const getLogoURL = (path) => {
    if (!path) return ''
    if (path.startsWith('http')) return path

    return `${import.meta.env.VITE_API_URL}${path}`
}

  return (
    <aside className="w-full  md:top-0 md:left-0 md:w-64 h-screen bg-white border-r border-gray-200 flex flex-col">

      
      <div className="px-3 pb-2  border-b border-gray-300 shrink-0">
        {/* Company information */}
<div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">

    <div className="w-14 h-14 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xl overflow-hidden shrink-0">
        {profile.companyLogo ? (
            <img
                src={getLogoURL(profile.companyLogo)}
                alt="Company Logo"
                className="w-full h-full object-contain"
            />
        ) : (
            profile.companyName
                ? profile.companyName.charAt(0).toUpperCase()
                : 'C'
        )}
    </div>

    <div className="min-w-0">
        <h3 className="text-base font-bold text-gray-900 truncate">
            {profile.companyName || 'Your Company'}
        </h3>

        <p className="text-sm text-gray-600 truncate">
            {profile.username || 'Recruiter'}
        </p>
    </div>

</div>
      </div>

      {/* Main navigation */}
      <nav className="flex-1 p-5 space-y-7 overflow-y-auto">

        <div>
          <p className="text-xs font-bold tracking-wider text-gray-400 uppercase mb-4 px-3">
            Main
          </p>
          {renderMenuItems(mainItems)}
        </div>

        <div>
          <p className="text-xs font-bold tracking-wider text-gray-400 uppercase mb-4 px-3">
            JOBS & RECRUITMENT
          </p>
          {renderMenuItems(jobItems)}
        </div>

        <div>
    <p className="text-xs font-bold tracking-wider text-gray-400 uppercase mb-4 px-3">
        ACCOUNT SETTINGS
    </p>

    {renderMenuItems(accountItems)}

    {/* Logout */}
    <button onClick={()=>logoutUser(navigate)}
        type="button"
        className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-semibold text-gray-600 hover:bg-red-50 hover:text-red-600 transition-all"
    >
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-base bg-gray-50 text-gray-500">
            <FontAwesomeIcon icon={faRightFromBracket} />
        </div>

        Logout
    </button>
</div>

      </nav>
      
    </aside>
  )
}

export default RecruiterSidebar
