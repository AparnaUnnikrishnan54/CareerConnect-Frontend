import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faUsers, faBriefcase } from '@fortawesome/free-solid-svg-icons'
import React, { useEffect, useState } from 'react'
import { getMyRecruiterJobsAPI } from '../../api/allApi/jobAPI'
import { analyzeApplicantResumeAPI, downloadApplicantResumeAPI, getJobApplicantsAPI, updateApplicationStatusAPI } from '../../api/allApi/applicationAPI'
import { useSearchParams } from 'react-router-dom'
import { getRecruiterInterviewsAPI, scheduleInterviewAPI } from '../../api/allApi/interviewAPI'
import { toast } from 'react-toastify'

function Applicants() {

  const [jobs, setJobs] = useState([])
  const [selectedJob, setSelectedJob] = useState('')
  const [applicants, setApplicants] = useState([])

  const [statusFilter, setStatusFilter] = useState('All')

  const [loadingJobs, setLoadingJobs] = useState(true)
  const [loadingApplicants, setLoadingApplicants] = useState(false)

  const [error, setError] = useState('')

  const [selectedApplication, setSelectedApplication] = useState(null)
  const [selectedApplicant, setSelectedApplicant] = useState(null)

  const [searchParams] = useSearchParams()
  const jobIdFromURL = searchParams.get('jobId')
  const applicationIdFromURL = searchParams.get('applicationId')

  const [interviewApplication, setInterviewApplication] = useState(null)
  const [interviewData, setInterviewData] = useState({ date: '', time: '', interviewMode: 'Online', meetingLink: '', location: '', notes: '' })
  const [scheduling, setScheduling] = useState(false)

  const [interviews, setInterviews] = useState([])
  const [selectedInterview, setSelectedInterview] = useState(null)

  // AI Resume Analysis
  const [aiAnalysis, setAiAnalysis] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [showAiModal, setShowAiModal] = useState(false)


  // Analyse applicant resume using AI
  const handleAIAnalysis = async (applicationId) => {
    setShowAiModal(true)
    setAiLoading(true)
    setAiError('')
    setAiAnalysis(null)

    try {
      const response = await analyzeApplicantResumeAPI(applicationId)

      setAiAnalysis(response.data.analysis)

    } catch (error) {
      console.error('AI Analysis Error:', error)

      setAiError(
        error.response?.data?.message ||
        'Unable to analyse the resume. Please try again.'
      )
    } finally {
      setAiLoading(false)
    }
  }

  // Fetch recruiter's jobs
  const fetchMyJobs = async () => {
    try {
      setLoadingJobs(true)

      const response = await getMyRecruiterJobsAPI()
      const result = response.data || response

      const recruiterJobs = result.jobs || []
      setJobs(recruiterJobs)

      // Select the first job automatically
      if (recruiterJobs.length > 0) {

        const requestedJob = recruiterJobs.find(
          job => job._id === jobIdFromURL
        )

        setSelectedJob(
          requestedJob ? requestedJob._id : recruiterJobs[0]._id
        )

      }

    } catch (error) {
      console.error(error)
      setError('Failed to fetch your jobs.')
    } finally {
      setLoadingJobs(false)
    }
  }

  useEffect(() => {
    fetchMyJobs()
  }, [jobIdFromURL])

  // Fetch applicants when selected job changes
  useEffect(() => {

    if (!selectedJob) {
      setApplicants([])
      return
    }

    const fetchApplicants = async () => {
      try {
        setLoadingApplicants(true)
        setError('')

        const response = await getJobApplicantsAPI(selectedJob)
        const result = response.data || response

        setApplicants(result.applications || [])

      } catch (error) {
        console.error(error)
        setError('Failed to fetch applicants.')
      } finally {
        setLoadingApplicants(false)
      }
    }

    fetchApplicants()

  }, [selectedJob])

  // Scroll to the application opened from a notification
  useEffect(() => {
    if (!applicationIdFromURL || applicants.length === 0) return

    const applicationExists = applicants.some(
      application => application._id === applicationIdFromURL
    )

    if (applicationExists) {
      document.getElementById(`application-${applicationIdFromURL}`)
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        })
    }
  }, [applicants, applicationIdFromURL])

  // Download applicant resume
  const handleDownloadResume = async (applicationId) => {
    try {
      const response = await downloadApplicantResumeAPI(applicationId)

      // Get the original filename from response headers
      const disposition = response.headers['content-disposition']

      let filename = 'Applicant_Resume'

      if (disposition && disposition.includes('filename=')) {
        filename = disposition.split('filename=')[1].replace(/"/g, '').trim()
      }

      // Create blob using the response data
      const blob = new Blob([response.data], {
        type: response.headers['content-type']
      })

      const fileURL = window.URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = fileURL
      link.download = filename
      document.body.appendChild(link)
      link.click()

      link.remove()
      window.URL.revokeObjectURL(fileURL)

    } catch (error) {
      console.error(error)
      alert('Failed to download resume.')
    }
  }

  // Update applicant status
  const handleStatusChange = async (applicationId, status) => {
    if (status === 'Rejected') {
      const confirmReject = window.confirm(
        'Are you sure you want to reject this applicant? This decision will update their application status.'
      )

      if (!confirmReject) return
    }
    if (status === 'Hired') {
      const confirmHire = window.confirm(
        'Are you sure you want to mark this applicant as Hired? This will update their application status to Hired.'
      )

      if (!confirmHire) return
    }
    try {
      await updateApplicationStatusAPI(applicationId, status)

      // Update the status in the UI without refreshing
      setApplicants(prevApplicants =>
        prevApplicants.map(application =>
          application._id === applicationId
            ? { ...application, status }
            : application
        )
      )

    } catch (error) {
      console.error(error)
      alert(error.response?.data?.message || 'Failed to update application status.')
    }
  }


  const filteredApplicants = statusFilter === 'All'
    ? applicants
    : applicants.filter(
      application => application.status === statusFilter
    )

  const formatDate = (date) => {
    if (!date) return 'N/A'

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  //open the schedule interview modal
  const handleOpenInterviewModal = (application) => {
    setInterviewApplication(application)
    setInterviewData({ date: '', time: '', interviewMode: 'Online', meetingLink: '', location: '', notes: '' })
  }

  //schedule an interview  
  const handleScheduleInterview = async (e) => {
    e.preventDefault()

    try {
      setScheduling(true)

      // Combine selected date and time
      const localDateTime = new Date(
        `${interviewData.date}T${interviewData.time}:00`
      )

      // Validate date and time
      if (
        !interviewData.date ||
        !interviewData.time ||
        isNaN(localDateTime.getTime()) ||
        localDateTime <= new Date()
      ) {
        toast.error('Please select a valid future date and time.')
        return
      }

      // Prepare data for backend
      const data = {
        scheduledAt: localDateTime.toISOString(),
        interviewMode: interviewData.interviewMode,
        meetingLink: interviewData.interviewMode === 'Online'
          ? interviewData.meetingLink.trim()
          : '',
        location: interviewData.interviewMode === 'In-person'
          ? interviewData.location.trim()
          : '',
        notes: interviewData.notes.trim()
      }

      // Schedule interview
      await scheduleInterviewAPI(interviewApplication._id, data)
      await fetchRecruiterInterviews()

      // Update applicant status
      setApplicants(prevApplicants =>
        prevApplicants.map(application =>
          application._id === interviewApplication._id
            ? { ...application, status: 'Interview' }
            : application
        )
      )

      setInterviewApplication(null)
      toast.success('Interview scheduled successfully')

    } catch (error) {
      console.error(error)
      toast.error(
        error.response?.data?.message || 'Failed to schedule interview.'
      )
    } finally {
      setScheduling(false)
    }
  }

  // Fetch all interviews scheduled by the recruiter
  const fetchRecruiterInterviews = async () => {
    try {
      const response = await getRecruiterInterviewsAPI()
      const result = response.data || response

      setInterviews(result.interviews || [])
    } catch (error) {
      console.error('Failed to fetch interviews:', error)
    }
  }

  // Fetch interviews when Applicants page loads
  useEffect(() => {
    fetchRecruiterInterviews()
  }, [])

  // Get interviews belonging to a particular application
  const getApplicationInterviews = (applicationId) => {
    return interviews
      .filter(interview =>
        (interview.application?._id || interview.application) === applicationId
      )
      .sort((a, b) =>
        new Date(b.scheduledAt) - new Date(a.scheduledAt)
      )
  }

  // Format interview date and time
  const formatInterviewDateTime = (date) => {
    if (!date) return 'N/A'

    return new Date(date).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  return (
    <div className="space-y-6">

      {/* Heading */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
          Applications
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Review and manage candidate applications.
        </p>
      </div>

      {/* Job selection */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">

        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Job
        </label>

        {loadingJobs ? (

          <p className="text-sm text-gray-500">
            Loading your jobs...
          </p>

        ) : jobs.length === 0 ? (

          <p className="text-sm text-gray-500">
            You haven't posted any jobs yet.
          </p>

        ) : (

          <select
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            className="w-full md:w-1/2 border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          >
            {jobs.map(job => (
              <option key={job._id} value={job._id}>
                {job.title}
              </option>
            ))}
          </select>

        )}

      </div>

      {/* Applicant count */}
      {selectedJob && !loadingApplicants && (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FontAwesomeIcon icon={faUsers} />
          {applicants.length} Applicants
        </div>
      )}
      {/* Application Status Filter */}
      {selectedJob && !loadingApplicants && (
        <div className="flex items-center justify-between gap-4 flex-wrap">

          <p className="text-sm text-gray-600">
            Showing {filteredApplicants.length} of {applicants.length} applicants
          </p>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Statuses</option>
            <option value="Applied">Applied</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Interview">Interview</option>
            <option value="Rejected">Rejected</option>
            <option value="Hired">Hired</option>
            <option value="Withdrawn">Withdrawn</option>
          </select>

        </div>
      )}
      {/* Applicants table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead className="bg-gray-50 text-gray-600 text-sm">
              <tr>
                <th className="px-5 py-4 font-semibold">Applicant</th>
                <th className="px-5 py-4 font-semibold">Applied For</th>
                <th className="px-5 py-4 font-semibold">Applied Date</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold text-center">Resume</th>
                <th className="px-5 py-4 font-semibold">Cover Letter</th>
                <th className="px-5 py-4 font-semibold text-center">Actions</th>
              </tr>
            </thead>

            <tbody>

              {loadingApplicants ? (

                <tr>
                  <td colSpan="7" className="px-5 py-16 text-center text-gray-500">
                    Loading applicants...
                  </td>
                </tr>

              ) : error ? (

                <tr>
                  <td colSpan="7" className="px-5 py-16 text-center text-red-600">
                    {error}
                  </td>
                </tr>

              ) : filteredApplicants.length === 0 ? (

                <tr>
                  <td colSpan="5" className="px-5 py-16 text-center">
                    <FontAwesomeIcon
                      icon={faBriefcase}
                      className="text-3xl text-gray-300 mb-3"
                    />
                    <h3 className="font-semibold text-gray-900">
                      No applications yet
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Applicants for this job will appear here.
                    </p>
                  </td>
                </tr>

              ) : (

                filteredApplicants.map(application => (

                  //  Highlight the particular application 
                  <tr
                    key={application._id}
                    id={`application-${application._id}`}
                    className={`border-t border-gray-100 transition-colors ${application._id === applicationIdFromURL
                        ? 'bg-blue-100 ring-2 ring-blue-400'
                        : ''
                      }`}
                  >

{/* applicant name ,email */}
                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedApplicant(application.applicant)}
                        className="font-medium text-blue-600 hover:underline text-left"
                      >
                        {application.applicant?.username || 'Unknown'}
                      </button>

                      <p className="text-sm text-gray-500">
                        {application.applicant?.email}
                      </p>
                    </td>
{/* job title */}
                    <td className="px-5 py-4 text-sm text-gray-700">
                      {jobs.find(job => job._id === selectedJob)?.title}
                    </td>
{/* applied date */}
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(application.createdAt)}
                    </td>
{/* status */}
                    <td className="px-5 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium
        ${application.status === 'Applied' ? 'bg-blue-50 text-blue-700' : ''}
        ${application.status === 'Shortlisted' ? 'bg-green-50 text-green-700' : ''}
        ${application.status === 'Interview' ? 'bg-purple-50 text-purple-700' : ''}
        ${application.status === 'Rejected' ? 'bg-red-50 text-red-700' : ''}
        ${application.status === 'Hired' ? 'bg-emerald-50 text-emerald-700' : ''}
        ${application.status === 'Withdrawn' ? 'bg-gray-100 text-gray-600' : ''}
    `}>
                        {application.status}
                      </span>
                    </td>
{/* resume */}
                   <td className="px-5 py-4 text-sm align-middle">
    {application.resumeSnapshot ? (
        <div className="flex flex-col justify-center items-center gap-2">
            <button
                onClick={() => handleDownloadResume(application._id)}
                className="text-blue-800 font-medium hover:underline"
            >
                Download Resume
            </button>

            <button
                onClick={() => handleAIAnalysis(application._id)}
                className="text-white bg-blue-800 font-semibold p-2 rounded-lg hover:underline"
            >
                AI Analysis
            </button>
        </div>
    ) : (
        <span className="text-gray-400">Unavailable</span>
    )}
</td>
{/* coverLetter */}
                    <td className="px-5 py-4 text-sm">
                      <button
                        onClick={() => setSelectedApplication(application)}
                        className="text-blue-600 font-medium hover:underline ms-4"
                      >
                        View
                      </button>
                    </td>
{/* actions */}
                    <td className="px-5 py-4 text-center">
                      <div className="flex flex-col items-center gap-2">

                        {!['Withdrawn', 'Rejected', 'Hired'].includes(application.status) ? (
                          <select
                            defaultValue=""
                            onChange={(e) => {
                              if (e.target.value) {
                                handleStatusChange(application._id, e.target.value)
                                e.target.value = ''
                              }
                            }}
                            className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="" disabled>Update Status</option>
                            <option value="Shortlisted">Shortlisted</option>
                            <option value="Interview">Interview</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Hired">Hired</option>
                          </select>
                        ) : (
                          <span className="text-xs text-gray-400">
                            No actions available
                          </span>
                        )}

                        {(() => {
                          const applicationInterviews = getApplicationInterviews(application._id)

                          const scheduledInterview = applicationInterviews.find(
                            interview => interview.status === 'Scheduled'
                          )

                          const latestInterview = applicationInterviews[0]

                          // An upcoming interview already exists
                          if (scheduledInterview) {
                            return (
                              <div className="flex flex-col items-center gap-1">

                                <span className="text-xs font-medium text-green-700">
                                  Interview Scheduled
                                </span>

                                <span className="text-xs text-gray-500">
                                  {formatInterviewDateTime(scheduledInterview.scheduledAt)}
                                </span>

                                <button
                                  onClick={() => setSelectedInterview(scheduledInterview)}
                                  className="text-xs font-medium text-blue-600 hover:underline"
                                >
                                  View Interview
                                </button>

                              </div>
                            )
                          }

                          // A previous interview exists but is completed or cancelled
                          if (latestInterview && ['Completed', 'Cancelled'].includes(latestInterview.status)) {
                            return (
                              <button
                                onClick={() => handleOpenInterviewModal(application)}
                                className="text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline"
                              >
                                Schedule Another Round
                              </button>
                            )
                          }

                          // No interview exists yet
                          if (['Shortlisted', 'Interview'].includes(application.status)) {
                            return (
                              <button
                                onClick={() => handleOpenInterviewModal(application)}
                                className="text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline"
                              >
                                Schedule Interview
                              </button>
                            )
                          }

                          return null
                        })()}

                        {/* Applied: recruiter can update status, but cannot schedule yet.
                      Shortlisted: recruiter can schedule an interview.
                      Interview: recruiter can schedule another interview round.
                      Rejected, Hired, Withdrawn: no scheduling button. */}

                      </div>
                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>
      </div>



      {/* Schedule Interview Modal */}
      {interviewApplication && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

          <div className="bg-white rounded-xl shadow-xl w-full max-w-xl p-6 max-h-[90vh] overflow-y-auto">

            {/* Modal Header */}
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Schedule Interview
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Arrange an interview with the applicant.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setInterviewApplication(null)}
                className="text-gray-500 hover:text-gray-800 text-2xl"
              >
                &times;
              </button>
            </div>

            {/* Applicant Details */}
            <div className="bg-gray-50 rounded-lg p-3 mb-5">
              <p className="text-sm font-semibold text-gray-800">
                {interviewApplication.applicant?.username || 'Unknown Applicant'}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {jobs.find(job => job._id === selectedJob)?.title}
              </p>
            </div>

            <form onSubmit={handleScheduleInterview} className="space-y-4">

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Interview Date
                </label>
                <input
                  type="date"
                  required
                  value={interviewData.date}
                  onChange={(e) => setInterviewData({
                    ...interviewData,
                    date: e.target.value
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Interview Time
                </label>
                <input
                  type="time"
                  required
                  value={interviewData.time}
                  onChange={(e) => setInterviewData({
                    ...interviewData,
                    time: e.target.value
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Interview Mode */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Interview Mode
                </label>
                <select
                  value={interviewData.interviewMode}
                  onChange={(e) => setInterviewData({
                    ...interviewData,
                    interviewMode: e.target.value
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Online">Online</option>
                  <option value="In-person">In-person</option>
                </select>
              </div>

              {/* Meeting Link - Online */}
              {interviewData.interviewMode === 'Online' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Meeting Link
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://meet.google.com/..."
                    value={interviewData.meetingLink}
                    onChange={(e) => setInterviewData({
                      ...interviewData,
                      meetingLink: e.target.value
                    })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              {/* Location - In-person */}
              {interviewData.interviewMode === 'In-person' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Interview Location
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter office address"
                    value={interviewData.location}
                    onChange={(e) => setInterviewData({
                      ...interviewData,
                      location: e.target.value
                    })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Additional Notes (Optional)
                </label>
                <textarea
                  rows="3"
                  placeholder="Add any instructions for the applicant..."
                  value={interviewData.notes}
                  onChange={(e) => setInterviewData({
                    ...interviewData,
                    notes: e.target.value
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setInterviewApplication(null)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={scheduling}
                  className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {scheduling ? 'Scheduling...' : 'Schedule Interview'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* View Interview Modal */}
      {selectedInterview && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">

            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Interview Details
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Scheduled interview information
                </p>
              </div>

              <button
                onClick={() => setSelectedInterview(null)}
                className="text-gray-500 hover:text-gray-800 text-2xl"
              >
                &times;
              </button>
            </div>

            {/* Interview Details */}
            <div className="space-y-4">

              <div>
                <p className="text-xs text-gray-500">Applicant</p>
                <p className="font-semibold text-gray-800">
                  {selectedInterview.application?.applicant?.username || 'Applicant'}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Interview Date & Time</p>
                <p className="text-sm font-medium text-gray-800">
                  {formatInterviewDateTime(selectedInterview.scheduledAt)}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Interview Mode</p>
                <p className="text-sm font-medium text-gray-800">
                  {selectedInterview.interviewMode}
                </p>
              </div>

              {selectedInterview.interviewMode === 'Online' && (
                <div>
                  <p className="text-xs text-gray-500">Meeting Link</p>
                  <a
                    href={selectedInterview.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline break-all"
                  >
                    {selectedInterview.meetingLink}
                  </a>
                </div>
              )}

              {selectedInterview.interviewMode === 'In-person' && (
                <div>
                  <p className="text-xs text-gray-500">Interview Location</p>
                  <p className="text-sm text-gray-800">
                    {selectedInterview.location}
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs text-gray-500">Additional Notes</p>
                <p className="text-sm text-gray-800 whitespace-pre-line">
                  {selectedInterview.notes || 'No additional notes.'}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Interview Status</p>
                <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-medium
  ${selectedInterview.status === 'Scheduled'
                    ? 'bg-blue-50 text-blue-700'
                    : selectedInterview.status === 'Completed'
                      ? 'bg-green-50 text-green-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {selectedInterview.status}
                </span>
              </div>

            </div>

            {/* Footer */}
            <div className="flex justify-end mt-6">
              <button
                onClick={() => setSelectedInterview(null)}
                className="px-5 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}


      {/* Cover Letter Modal */}
      {selectedApplication && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6">

            {/* Modal Header */}
            <div className="flex items-center justify-between mb-5">

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Cover Letter
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  {selectedApplication.applicant?.username || 'Unknown Applicant'}
                </p>
              </div>

              <button
                onClick={() => setSelectedApplication(null)}
                className="text-gray-500 hover:text-gray-800 text-2xl"
              >
                &times;
              </button>

            </div>

            {/* Job Title */}
            <div className="bg-gray-50 rounded-lg p-3 mb-4">
              <p className="text-xs text-gray-500">
                Applied For
              </p>

              <p className="text-sm font-semibold text-gray-800 mt-1">
                {jobs.find(job => job._id === selectedJob)?.title}
              </p>
            </div>

            {/* Cover Letter Content */}
            <div className="border border-gray-200 rounded-lg p-4 max-h-80 overflow-y-auto">

              {selectedApplication.coverLetter?.trim() ? (

                <p className="text-sm text-gray-700 leading-7 whitespace-pre-line">
                  {selectedApplication.coverLetter}
                </p>

              ) : (

                <p className="text-sm text-gray-500 text-center py-8">
                  This applicant did not provide a cover letter.
                </p>

              )}

            </div>

          </div>

        </div>
      )}

      {/* Applicant Profile Modal */}
      {selectedApplicant && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">

            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Applicant Profile
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Candidate information
                </p>
              </div>

              <button
                onClick={() => setSelectedApplicant(null)}
                className="text-gray-500 hover:text-gray-800 text-2xl"
              >
                &times;
              </button>
            </div>

            {/* Profile Header */}
            <div className="flex items-center gap-4 mb-6">

              {selectedApplicant.profileImage ? (
                <img
                  src={
                    selectedApplicant.profileImage?.startsWith('http')
                      ? selectedApplicant.profileImage
                      : `${import.meta.env.VITE_API_URL}${selectedApplicant.profileImage?.startsWith('/')
                        ? ''
                        : '/'}${selectedApplicant.profileImage}`
                  }
                  alt="Profile"
                  onError={(e) => {
                    e.target.style.display = 'none'
                  }}
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center text-2xl font-bold text-blue-600">
                  {selectedApplicant.username?.charAt(0).toUpperCase()}
                </div>
              )}

              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {selectedApplicant.username || 'Not provided'}
                </h3>
                <p className="text-sm text-gray-500">
                  {selectedApplicant.preferredJobRole || 'Preferred role not provided'}
                </p>
              </div>

            </div>

            {/* Profile Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p className="text-sm font-medium text-gray-800 break-all">
                  {selectedApplicant.email || 'Not provided'}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Phone</p>
                <p className="text-sm font-medium text-gray-800">
                  {selectedApplicant.phone || 'Not provided'}
                </p>
              </div>


              <div>
                <p className="text-xs text-gray-500">Location</p>
                <p className="text-sm font-medium text-gray-800">
                  {selectedApplicant.location || 'Not provided'}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Experience Level</p>
                <p className="text-sm font-medium text-gray-800">
                  {selectedApplicant.experienceLevel || 'Not provided'}
                </p>
              </div>

              <div className="md:col-span-2">
                <p className="text-xs text-gray-500">Skills</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedApplicant.skills?.length > 0 ? (
                    selectedApplicant.skills.map((skill, index) => (
                      <span
                        key={index}
                        className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">Not provided</p>
                  )}
                </div>
              </div>

              <div className="md:col-span-2">
                <p className="text-xs text-gray-500">Bio</p>
                <p className="text-sm text-gray-800 mt-1 whitespace-pre-line">
                  {selectedApplicant.bio || 'Not provided'}
                </p>
              </div>

              <div className="md:col-span-2">
                <p className="text-xs text-gray-500">Education</p>

                <p className="text-sm font-medium text-gray-800 mt-1">
                  {selectedApplicant.education?.degree || 'Not provided'}
                </p>

                <p className="text-sm text-gray-600">
                  {selectedApplicant.education?.institution || ''}
                </p>

                {selectedApplicant.education?.graduationYear && (
                  <p className="text-sm text-gray-600">
                    Graduation Year: {selectedApplicant.education.graduationYear}
                  </p>
                )}
              </div>

            </div>

            {/* Footer */}
            <div className="flex justify-end mt-7">
              <button
                onClick={() => setSelectedApplicant(null)}
                className="px-5 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}


{/* AI Resume Analysis Modal */}
{showAiModal && (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

        <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">

            {/* Modal Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-xl font-bold text-gray-900">
                        AI Resume Analysis
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        AI-powered resume evaluation against job requirements
                    </p>
                </div>

                <button
                    onClick={() => setShowAiModal(false)}
                    className="text-gray-500 hover:text-gray-800 text-2xl"
                >
                    &times;
                </button>
            </div>

            {/* Loading */}
            {aiLoading && (
                <div className="py-12 text-center">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>

                    <p className="text-gray-700 font-medium mt-4">
                        Analysing applicant resume...
                    </p>

                    <p className="text-sm text-gray-500 mt-1">
                        Please wait while AI compares the resume with the job requirements.
                    </p>
                </div>
            )}

            {/* Error */}
            {!aiLoading && aiError && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
                    {aiError}
                </div>
            )}

            {/* Analysis Result */}
            {!aiLoading && aiAnalysis && (
                <div className="space-y-6">

                    {/* Match Percentage */}
                    <div className="bg-blue-50 rounded-xl p-5 text-center">
                        <p className="text-sm font-medium text-gray-600">
                            Resume–Job Match
                        </p>

                        <h3 className="text-4xl font-bold text-blue-700 mt-2">
                            {aiAnalysis.matchPercentage}%
                        </h3>

                        <div className="w-full bg-blue-100 rounded-full h-3 mt-4">
                            <div
                                className="bg-blue-600 h-3 rounded-full transition-all"
                                style={{
                                    width: `${aiAnalysis.matchPercentage}%`
                                }}
                            ></div>
                        </div>
                    </div>

                    {/* Matching Skills */}
                    <div>
                        <h3 className="font-semibold text-gray-900 mb-3">
                            Matching Skills
                        </h3>

                        <div className="flex flex-wrap gap-2">
                            {aiAnalysis.matchingSkills?.length > 0 ? (
                                aiAnalysis.matchingSkills.map((skill, index) => (
                                    <span
                                        key={index}
                                        className="bg-green-50 text-green-700 px-3 py-1.5 rounded-full text-sm"
                                    >
                                        {skill}
                                    </span>
                                ))
                            ) : (
                                <p className="text-sm text-gray-500">
                                    No matching skills identified.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Missing Skills */}
                    <div>
                        <h3 className="font-semibold text-gray-900 mb-3">
                            Missing Skills
                        </h3>

                        <div className="flex flex-wrap gap-2">
                            {aiAnalysis.missingSkills?.length > 0 ? (
                                aiAnalysis.missingSkills.map((skill, index) => (
                                    <span
                                        key={index}
                                        className="bg-red-50 text-red-700 px-3 py-1.5 rounded-full text-sm"
                                    >
                                        {skill}
                                    </span>
                                ))
                            ) : (
                                <p className="text-sm text-gray-500">
                                    No missing skills identified.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Missing Requirements */}
                    <div>
                        <h3 className="font-semibold text-gray-900 mb-3">
                            Missing Requirements
                        </h3>

                        {aiAnalysis.missingRequirements?.length > 0 ? (
                            <ul className="list-disc pl-5 space-y-2 text-sm text-gray-700">
                                {aiAnalysis.missingRequirements.map((item, index) => (
                                    <li key={index}>{item}</li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-gray-500">
                                No missing requirements identified.
                            </p>
                        )}
                    </div>

                    {/* Relevant Experience */}
                    <div>
                        <h3 className="font-semibold text-gray-900 mb-2">
                            Relevant Experience
                        </h3>

                        <p className="text-sm text-gray-700 leading-6 whitespace-pre-line">
                            {aiAnalysis.relevantExperience || 'No relevant experience identified.'}
                        </p>
                    </div>

                    {/* AI Summary */}
                    <div>
                        <h3 className="font-semibold text-gray-900 mb-2">
                            AI Applicant Summary
                        </h3>

                        <p className="text-sm text-gray-700 leading-6 whitespace-pre-line">
                            {aiAnalysis.summary || 'No summary available.'}
                        </p>
                    </div>

                    {/* Disclaimer */}
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                        <p className="text-xs text-amber-800">
                            AI-generated assessment is advisory only. The recruiter must review the resume and make the final hiring decision.
                        </p>
                    </div>

                </div>
            )}

            {/* Footer */}
            <div className="flex justify-end mt-6">
                <button
                    onClick={() => setShowAiModal(false)}
                    className="px-5 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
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

export default Applicants