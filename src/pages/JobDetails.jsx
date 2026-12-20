import React from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons'
import { useState } from 'react'
import { useEffect } from 'react'


import JobDescription from '../components/JobDescription'
import { getJobByIdAPI, getJobMatchAPI } from '../api/allApi/jobAPI'
import { getMyApplicationsAPI } from '../api/allApi/applicationAPI'


function JobDetails() {
  const { id } = useParams()

  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // Job match states
  const [jobMatch, setJobMatch] = useState(null)
  const [matchLoading, setMatchLoading] = useState(false)


  const [hasApplied, setHasApplied] = useState(false)
  const [applicationCheckLoading, setApplicationCheckLoading] = useState(false)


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

  // Fetch personalized job match for logged-in job seekers
  useEffect(() => {
    const fetchJobMatch = async () => {
      const token = sessionStorage.getItem('token')
      const user = JSON.parse(sessionStorage.getItem('user') || 'null')

      // Only job seekers can see job match
      if (!token || user?.role !== 'jobSeeker') {
        setJobMatch(null)
        return
      }

      try {
        setMatchLoading(true)

        const response = await getJobMatchAPI(id)

        setJobMatch(response.data.match)

      } catch (err) {
        console.log('Error fetching job match:', err)
        setJobMatch(null)

      } finally {
        setMatchLoading(false)
      }
    }

    fetchJobMatch()
  }, [id])


  useEffect(() => {
    const checkApplication = async () => {
      const token = sessionStorage.getItem('token')
      const user = JSON.parse(sessionStorage.getItem('user') || 'null')

      if (!token || user?.role !== 'jobSeeker') {
        setHasApplied(false)
        return
      }

      try {
        setApplicationCheckLoading(true)

        const response = await getMyApplicationsAPI()
        const applications = response.data.applications || []

        const alreadyApplied = applications.some(application => {
          const appliedJobId = application.job?._id || application.job
          return String(appliedJobId) === String(id)
        })

        setHasApplied(alreadyApplied)

      } catch (error) {
        console.error('Error checking application:', error)
      } finally {
        setApplicationCheckLoading(false)
      }
    }

    checkApplication()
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
        {/* <Link
  to={sessionStorage.getItem('token') && JSON.parse(sessionStorage.getItem('user') || 'null')?.role === 'jobSeeker'
    ? '/user-dashboard'
    : '/jobs'}
  className='text-blue-600 text-sm hover:text-blue-800'
>
  <FontAwesomeIcon icon={faArrowLeft} /> Back
</Link> */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="text-sm text-blue-600 hover:underline"
        >
          <FontAwesomeIcon icon={faArrowLeft} /> Back
        </button>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">

          {/* Job description */}
          <div>
            <JobDescription job={job} />
          </div>

          {/* Right side */}
          <div className="space-y-5 lg:sticky lg:top-24">
            {/* Apply Now card */}
            <aside className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm ">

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
                disabled={hasApplied || applicationCheckLoading}
                className={`w-full mt-6 font-medium py-3 rounded-lg transition duration-200 ${hasApplied
                    ? 'bg-green-600 text-white cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
              >
                {applicationCheckLoading
                  ? 'Checking application...'
                  : hasApplied
                    ? '✓ Already Applied'
                    : 'Apply Now'}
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


            {/* Job Match card - Only for job seekers */}
            {sessionStorage.getItem('token') &&
              JSON.parse(sessionStorage.getItem('user') || 'null')?.role === 'jobSeeker' && (

                <aside className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">

                  <h2 className="text-lg font-bold text-gray-900">
                    Your Job Match
                  </h2>

                  {matchLoading ? (
                    <p className="text-sm text-gray-500 mt-4">
                      Calculating your job match...
                    </p>
                  ) : jobMatch ? (
                    <>

                      {/* Match percentage */}
                      <div className="flex items-center justify-between mt-5">
                        <span className="text-sm text-gray-600">
                          Profile compatibility
                        </span>

                        <span className="text-2xl font-bold text-indigo-600">
                          {jobMatch.matchPercentage}%
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div className="w-full bg-gray-200 rounded-full h-2.5 mt-3">
                        <div
                          className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500"
                          style={{
                            width: `${jobMatch.matchPercentage}%`
                          }}
                        />
                      </div>

                      {/* Match message */}
                      <p className="text-sm text-gray-600 mt-4 leading-relaxed">
                        {jobMatch.matchPercentage >= 80
                          ? 'Excellent match! Your profile aligns well with this job.'
                          : jobMatch.matchPercentage >= 60
                            ? 'Good match! You meet several of this job requirements.'
                            : jobMatch.matchPercentage >= 40
                              ? 'Moderate match. Improving your skills could strengthen your profile.'
                              : 'There is room to improve your profile for this job.'}
                      </p>

                      {/* Matching skills */}
                      {jobMatch.matchingSkills?.length > 0 && (
                        <div className="mt-5">

                          <h3 className="text-sm font-semibold text-green-700 mb-2">
                            Matching Skills
                          </h3>

                          <div className="flex flex-wrap gap-2">
                            {jobMatch.matchingSkills.map((skill, index) => (
                              <span
                                key={index}
                                className="bg-green-50 text-green-700 border border-green-200 text-xs font-medium px-3 py-1.5 rounded-lg"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>

                        </div>
                      )}

                      {/* Missing skills */}
                      {jobMatch.missingSkills?.length > 0 && (
                        <div className="mt-4">

                          <h3 className="text-sm font-semibold text-orange-700 mb-2">
                            Skills to Improve
                          </h3>

                          <div className="flex flex-wrap gap-2">
                            {jobMatch.missingSkills.map((skill, index) => (
                              <span
                                key={index}
                                className="bg-orange-50 text-orange-700 border border-orange-200 text-xs font-medium px-3 py-1.5 rounded-lg"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>

                        </div>
                      )}

                    </>
                  ) : (
                    <p className="text-sm text-gray-500 mt-4">
                      Job match information is currently unavailable.
                    </p>
                  )}

                </aside>
              )}

          </div>

        </div>

      </div>
    </div>
  )
}

export default JobDetails