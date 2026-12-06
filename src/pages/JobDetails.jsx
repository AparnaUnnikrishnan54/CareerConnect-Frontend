import React from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons'
import { useState } from 'react'
import { useEffect } from 'react'


import JobDescription from '../components/JobDescription'
import { getJobByIdAPI } from '../api/allApi/jobAPI'


function JobDetails() {
  const { id } = useParams()

  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')


  const navigate = useNavigate()

  const handleApplyNow = () => {
    const token = sessionStorage.getItem('token')
    const user = JSON.parse(sessionStorage.getItem('user') || 'null')

    console.log('Token exists:', !!token)
    console.log('User:', user)
    console.log('User role:', user?.role)

    if (!token || !user || user.role !== 'jobSeeker') {

      navigate('/login', {
        state: {
          from: `/user-dashboard/jobs/${job._id}`
        }
      })
      return
    }

    navigate(`/user-dashboard/${job._id}/apply`)
  }

  //fetch selected job details
  useEffect(() => {
    const fetchJoDetails = async () => {
      try {
        setLoading(true)
        setError('')
        const response = await getJobByIdAPI(id)
        setJob(response.data.job)
      } catch (err) {
        console.log('Error fetching job details:', err)
        setJob(null)
        setError(err.response?.data?.message || 'Unable to fetch job details.')

      } finally {
        setLoading(false)
      }
    }

    fetchJoDetails()
  }, [id])

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading job details...</p>
      </div>
    )
  }
  // Job not found
  if (!job) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">

        <h1 className="text-red-600 font-semibold text-2xl">Job Not Found</h1>
        <p className="text-gray-500 text-sm mt-2">{error || 'This job may have been removed or is no longer available.'}</p>

        <Link to="/jobs" className="text-blue-600 hover:text-blue-800 p-5">
          Browse Jobs
        </Link>

      </div>
    )
  }
  return (
    <div className='min-h-screen bg-gray-50'>
      <div className='px-4 mx-auto py-8'>

        {/* 1.back link */}
        <Link
  to={sessionStorage.getItem('token') && JSON.parse(sessionStorage.getItem('user') || 'null')?.role === 'jobSeeker'
    ? '/user-dashboard'
    : '/jobs'}
  className='text-blue-600 text-sm hover:text-blue-800'
>
  <FontAwesomeIcon icon={faArrowLeft} /> Back
</Link>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">

          {/* Job description */}
          <div>
            <JobDescription job={job} />
          </div>

          {/* Apply Now card */}
          <aside className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm lg:sticky lg:top-24">

            <h2 className="text-xl font-semibold text-gray-900">
              Interested in this role?
            </h2>

            <p className="text-sm text-gray-500 mt-2 leading-relaxed">
              Take the next step in your career. Submit your application
              and let the recruiter know you're interested.
            </p>

            <button
              type="button"
              onClick={handleApplyNow}
              className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-lg transition duration-200"
            >
              Apply Now
            </button>

            <div className="border-t border-gray-100 mt-5 pt-4">
              <p className="text-sm text-gray-500">
                <span className="font-medium text-gray-700">
                  Before applying:
                </span>
                {' '}Make sure your resume is uploaded to your profile.
              </p>
            </div>

          </aside>

        </div>

      </div>
    </div>
  )
}

export default JobDetails