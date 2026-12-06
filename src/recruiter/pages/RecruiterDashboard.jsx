
import {
  faBriefcase,
  faCircleCheck,
  faUsers,
  faCalendarCheck,
  faPlus,
  faArrowRight,
  faLocationDot,
  faClock,
  faPenToSquare,
  faBolt,
  faUser,
  faGear,
  faCircleQuestion,
  faChartLine,
  faEye
} from '@fortawesome/free-solid-svg-icons'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyRecruiterJobsAPI } from '../../api/allApi/jobAPI'

function RecruiterDashboard() {

  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch recruiter's jobs
  const fetchMyJobs = async () => {
    try {
      setLoading(true)

      const response = await getMyRecruiterJobsAPI()
      const result = response.data || response

      setJobs(result.jobs || [])

    } catch (error) {
      console.error(error)
      setError('Failed to fetch dashboard data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMyJobs()
  }, [])


  //stats
  const now = new Date()

  const activeJobs = jobs.filter(job =>
    job.isActive &&
    job.moderationStatus === 'approved' &&
    new Date(job.applicationDeadline) >= now
  )

  const totalApplicants = jobs.reduce(
    (total, job) => total + (job.applicantCount || 0),
    0
  )

  const pendingJobs = jobs.filter(
    job => job.moderationStatus === 'pending'
  ).length

  const stats = [
    {
      title: 'Total Job Posts',
      value: jobs.length,
      icon: faBriefcase,
      iconColor: 'text-indigo-600',
      iconBg: 'bg-indigo-50'
    },
    {
      title: 'Active Jobs',
      value: activeJobs.length,
      icon: faCircleCheck,
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-50'
    },
    {
      title: 'Total Applications',
      value: totalApplicants,
      icon: faUsers,
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-50'
    },
    {
      title: 'Pending Approval',
      value: pendingJobs,
      icon: faBriefcase,
      iconColor: 'text-orange-600',
      iconBg: 'bg-orange-50'
    }
  ]

  const getJobStatus = (job) => {
    if (!job.isActive) {
      return {
        label: 'Closed',
        style: 'bg-gray-100 text-gray-600'
      }
    }

    if (new Date(job.applicationDeadline) < now) {
      return {
        label: 'Expired',
        style: 'bg-orange-50 text-orange-700'
      }
    }

    if (job.moderationStatus === 'pending') {
      return {
        label: 'Pending Approval',
        style: 'bg-yellow-50 text-yellow-700'
      }
    }

    if (job.moderationStatus === 'rejected') {
      return {
        label: 'Rejected',
        style: 'bg-red-50 text-red-700'
      }
    }

    return {
      label: 'Active',
      style: 'bg-green-50 text-green-700'
    }
  }

  return (
    <div className="space-y-7">

      {/* Welcome panel */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 shadow-sm">

        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-2xl shrink-0">
            <FontAwesomeIcon icon={faChartLine} />
          </div>

          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              Welcome back!
            </h1>
            <p className="text-gray-500 mt-1">
              Manage your job postings and applicants here.
            </p>
          </div>
        </div>

        <Link
          to="/recruiter-dashboard/post-job"
          className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2 shadow-sm"
        >
          <FontAwesomeIcon icon={faPlus} />
          Create Job Post
        </Link>

      </div>


      {/* Statistics cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {stats.map((item, index) => (
          <div
            key={index}
            className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition"
          >

            <div className="flex items-start justify-between gap-3">

              <div>
                <p className="text-sm font-medium text-gray-500">
                  {item.title}
                </p>

                <h2 className="text-3xl font-bold text-gray-900 mt-2">
                  {item.value}
                </h2>
              </div>

              <div className={`w-14 h-14 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center text-xl`}>
                <FontAwesomeIcon icon={item.icon} />
              </div>

            </div>

          </div>
        ))}

      </div>


      {/* Recent jobs */}
      <div>

        {/* Recent Job Posts */}
        <div className=" bg-white border border-gray-200 rounded-2xl p-5 md:p-6 shadow-sm">

          <div className="flex items-center justify-between mb-6">

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-lg">
                <FontAwesomeIcon icon={faBriefcase} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Recent Job Posts
                </h2>

              </div>
            </div>

            <Link
              to="/recruiter-dashboard/my-jobs"
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-2"
            >
              View All
              <FontAwesomeIcon icon={faArrowRight} />
            </Link>

          </div>


          {/* Job list */}
          <div className="space-y-3">

            {loading ? (

              <p className="text-center text-gray-500 py-8">
                Loading job posts...
              </p>

            ) : error ? (

              <div className="text-center py-8">
                <p className="text-red-600">{error}</p>
                <button onClick={fetchMyJobs} className="text-blue-600 mt-2">
                  Try again
                </button>
              </div>

            ) : jobs.length === 0 ? (

              <p className="text-center text-gray-500 py-8">
                No job posts yet. Create your first job!
              </p>

            ) : (

              jobs.slice(0, 5).map((job) => {
                const status = getJobStatus(job)

                return (
                  <div
                    key={job._id}
                    className="border border-gray-200 rounded-xl p-4 md:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:border-indigo-200 hover:shadow-sm transition"
                  >

                    <div className="min-w-0">
                      <h3 className="font-bold text-gray-900">
                        {job.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-500">
                        <span className="flex items-center gap-1.5">
                          <FontAwesomeIcon icon={faLocationDot} />
                          {job.location}
                        </span>

                        <span className="flex items-center gap-1.5">
                          <FontAwesomeIcon icon={faClock} />
                          {new Date(job.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">

                      <div className="text-center min-w-16">
                        <p className="text-xl font-bold text-indigo-600">
                          {job.applicantCount || 0}
                        </p>
                        <p className="text-xs text-gray-500">
                          Applications
                        </p>
                      </div>

                      <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${status.style}`}>
                        {status.label}
                      </span>

                      <Link
                        to={`/recruiter-dashboard/view-job/${job._id}`}
                        title="View job"
                        className="w-10 h-10 shrink-0 rounded-lg  text-indigo-600 hover:bg-indigo-100 flex items-center justify-center transition"
                      >
                        <FontAwesomeIcon icon={faEye} />
                      </Link>

                    </div>

                  </div>
                )
              })

            )}

          </div>

        </div>


      </div>

    </div>
  )
}

export default RecruiterDashboard
