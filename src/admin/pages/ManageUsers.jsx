import { faBan, faSearch, faXmark, faRotate } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { getAllUsersAPI, reactivateUserAPI, suspendUserAPI } from '../../api/allApi/adminAPI'


function ManageUsers() {
  //all users from backend
  const [users, setUsers] = useState([])
  //search input
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [loading, setLoading] = useState(true)
  // Stores the ID of the user currently being updated
  const [actionLoadingId, setActionLoadingId] = useState(null)
  // Stores the user selected for the details modal
  const [selectedUser, setSelectedUser] = useState(null)



  // Fetch users from backend
  const fetchUsers = async () => {
    try {
      setLoading(true)

      const response = await getAllUsersAPI(selectedStatus)

      setUsers(response.data.users || [])

    } catch (error) {
      console.error('Fetch users error:', error)
      toast.error(error.response?.data?.message || 'Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }
  // Fetch users whenever the selected filter changes
  useEffect(() => {
    fetchUsers()
  }, [selectedStatus])
  const handleSuspend = async (userId) => {
    try {
      setActionLoadingId(userId)

      const response = await suspendUserAPI(userId)

      toast.success(response.data.message)

      // Update user status in the table
      setUsers(prevUsers =>
        prevUsers.map(user =>
          user._id === userId
            ? { ...user, accountStatus: 'suspended' }
            : user
        )
      )

      // Update selected user if modal is open
      setSelectedUser(prev =>
        prev?._id === userId
          ? { ...prev, accountStatus: 'suspended' }
          : prev
      )

    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to suspend user')
    } finally {
      setActionLoadingId(null)
    }
  }
  //reactivate
  const handleReactivate = async (userId) => {
    try {
      setActionLoadingId(userId)

      const response = await reactivateUserAPI(userId)

      toast.success(response.data.message)

      // Update user status in the table
      setUsers(prevUsers =>
        prevUsers.map(user =>
          user._id === userId
            ? { ...user, accountStatus: 'active' }
            : user
        )
      )

      // Update selected user if modal is open
      setSelectedUser(prev =>
        prev?._id === userId
          ? { ...prev, accountStatus: 'active' }
          : prev
      )

    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reactivate user')
    } finally {
      setActionLoadingId(null)
    }
  }

  // Filter users based on search input
  const filteredUsers = users.filter(user => {
    const search = searchTerm.toLowerCase()

    return (
      user.username?.toLowerCase().includes(search) ||
      user.email?.toLowerCase().includes(search)
    )
  })
  const formatDate = (date) => {
    if (!date) return 'N/A'

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  useEffect(() => {
    if (selectedUser) {
      console.log('Profile Image:', selectedUser.profileImage)
    }
  }, [selectedUser])

  return (
    <div className="space-y-6">

      {/* Heading */}
      <div className="text-gray-900 font-bold text-2xl md:text-3xl">
        <h1>Manage Users</h1>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between p-5 border-b border-gray-200">


          <div className="flex flex-col md:flex-row gap-3">

            {/* Search */}
            <div className="relative w-full md:w-[550px]">
              <FontAwesomeIcon
                icon={faSearch}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              />
            </div>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full md:w-[200px] border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All Users</option>
              <option value="suspended">Suspended</option>
            </select>

          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead className="bg-gray-50 text-sm text-gray-600">
              <tr>
                <th className="px-5 py-4 font-semibold">User Name</th>
                <th className="px-5 py-4 font-semibold">Email</th>
                <th className="px-5 py-4 font-semibold">Joined Date</th>
                <th className="px-5 py-4 font-semibold">Status</th>

              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {loading ? (

                <tr>
                  <td colSpan="5" className="px-5 py-12 text-center text-gray-500">
                    Loading users...
                  </td>
                </tr>

              ) : filteredUsers.length === 0 ? (

                <tr>
                  <td colSpan="5" className="px-5 py-12 text-center text-gray-500">
                    No users found
                  </td>
                </tr>

              ) : (

                filteredUsers.map(user => (

                  <tr
                    key={user._id}
                    onClick={() => setSelectedUser(user)}
                    className="hover:bg-blue-50 cursor-pointer transition-colors"
                    title="Click to view user details"
                  >

                    {/* Username */}
                    <td className="px-5 py-4 font-medium text-gray-900 whitespace-nowrap">
                      {user.username}
                    </td>

                    {/* Email */}
                    <td className="px-5 py-4 text-gray-600 whitespace-nowrap">
                      {user.email}
                    </td>

                    {/* Joined Date */}
                    <td className="px-5 py-4 text-gray-600 whitespace-nowrap">
                      {formatDate(user.createdAt)}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${(user.accountStatus || 'active') === 'active'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                          }`}
                      >
                        {(user.accountStatus || 'active') === 'active'
                          ? 'Active'
                          : 'Suspended'}
                      </span>
                    </td>

                    {/* Actions */}
                    {/* <td className="px-5 py-4">
                      <div className="flex items-center justify-center">

                        {(user.accountStatus || 'active') === 'active' ? (

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleSuspend(user._id)
                            }}
                            disabled={actionLoadingId === user._id}
                            className="text-red-600 hover:text-red-800 font-medium text-sm disabled:opacity-50"
                          >
                            {actionLoadingId === user._id
                              ? 'Please wait...'
                              : 'Suspend'}
                          </button>

                        ) : (

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleReactivate(user._id)
                            }}
                            disabled={actionLoadingId === user._id}
                            className="text-green-600 hover:text-green-800 font-medium text-sm disabled:opacity-50"
                          >
                            {actionLoadingId === user._id
                              ? 'Please wait...'
                              : 'Reactivate'}
                          </button>

                        )}

                      </div>
                    </td> */}

                  </tr>

                ))

              )}

            </tbody>

          </table>
        </div>
      </div>



      {/* User Details Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedUser(null)}
        >

          {/* Modal Content */}
          <div
            className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-200">

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  User Details
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="text-gray-500 hover:text-gray-800 text-xl"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>

            </div>

            {/* Profile Information */}
            <div className="p-6 space-y-6">

              {/* User Basic Details */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">

                <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden shrink-0">

                  {selectedUser.profileImage ? (

                    <img
                      src={`${import.meta.env.VITE_API_URL}${selectedUser.profileImage}`}
                      alt={selectedUser.username}
                      className="w-full h-full object-cover"
                    />

                  ) : (

                    <span className="text-2xl font-bold text-blue-600">
                      {selectedUser.username?.charAt(0).toUpperCase()}
                    </span>

                  )}

                </div>

                <div className="text-center sm:text-left">

                  <h3 className="text-xl font-bold text-gray-900">
                    {selectedUser.username}
                  </h3>

                  <p className="text-gray-500 text-sm mt-1">
                    {selectedUser.email}
                  </p>

                  <span
                    className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${(selectedUser.accountStatus || 'active') === 'active'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                      }`}
                  >
                    {(selectedUser.accountStatus || 'active') === 'active'
                      ? 'Active'
                      : 'Suspended'}
                  </span>

                </div>

              </div>

              <hr className="border-gray-200" />

              {/* Personal Information */}
              <div>

                <h3 className="font-bold text-gray-900 mb-4">
                  Personal Information
                </h3>




                <div>
                  <p className="text-sm text-gray-500 mb-1">
                    Username : <span className="text-base font-medium text-gray-800">{selectedUser.username || 'N/A'}</span>
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">
                    Email Address : <span className="text-base font-medium text-gray-800">{selectedUser.email || 'N/A'}</span>
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500 mb-1">
                    Phone Number : <span className="text-base font-medium text-gray-800">{selectedUser.phone || 'N/A'}</span>
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">
                    Account Type : <span className="text-base font-medium text-gray-800">Job Seeker</span>
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500 mb-1">
                    Joined Date : <span className="text-base font-medium text-gray-800">{formatDate(selectedUser.createdAt)}</span>
                  </p>
                </div>


              </div>

            </div>

            {/* Modal Footer */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 p-5 border-t border-gray-200">

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="px-5 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
              >
                Close
              </button>

              {(selectedUser.accountStatus || 'active') === 'active' ? (

                <button
                  type="button"
                  onClick={() => handleSuspend(selectedUser._id)}
                  disabled={actionLoadingId === selectedUser._id}
                  className="px-5 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 font-medium disabled:opacity-50"
                >
                  {actionLoadingId === selectedUser._id
                    ? 'Please wait...'
                    : 'Suspend User'}
                </button>

              ) : (

                <button
                  type="button"
                  onClick={() => handleReactivate(selectedUser._id)}
                  disabled={actionLoadingId === selectedUser._id}
                  className="px-5 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 font-medium disabled:opacity-50"
                >
                  {actionLoadingId === selectedUser._id
                    ? 'Please wait...'
                    : 'Reactivate User'}
                </button>

              )}

            </div>

          </div>

        </div>
      )}

    </div>
  )
}

export default ManageUsers