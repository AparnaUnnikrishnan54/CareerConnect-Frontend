
import React, { useEffect, useState } from 'react'
import { faBuilding, faCheck, faEnvelope, faGlobe, faIndustry, faLocationDot, faSearch, faUsers, faXmark } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { toast } from 'react-toastify'

import {
  getAllRecruitersAPI,
  verifyRecruiterAPI,
  rejectRecruiterAPI,
  suspendRecruiterAPI,
  reactivateRecruiterAPI
} from '../../api/allApi/adminAPI'

function ManageRecruiters() {

  const [recruiters, setRecruiters] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [loading, setLoading] = useState(true)
  const [actionLoadingId, setActionLoadingId] = useState(null)
  const [selectedRecruiter, setSelectedRecruiter] = useState(null)
  // Fetch recruiters based on selected status
  const fetchRecruiters = async () => {
    try {
      setLoading(true)

      const response = await getAllRecruitersAPI(selectedStatus)

      setRecruiters(response.data.recruiters || [])

    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to fetch recruiters'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRecruiters()
  }, [selectedStatus])

  // Verify recruiter
  const handleVerify = async (recruiterId) => {
    try {
      setActionLoadingId(recruiterId)

      const response = await verifyRecruiterAPI(recruiterId)

      toast.success(response.data.message || 'Recruiter verified successfully')

      // Update recruiter status locally
      setRecruiters(prev =>
        prev.map(rec =>
          rec._id === recruiterId
            ? { ...rec, recruiterStatus: 'verified' }
            : rec
        )
      )

    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to verify recruiter'
      )
    } finally {
      setActionLoadingId(null)
    }
  }

  // Reject recruiter
  const handleReject = async (recruiterId) => {

    const confirmReject = window.confirm(
      'Are you sure you want to reject this recruiter?'
    )

    if (!confirmReject) return

    try {
      setActionLoadingId(recruiterId)

      const response = await rejectRecruiterAPI(recruiterId)

      toast.success(response.data.message || 'Recruiter rejected successfully')

      // Update recruiter status locally
      setRecruiters(prev =>
        prev.map(rec =>
          rec._id === recruiterId
            ? { ...rec, recruiterStatus: 'rejected' }
            : rec
        )
      )

    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to reject recruiter'
      )
    } finally {
      setActionLoadingId(null)
    }
  }

  //Suspend recruiters
  const handleSuspend = async (recruiterId) => {
    if (!window.confirm('Are you sure you want to suspend this recruiter?')) return
    try {
      setActionLoadingId(recruiterId)
      const response = await suspendRecruiterAPI(recruiterId)
      toast.success(response.data.message || 'Recruiter suspended successfully')
      setRecruiters(prev =>
        prev.map(rec =>
          rec._id === recruiterId
            ? { ...rec, recruiterStatus: 'suspended' }
            : rec
        )
      )
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to suspend recruiter')
    } finally {
      setActionLoadingId(null)
    }
  }

  // Reactivate recruiter
  const handleReactivate = async (recruiterId) => {
    if (!window.confirm('Are you sure you want to reactivate this recruiter?')) return

    try {
      setActionLoadingId(recruiterId)

      const response = await reactivateRecruiterAPI(recruiterId)

      toast.success(response.data.message || 'Recruiter reactivated successfully')

      setRecruiters(prev =>
        prev.map(rec =>
          rec._id === recruiterId
            ? { ...rec, recruiterStatus: 'verified' }
            : rec
        )
      )
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reactivate recruiter')
    } finally {
      setActionLoadingId(null)
    }
  }
  // Search recruiters
  const filteredRecruiters = recruiters.filter(rec => {
    const search = searchTerm.toLowerCase()

    return (
      rec.companyName?.toLowerCase().includes(search) ||
      rec.username?.toLowerCase().includes(search) ||
      rec.email?.toLowerCase().includes(search)
    )
  })

  // Format registration date
  const formatDate = (date) => {
    if (!date) return 'N/A'

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  // Status badge styling
  const getStatusStyle = (status) => {
    switch (status) {
      case 'verified':
        return 'bg-green-100 text-green-700'

      case 'pending':
        return 'bg-yellow-100 text-yellow-700'

      case 'rejected':
        return 'bg-red-100 text-red-700'

      case 'suspended':
        return 'bg-gray-200 text-gray-700'

      default:
        return 'bg-gray-100 text-gray-600'
    }
  }

  useEffect(()=>{
    if(selectedRecruiter){
      const updatedRecruiter=recruiters.find(rec=>rec._id===selectedRecruiter._id)
      if(updatedRecruiter){
        setSelectedRecruiter(updatedRecruiter)
      }
    }
  },[recruiters])

  return (
    <div className="space-y-6">

      {/* Heading */}
      <div className='text-gray-900 font-bold text-2xl md:text-3xl'>
        <h1>Manage Recruiters</h1>
      </div>

      {/* Recruiters table */}
      <div className='bg-white border border-gray-200 rounded-xl overflow-hidden'>

        {/* Search and filters */}
        <div className='p-5 border-b border-gray-200 space-y-4'>

          {/* Status filters */}
          <div className='flex flex-wrap gap-2'>

            {[
              { label: 'All Recruiters', value: 'all' },
              { label: 'Pending', value: 'pending' },
              { label: 'Verified', value: 'verified' },
              { label: 'Rejected', value: 'rejected' },
              { label: 'Suspended', value: 'suspended' }
            ].map((item) => (

              <button
                key={item.value}
                type='button'
                onClick={() => setSelectedStatus(item.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${selectedStatus === item.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
              >
                {item.label}
              </button>

            ))}

          </div>

          {/* Search */}
          <div className='relative'>

            <FontAwesomeIcon
              icon={faSearch}
              className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder='Search by company, recruiter or email...'
              className='w-full md:w-96 border border-gray-300 rounded-lg pl-9 pr-3 py-2 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500'
            />

          </div>

        </div>

        {/* Table */}
        <div className="overflow-x-auto">

          <table className='w-full text-left'>

            <thead className='bg-gray-50 text-sm text-gray-600'>
              <tr>
                <th className='px-5 py-4 font-semibold'>Company Name</th>
                <th className='px-5 py-4 font-semibold'>Recruiter Name</th>
                <th className='px-5 py-4 font-semibold'>Recruiter Email</th>
                <th className='px-5 py-4 font-semibold'>Joined Date</th>
                <th className='px-5 py-4 font-semibold'>Status</th>
                <th className='px-5 py-4 font-semibold text-center'>Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {/* Loading */}
              {loading && (
                <tr>
                  <td colSpan={6} className='px-5 py-16 text-center text-gray-500'>
                    Loading recruiters...
                  </td>
                </tr>
              )}

              {/* Recruiter records */}
              {!loading && filteredRecruiters.map((rec) => (

                <tr key={rec._id} onClick={() => setSelectedRecruiter(rec)} className="hover:bg-gray-50">

                  <td className='px-5 py-4 font-medium text-gray-900 whitespace-nowrap'>
                    {rec.companyName || 'Not provided'}
                  </td>

                  <td className='px-5 py-4 text-gray-600 whitespace-nowrap'>
                    {rec.username}
                  </td>

                  <td className='px-5 py-4 text-gray-600 whitespace-nowrap'>
                    {rec.email}
                  </td>

                  <td className='px-5 py-4 text-gray-600 whitespace-nowrap'>
                    {formatDate(rec.createdAt)}
                  </td>

                  <td className='px-5 py-4'>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusStyle(rec.recruiterStatus)}`}>
                      {rec.recruiterStatus}
                    </span>
                  </td>

                  <td className='px-5 py-4'>
                    <div className="flex items-center justify-center gap-3">

                      {rec.recruiterStatus === 'pending' && (
                        <>
                          <button
                            type='button'
                            onClick={(e) => {
                              e.stopPropagation()
                              handleVerify(rec._id)
                            }}
                            disabled={actionLoadingId === rec._id}
                            className='px-3 py-2 rounded-lg text-sm font-medium bg-green-100 text-green-700 hover:bg-green-200 disabled:opacity-50'
                          >
                            <FontAwesomeIcon icon={faCheck} className='mr-1' />
                            Verify
                          </button>

                          <button
                            type='button'
                            onClick={(e) => {
                              e.stopPropagation()
                              handleReject(rec._id)
                            }}
                            disabled={actionLoadingId === rec._id}
                            className='px-3 py-2 rounded-lg text-sm font-medium bg-red-100 text-red-700 hover:bg-red-200 disabled:opacity-50'
                          >
                            <FontAwesomeIcon icon={faXmark} className='mr-1' />
                            Reject
                          </button>
                        </>
                      )}

                      {rec.recruiterStatus === 'verified' && (
                        <button onClick={(e) => {
                          e.stopPropagation()
                          handleSuspend(rec._id)
                        }}
                          disabled={actionLoadingId === rec._id}
                          className="text-red-600 hover:text-red-800 font-medium text-sm disabled:opacity-50"

                        >
                          {actionLoadingId === rec._id ? 'Please wait...' : 'Suspend'}
                        </button>
                      )}

                      {rec.recruiterStatus === 'suspended' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleReactivate(rec._id)
                          }}
                          disabled={actionLoadingId === rec._id}
                          className="text-green-600 hover:text-green-800 font-medium text-sm disabled:opacity-50"
                        >
                          {actionLoadingId === rec._id ? 'Please wait...' : 'Reactivate'}
                        </button>
                      )}

                      {rec.recruiterStatus === 'rejected' && (
                        <span className="text-gray-400 text-sm">No actions available</span>
                      )}

                    </div>
                  </td>

                </tr>
              ))}

              {/* Empty state */}
              {!loading && filteredRecruiters.length === 0 && (
                <tr>
                  <td colSpan={6} className='px-5 py-16 text-center'>

                    <h3 className='font-semibold text-gray-900'>
                      {searchTerm
                        ? 'No matching recruiters found'
                        : 'No recruiters found'}
                    </h3>

                    <p className='text-sm text-gray-500 mt-1'>
                      Try changing the status filter or search term.
                    </p>

                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>
      </div>
    
    {/* Recruiter Details Modal */}
      {selectedRecruiter && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedRecruiter(null)}
        >
          <div
            className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex justify-between items-center p-5 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Recruiter Details
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRecruiter(null)}
                className="text-gray-500 hover:text-gray-800 p-2"
              >
                <FontAwesomeIcon icon={faXmark} size="lg" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">

              {/* Recruiter Information */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">
                  Recruiter Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  <div>
                    <p className="text-xs text-gray-500 mb-1">
                      Recruiter Name
                    </p>
                    <p className="font-medium text-gray-800">
                      {selectedRecruiter.username || 'Not provided'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 mb-1">
                      Work Email
                    </p>
                    <p className="font-medium text-gray-800 break-all">
                      {selectedRecruiter.email || 'Not provided'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 mb-1">
                      Registered On
                    </p>
                    <p className="font-medium text-gray-800">
                      {formatDate(selectedRecruiter.createdAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 mb-1">
                      Account Status
                    </p>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusStyle(selectedRecruiter.recruiterStatus)}`}>
                      {selectedRecruiter.recruiterStatus}
                    </span>
                  </div>

                </div>
              </div>

              <hr className="border-gray-200" />

              {/* Company Information */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">
                  Company Information
                </h3>

                <div className="space-y-4">


                  {/* company name */}
                  <div>
                      <p className="text-xs text-gray-500">Company Name</p>
                      <p className="font-medium text-gray-800">
                        {selectedRecruiter.companyName || 'Not provided'}
                      </p>
                    </div>

                    {/* website */}
                  <div>
                      <p className="text-xs text-gray-500">Website</p>
                      {selectedRecruiter.website ? (
                        <a
                          href={selectedRecruiter.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline break-all"
                        >
                          {selectedRecruiter.website}
                        </a>
                      ) : (
                        <p className="font-medium text-gray-800">
                          Not provided
                        </p>
                      )}
                    </div>

                  

                    <div>
                        <p className="text-xs text-gray-500">
                          Company Location
                        </p>
                        <p className="font-medium text-gray-800">
                          {selectedRecruiter.companyLocation || 'Not provided'}
                        </p>
                      </div>

                     <div>
                        <p className="text-xs text-gray-500">Industry</p>
                        <p className="font-medium text-gray-800">
                          {selectedRecruiter.industry || 'Not provided'}
                        </p>
                      </div>

                   <div>
                        <p className="text-xs text-gray-500">Company Size</p>
                        <p className="font-medium text-gray-800">
                          {selectedRecruiter.companySize
                            ? `${selectedRecruiter.companySize} employees`
                            : 'Not provided'}
                        </p>
                      </div>



                  <div>
                    <p className="text-xs text-gray-500 mb-1">
                      Company Description
                    </p>
                    <p className="text-sm text-gray-700 leading-relaxed ">
                      {selectedRecruiter.companyDescription || 'Not provided'}
                    </p>
                  </div>

                </div>
              </div>

            </div>

            {/* Modal Footer - Admin Actions */}
            <div className="p-5 border-t border-gray-200 flex flex-wrap justify-end gap-3">

              {selectedRecruiter.recruiterStatus === 'pending' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleReject(selectedRecruiter._id)}
                    disabled={actionLoadingId === selectedRecruiter._id}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    Reject
                  </button>

                  <button
                    type="button"
                    onClick={() => handleVerify(selectedRecruiter._id)}
                    disabled={actionLoadingId === selectedRecruiter._id}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    Verify Recruiter
                  </button>
                </>
              )}

              {selectedRecruiter.recruiterStatus === 'verified' && (
                <button
                  type="button"
                  onClick={() => handleSuspend(selectedRecruiter._id)}
                  disabled={actionLoadingId === selectedRecruiter._id}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                >
                  Suspend Recruiter
                </button>
              )}

              {selectedRecruiter.recruiterStatus === 'suspended' && (
                <button
                  type="button"
                  onClick={() => handleReactivate(selectedRecruiter._id)}
                  disabled={actionLoadingId === selectedRecruiter._id}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                >
                  Reactivate Recruiter
                </button>
              )}

              <button
                type="button"
                onClick={() => setSelectedRecruiter(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>

            </div>
          </div>
        </div>
      )}
    
    </div>
  )
}

export default ManageRecruiters
