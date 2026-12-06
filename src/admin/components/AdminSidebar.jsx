import {  faBriefcase, faBuilding, faGauge, faLock, faRightFromBracket, faUsers } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { logoutUser } from '../../utils/logout'

function AdminSidebar() {
  const navigate=useNavigate()
    const menuItems = [
        {
          name: 'Dashboard',
          path: '/admin-dashboard',
          icon: faGauge
        },
        {
          name: 'Manage Users',
          path: '/admin-dashboard/users',
          icon: faUsers
        },
        {
          name: 'Manage Recruiters',
          path: '/admin-dashboard/recruiters',
          icon: faBuilding
        },
        {
          name: 'Manage Jobs',
          path: '/admin-dashboard/alljobs',
          icon: faBriefcase
        }
      ]
  return (
    <aside className="w-full md:w-64 shrink-0 bg-white border-b md:border-b-0 md:border-r border-gray-200 p-5">

      {/* admin information */}
      <div className="flex items-center gap-3 p-3 mb-8">
        <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-bold">A</div>
       <h2 className="font-bold text-gray-900">Administrator</h2>
      </div>

      {/* Navigation */}
      <nav className="space-y-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-4 px-4 py-3 rounded-lg font-medium transition ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-50'
              }`
            }
          >
            <FontAwesomeIcon icon={item.icon} />
            {item.name}
          </NavLink>
        ))}
      </nav>


      {/* Logout */}
      <div className="mt-8 pt-5 border-t border-gray-100">
        
        <Link to='/admin-dashboard/change-password'
        className="flex items-center gap-4 px-4 py-3 text-gray-600 hover:text-green-600 transition"
        >
          <FontAwesomeIcon icon={faLock} />
          Change Password
        </Link>
        
        <button onClick={()=>logoutUser(navigate)}
          type="button"
          className="flex items-center gap-4 px-4 py-3 text-gray-600 hover:text-red-600 transition"
        >
          <FontAwesomeIcon icon={faRightFromBracket} />
          Logout
        </button>
      </div>

    </aside>
  )
}

export default AdminSidebar