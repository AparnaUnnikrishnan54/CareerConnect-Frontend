import { faBookmark, faBriefcase, faIndianRupeeSign, faLocationDot } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMySavedJobsAPI, removeSavedJobAPI } from '../../api/allApi/savedJobAPI'
import { getMyApplicationsAPI } from '../../api/allApi/applicationAPI'


function SavedJobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [removingId, setRemovingId] = useState(null)

  const [appliedJobIds, setAppliedJobIds] = useState([])

  // Fetch saved jobs and (applied jobs for applied label)
  useEffect(() => {
    const fetchJobsData = async () => {
      try {
        setLoading(true)
        setError('')

        const [savedResponse, applicationsResponse] = await Promise.all([
          getMySavedJobsAPI(),
          getMyApplicationsAPI()
        ])

        setJobs(savedResponse.data.savedJobs || [])

        const applications = applicationsResponse.data.applications || []

        const appliedIds = applications.map(
          application => String(application.job?._id)
        )

        setAppliedJobIds(appliedIds)

      } catch (err) {
        console.error('Error fetching saved jobs:', err)

        setError(
          err.response?.data?.message ||
          'Unable to load saved jobs.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchJobsData()
  }, [])


  //remove saved jobs
  const handleRemove = async (savedJobId) => {
    try {
      setError('')
      setRemovingId(savedJobId)

      await removeSavedJobAPI(savedJobId)

      setJobs(prev =>
        prev.filter(savedJob => savedJob._id !== savedJobId)
      )

    } catch (err) {
      console.error('Error removing saved job:', err)

      setError(
        err.response?.data?.message ||
        'Unable to remove this saved job.'
      )
    } finally {
      setRemovingId(null)
    }
  }

  // Format salary
  const formatSalary = (job) => {
    const min = job.salaryMin
    const max = job.salaryMax

    if (min == null && max == null) return 'Salary not disclosed'
    if (min != null && max != null) return `₹${min} - ₹${max} LPA`
    if (min != null) return `₹${min}+ LPA`

    return `Up to ₹${max} LPA`
  }
  return (
    <div className="space-y-6">
      {/* heading */}
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">Saved Jobs</h1>
      </div>

      {/* Loading */}
      {loading && (
        <p className="text-center text-gray-500 py-10">
          Loading saved jobs...
        </p>
      )}

      {/* Error */}
      {!loading && error && (
        <p className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 text-sm">
          {error}
        </p>
      )}

      {/* Saved jobs */}
      {!loading && !error && jobs.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {jobs.map((savedJob) => {
            const job = savedJob.job
            // Skip if the original job is unavailable
            if (!job) return null

            const isExpired = job.applicationDeadline && new Date(job.applicationDeadline).getTime() < Date.now()
            const isClosed = job.isActive === false
            const isApplied = appliedJobIds.includes(String(job._id))

            return (
              <div
                key={savedJob._id}
                className="border border-gray-200 rounded-xl p-5 bg-white hover:shadow-md transition"
              >

                {/* Company and remove bookmark */}
                <div className="flex items-center justify-between gap-3 mb-3">

                  <div className="flex items-center gap-3 min-w-0">

                    <div className="w-11 h-11 shrink-0 rounded-lg bg-[#E8E5FF] text-[#5141C9] flex items-center justify-center font-semibold text-lg overflow-hidden">
                      {job.postedBy?.companyLogo ? (
                        <img
                          src={
                            job.postedBy.companyLogo.startsWith('http')
                              ? job.postedBy.companyLogo
                              : `${import.meta.env.VITE_API_URL}${job.postedBy.companyLogo}`
                          }
                          alt={`${job.companyName} logo`}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span>
                          {job.companyName?.charAt(0)?.toUpperCase() || 'C'}
                        </span>
                      )}
                    </div>

                    <h3 className="font-semibold text-gray-700 truncate">
                      {job.companyName}
                    </h3>

                  </div>

                  <button
                    type="button"
                    disabled={removingId === savedJob._id}
                    onClick={() => handleRemove(savedJob._id)}
                    title="Remove saved job"
                    className="text-lg text-[#5141C9] hover:text-red-600 transition disabled:opacity-50"
                  >
                    <FontAwesomeIcon icon={faBookmark} />
                  </button>

                </div>

                {/* Job title */}
                <h2 className="text-lg font-semibold text-gray-900 mb-1">
                  {job.title}
                </h2>

                
                {/* Job details */}
                <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-2">

                  <span className="flex items-center gap-2">
                    <FontAwesomeIcon icon={faLocationDot} />
                    {job.location}
                  </span>

                  <span className="flex items-center gap-2">
                    <FontAwesomeIcon icon={faBriefcase} />
                    {job.experienceLevel}
                  </span>

                  {/* Job status labels */}
                <div className="flex flex-wrap gap-2 ">

                  {isExpired && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                      Expired
                    </span>
                  )}

                  {isClosed && !isExpired && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                      Closed
                    </span>
                  )}

                  {isApplied && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">
                      Applied
                    </span>
                  )}

                  {!isExpired && !isClosed && !isApplied && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                      Active
                    </span>
                  )}

                </div>


                </div>

                {/* Salary and apply */}
                <div className="border-t border-gray-200 pt-4 flex items-center justify-between gap-3">

                  <p className="font-semibold text-gray-900 text-sm">
                    {formatSalary(job)}
                  </p>

                  {!isExpired && !isClosed ? (
                    <Link
                      to={`/jobs/${job._id}`}
                      className="bg-[#5141C9] hover:bg-[#4031AD] text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                    >
                      View Job
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="bg-gray-200 text-gray-500 px-4 py-2 rounded-lg text-sm font-semibold cursor-not-allowed"
                    >
                      Unavailable
                    </button>
                  )}

                </div>

              </div>
            )
          })}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && jobs.length === 0 && (
        <div className="border border-gray-200 rounded-xl bg-white p-10 text-center">

          <FontAwesomeIcon
            icon={faBookmark}
            className="text-3xl text-[#5141C9] mb-4"
          />

          <h2 className="text-lg font-semibold text-gray-800">
            No saved jobs yet
          </h2>

          <p className="text-sm text-gray-500 mt-2 mb-5">
            Bookmark jobs that interest you and find them here later.
          </p>

          <Link
            to="/user-dashboard"
            className="inline-block bg-[#5141C9] hover:bg-[#4031AD] text-white px-5 py-2.5 rounded-lg font-medium transition"
          >
            Explore Jobs
          </Link>

        </div>
      )}

    </div>
  )
}

export default SavedJobs