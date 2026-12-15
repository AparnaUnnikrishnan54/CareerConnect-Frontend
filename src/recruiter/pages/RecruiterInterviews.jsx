import React, { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCalendarCheck,
  faClock,
  faUser,
  faBriefcase,
  faVideo,
  faLocationDot,
  faEye,
  faPenToSquare,
  faBan,
  faCheck,
  faXmark
} from '@fortawesome/free-solid-svg-icons'

import {
  getRecruiterInterviewsAPI,
  rescheduleInterviewAPI,
  cancelInterviewAPI,
  completeInterviewAPI
} from '../../api/allApi/interviewAPI'

import { toast } from 'react-toastify'
import { useSearchParams } from 'react-router-dom'

function RecruiterInterviews() {

  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')
  const [selectedInterview, setSelectedInterview] = useState(null)
  const [modalType, setModalType] = useState('')

  const [interviewData, setInterviewData] = useState({
    date: '',
    time: '',
    interviewMode: 'Online',
    meetingLink: '',
    location: '',
    notes: ''
  })

  const [saving, setSaving] = useState(false)

  const [searchParams] = useSearchParams()
  const interviewIdFromURL = searchParams.get('interviewId')


  // Fetch recruiter interviews
  const fetchInterviews = async () => {
    try {
      setLoading(true)

      const response = await getRecruiterInterviewsAPI()
      const result = response.data || response

      setInterviews(result.interviews || [])

    } catch (error) {
      console.error(error)
      toast.error(
        error.response?.data?.message || 'Failed to fetch interviews'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInterviews()
  }, [])


  // Scroll to the interview opened from a notification
  useEffect(() => {
    if (!interviewIdFromURL || interviews.length === 0) return

    const targetInterview = interviews.find(
      interview => interview._id === interviewIdFromURL
    )

    if (targetInterview) {
      document.getElementById(`interview-${interviewIdFromURL}`)
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        })
    }
  }, [interviews, interviewIdFromURL])

  // Filter interviews based on status
  const filteredInterviews = interviews.filter(interview => {
    if (filter === 'All') return true
    return interview.status === filter
  })

  // Format date
  const formatDate = date => {
    if (!date) return 'Not available'

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  // Format time
  const formatTime = date => {
    if (!date) return 'Not available'

    return new Date(date).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }

  // Status badge styling
  const getStatusStyle = status => {
    switch (status) {
      case 'Scheduled':
        return 'bg-blue-100 text-blue-700'
      case 'Completed':
        return 'bg-green-100 text-green-700'
      case 'Cancelled':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  // Open interview details
  const handleViewInterview = interview => {
    setSelectedInterview(interview)
    setModalType('view')
  }

  // Open reschedule modal
  const handleOpenReschedule = interview => {
    const date = new Date(interview.scheduledAt)

    setSelectedInterview(interview)

    setInterviewData({
      date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      time: `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
      interviewMode: interview.interviewMode,
      meetingLink: interview.meetingLink || '',
      location: interview.location || '',
      notes: interview.notes || ''
    })

    setModalType('reschedule')
  }

  // Reschedule interview
  const handleReschedule = async e => {
    e.preventDefault()

    try {
      setSaving(true)

      const localDateTime = new Date(
        `${interviewData.date}T${interviewData.time}:00`
      )

      if (
        !interviewData.date ||
        !interviewData.time ||
        isNaN(localDateTime.getTime()) ||
        localDateTime <= new Date()
      ) {
        toast.error('Please select a valid future date and time')
        return
      }

      if (
        interviewData.interviewMode === 'Online' &&
        !interviewData.meetingLink.trim()
      ) {
        toast.error('Meeting link is required')
        return
      }

      if (
        interviewData.interviewMode === 'In-person' &&
        !interviewData.location.trim()
      ) {
        toast.error('Interview location is required')
        return
      }

      const data = {
        scheduledAt: localDateTime.toISOString(),
        interviewMode: interviewData.interviewMode,
        meetingLink:
          interviewData.interviewMode === 'Online'
            ? interviewData.meetingLink.trim()
            : '',
        location:
          interviewData.interviewMode === 'In-person'
            ? interviewData.location.trim()
            : '',
        notes: interviewData.notes.trim()
      }

      await rescheduleInterviewAPI(selectedInterview._id, data)

      toast.success('Interview rescheduled successfully')
      setModalType('')
      setSelectedInterview(null)

      await fetchInterviews()

    } catch (error) {
      console.error(error)
      toast.error(
        error.response?.data?.message || 'Failed to reschedule interview'
      )
    } finally {
      setSaving(false)
    }
  }

  // Cancel interview
  const handleCancelInterview = async interviewId => {
    if (!window.confirm('Are you sure you want to cancel this interview?')) {
      return
    }

    try {
      await cancelInterviewAPI(interviewId)

      toast.success('Interview cancelled successfully')
      await fetchInterviews()

    } catch (error) {
      console.error(error)
      toast.error(
        error.response?.data?.message || 'Failed to cancel interview'
      )
    }
  }

  // Mark interview as completed
  const handleCompleteInterview = async interviewId => {
    if (!window.confirm('Mark this interview as completed?')) {
      return
    }

    try {
      await completeInterviewAPI(interviewId)

      toast.success('Interview marked as completed')
      await fetchInterviews()

    } catch (error) {
      console.error(error)
      toast.error(
        error.response?.data?.message || 'Failed to update interview'
      )
    }
  }

  const closeModal = () => {
    setModalType('')
    setSelectedInterview(null)
  }

  const statusFilters = ['All', 'Scheduled', 'Completed', 'Cancelled']

  return (
    <div className='space-y-6'>

      {/* Page Heading */}
      <div>
        <h1 className='text-2xl font-bold text-gray-800'>
          Interviews
        </h1>
      </div>

      {/* Status Filters */}
      <div className='flex flex-wrap gap-2'>
        {statusFilters.map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${filter === status
              ? 'bg-blue-600 text-white'
              : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
          >
            {status}
            <span className='ml-2'>
              {status === 'All'
                ? interviews.length
                : interviews.filter(item => item.status === status).length}
            </span>
          </button>
        ))}
      </div>

      {/* Interview List */}
      {loading ? (
        <div className='text-center py-12 text-gray-500'>
          Loading interviews...
        </div>
      ) : filteredInterviews.length === 0 ? (
        <div className='bg-white border border-gray-200 rounded-xl p-10 text-center'>
          <FontAwesomeIcon
            icon={faCalendarCheck}
            className='text-4xl text-gray-300 mb-3'
          />
          <h3 className='font-semibold text-gray-700'>
            No interviews found
          </h3>
          <p className='text-sm text-gray-500 mt-1'>
            {filter === 'All'
              ? 'Interviews scheduled for your job applicants will appear here.'
              : `There are no ${filter.toLowerCase()} interviews.`}
          </p>
        </div>
      ) : (
        <div className='bg-white border border-gray-200 rounded-xl overflow-hidden'>
          <div className='overflow-x-auto'>
            <table className='w-full text-sm text-left'>
              <thead className='bg-gray-50 text-gray-600'>
                <tr>
                  <th className='px-5 py-4 font-semibold'>Applicant</th>
                  <th className='px-5 py-4 font-semibold'>Job</th>
                  <th className='px-5 py-4 font-semibold'>Date & Time</th>
                  <th className='px-5 py-4 font-semibold'>Mode</th>
                  <th className='px-5 py-4 font-semibold'>Status</th>
                  <th className='px-5 py-4 font-semibold'>Candidate Response</th>
                  <th className='px-5 py-4 font-semibold'>Actions</th>
                </tr>
              </thead>

              <tbody className='divide-y divide-gray-100'>
                {filteredInterviews.map(interview => (
                  <tr
                    key={interview._id}
                    id={`interview-${interview._id}`}
                    className={`transition-colors ${interview._id === interviewIdFromURL
                      ? 'bg-blue-50'
                      : 'hover:bg-gray-50'
                      }`}
                  >

                    <td className='px-5 py-4'>
                      <p className='font-medium text-gray-800'>
                        {interview.application?.applicant?.username || 'Applicant'}
                      </p>
                      <p className='text-xs text-gray-500 mt-1'>
                        {interview.application?.applicant?.email || ''}
                      </p>
                    </td>

                    <td className='px-5 py-4'>
                      <p className='font-medium text-gray-700'>
                        {interview.application?.job?.title || 'Job'}
                      </p>
                      <p className='text-xs text-gray-500 mt-1'>
                        {interview.application?.job?.companyName || ''}
                      </p>
                    </td>

                    <td className='px-5 py-4 whitespace-nowrap'>
                      <p className='text-gray-700'>
                        {formatDate(interview.scheduledAt)}
                      </p>
                      <p className='text-xs text-gray-500 mt-1'>
                        {formatTime(interview.scheduledAt)}
                      </p>
                    </td>

                    <td className='px-5 py-4'>
                      {interview.interviewMode}
                    </td>

                    <td className='px-5 py-4'>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(interview.status)}`}>
                        {interview.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      {(() => {
                        const confirmationStatus = interview.confirmationStatus || 'Pending'

                        return (
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${confirmationStatus === 'Accepted'
                              ? 'bg-green-100 text-green-700'
                              : confirmationStatus === 'Declined'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-yellow-100 text-yellow-700'
                            } ${interview._id === interviewIdFromURL
                              ? 'ring-2 ring-blue-500 ring-offset-2'
                              : ''
                            }`}>
                            {confirmationStatus === 'Pending'
                              ? 'Awaiting Response'
                              : confirmationStatus}
                          </span>
                        )
                      })()}
                    </td>

                    <td className='px-5 py-4'>
                      <div className='flex items-center gap-2'>

                        <button
                          onClick={() => handleViewInterview(interview)}
                          title='View details'
                          className='p-2 text-blue-600 hover:bg-blue-50 rounded-lg'
                        >
                          <FontAwesomeIcon icon={faEye} />
                        </button>

                        {interview.status === 'Scheduled' && (
                          <>
                            <button
                              onClick={() => handleOpenReschedule(interview)}
                              title='Reschedule'
                              className='p-2 text-amber-600 hover:bg-amber-50 rounded-lg'
                            >
                              <FontAwesomeIcon icon={faPenToSquare} />
                            </button>

                            <button
                              onClick={() => handleCompleteInterview(interview._id)}
                              title='Mark as completed'
                              className='p-2 text-green-600 hover:bg-green-50 rounded-lg'
                            >
                              <FontAwesomeIcon icon={faCheck} />
                            </button>

                            <button
                              onClick={() => handleCancelInterview(interview._id)}
                              title='Cancel interview'
                              className='p-2 text-red-600 hover:bg-red-50 rounded-lg'
                            >
                              <FontAwesomeIcon icon={faBan} />
                            </button>
                          </>
                        )}

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Interview Details Modal */}
      {modalType === 'view' && selectedInterview && (
        <div className='fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4'>
          <div className='bg-white rounded-xl shadow-xl w-full max-w-lg p-6'>

            <div className='flex justify-between items-center mb-5'>
              <h2 className='text-lg font-bold text-gray-800'>
                Interview Details
              </h2>
              <button onClick={closeModal} className='text-gray-500 hover:text-gray-800'>
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <div className='space-y-4 text-sm'>

              <div>
                <p className='text-gray-500'>Applicant</p>
                <p className='font-medium text-gray-800'>
                  {selectedInterview.application?.applicant?.username || 'N/A'}
                </p>
                <p className='text-gray-500'>
                  {selectedInterview.application?.applicant?.email || ''}
                </p>
              </div>

              <div>
                <p className='text-gray-500'>Job</p>
                <p className='font-medium text-gray-800'>
                  {selectedInterview.application?.job?.title || 'N/A'}
                </p>
              </div>

              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <p className='text-gray-500'>Date</p>
                  <p className='font-medium text-gray-800'>
                    {formatDate(selectedInterview.scheduledAt)}
                  </p>
                </div>
                <div>
                  <p className='text-gray-500'>Time</p>
                  <p className='font-medium text-gray-800'>
                    {formatTime(selectedInterview.scheduledAt)}
                  </p>
                </div>
              </div>

              <div>
                <p className='text-gray-500'>Interview Mode</p>
                <p className='font-medium text-gray-800'>
                  {selectedInterview.interviewMode}
                </p>
              </div>

              {selectedInterview.interviewMode === 'Online' ? (
                <div>
                  <p className='text-gray-500'>Meeting Link</p>
                  <a
                    href={selectedInterview.meetingLink}
                    target='_blank'
                    rel='noreferrer'
                    className='text-blue-600 break-all hover:underline'
                  >
                    {selectedInterview.meetingLink}
                  </a>
                </div>
              ) : (
                <div>
                  <p className='text-gray-500'>Location</p>
                  <p className='font-medium text-gray-800'>
                    {selectedInterview.location}
                  </p>
                </div>
              )}

              <div>
                <p className='text-gray-500'>Notes</p>
                <p className='text-gray-700 whitespace-pre-wrap'>
                  {selectedInterview.notes || 'No notes added'}
                </p>
              </div>

              <div>
                <p className='text-gray-500'>Status</p>
                <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(selectedInterview.status)}`}>
                  {selectedInterview.status}
                </span>
              </div>

            </div>

            <div className='flex justify-end mt-6'>
              <button
                onClick={closeModal}
                className='px-5 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium'
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {modalType === 'reschedule' && selectedInterview && (
        <div className='fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4'>
          <form
            onSubmit={handleReschedule}
            className='bg-white rounded-xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto'
          >

            <div className='flex justify-between items-center mb-5'>
              <h2 className='text-lg font-bold text-gray-800'>
                Reschedule Interview
              </h2>
              <button type='button' onClick={closeModal} className='text-gray-500 hover:text-gray-800'>
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <div className='space-y-4'>

              <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>
                  Interview Date
                </label>
                <input
                  type='date'
                  min={new Date().toLocaleDateString('en-CA')}
                  value={interviewData.date}
                  onChange={e => setInterviewData({ ...interviewData, date: e.target.value })}
                  required
                  className='w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>
                  Interview Time
                </label>
                <input
                  type='time'
                  value={interviewData.time}
                  onChange={e => setInterviewData({ ...interviewData, time: e.target.value })}
                  required
                  className='w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>
                  Interview Mode
                </label>
                <select
                  value={interviewData.interviewMode}
                  onChange={e => setInterviewData({ ...interviewData, interviewMode: e.target.value })}
                  className='w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500'
                >
                  <option value='Online'>Online</option>
                  <option value='In-person'>In-person</option>
                </select>
              </div>

              {interviewData.interviewMode === 'Online' ? (
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>
                    Meeting Link
                  </label>
                  <input
                    type='url'
                    value={interviewData.meetingLink}
                    onChange={e => setInterviewData({ ...interviewData, meetingLink: e.target.value })}
                    placeholder='https://meet.google.com/...'
                    required
                    className='w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500'
                  />
                </div>
              ) : (
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>
                    Interview Location
                  </label>
                  <input
                    type='text'
                    value={interviewData.location}
                    onChange={e => setInterviewData({ ...interviewData, location: e.target.value })}
                    placeholder='Enter interview location'
                    required
                    className='w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500'
                  />
                </div>
              )}

              <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>
                  Notes (Optional)
                </label>
                <textarea
                  rows='3'
                  value={interviewData.notes}
                  onChange={e => setInterviewData({ ...interviewData, notes: e.target.value })}
                  placeholder='Add interview instructions or notes'
                  className='w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>

            </div>

            <div className='flex justify-end gap-3 mt-6'>
              <button
                type='button'
                onClick={closeModal}
                className='px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium'
              >
                Cancel
              </button>

              <button
                type='submit'
                disabled={saving}
                className='px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:opacity-60'
              >
                {saving ? 'Saving...' : 'Update Interview'}
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  )
}

export default RecruiterInterviews