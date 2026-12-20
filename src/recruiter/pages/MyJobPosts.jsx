
import { faSearch, faUserGroup, faBriefcase, faPen, faPlus } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyRecruiterJobsAPI } from '../../api/allApi/jobAPI'

function MyJobPosts() {

    const [jobs, setJobs] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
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
            setError('Failed to fetch job posts.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchMyJobs()
    }, [])

    // Search by job title
    const filteredJobs = jobs.filter(job =>
        job.title?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    // Format dates
    const formatDate = (date) => {
        if (!date) return 'Not specified'

        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        })
    }

    //get job status
    const getJobStatus = (job) => {
        if (!job.isActive) {
            return {
                label: 'Closed',
                style: 'bg-gray-100 text-gray-600'
            }
        }

        if (new Date(job.applicationDeadline) < new Date()) {
            return {
                label: 'Expired',
                style: 'bg-orange-100 text-orange-700'
            }
        }

        if (job.moderationStatus === 'pending') {
            return {
                label: 'Pending Approval',
                style: 'bg-yellow-100 text-yellow-700'
            }
        }

        if (job.moderationStatus === 'rejected') {
            return {
                label: 'Rejected',
                style: 'bg-red-100 text-red-700'
            }
        }

        return {
            label: 'Active',
            style: 'bg-green-100 text-green-700'
        }
    }

    return (
        <div className="space-y-6">

            {/* Heading */}
            <div className='flex items-center justify-between'>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                    My Job Posts
                </h1>
                <Link
                          to="/recruiter-dashboard/post-job"
                          className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2 shadow-sm"
                        >
                          <FontAwesomeIcon icon={faPlus} />
                        Post a Job
                        </Link>
            </div>

            {/* Search bar */}
            <div className="relative">
                <FontAwesomeIcon
                    icon={faSearch}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search job by title..."
                    className="w-full bg-white border border-gray-200 rounded-xl pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {/* Job count */}
            <div className="flex justify-between items-center">
                <h2 className="font-semibold text-gray-800">
                    All Posted Jobs
                </h2>
                <span className="text-sm text-gray-500">
                    {filteredJobs.length} jobs
                </span>
            </div>

            {/* Job list */}
            <div className="space-y-4">

                {loading ? (

                    <p className="text-center text-gray-500 py-10">
                        Loading jobs...
                    </p>

                ) : error ? (

                    <div className="text-center py-10">
                        <p className="text-red-600">{error}</p>
                        <button
                            onClick={fetchMyJobs}
                            className="text-blue-600 mt-3 font-medium"
                        >
                            Try again
                        </button>
                    </div>

                ) : filteredJobs.length === 0 ? (

                    <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
                        <FontAwesomeIcon
                            icon={faBriefcase}
                            className="text-3xl text-gray-300 mb-3"
                        />
                        <h3 className="font-semibold text-gray-800">
                            {jobs.length === 0 ? 'No jobs posted yet' : 'No matching jobs found'}
                        </h3>
                        <p className="text-sm text-gray-500 mt-2">
                            {jobs.length === 0
                                ? 'Your posted jobs will appear here.'
                                : 'Try searching with another job title.'}
                        </p>
                    </div>

                ) : (

                    filteredJobs.map(job => (

                        <div
                            key={job._id}
                            className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-sm transition"
                        >

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                                {/* Job information */}
                                <div className="flex-1">

                                    <Link
                                        to={`/recruiter-dashboard/view-job/${job._id}`}
                                        className="font-semibold text-gray-800 hover:text-blue-600"
                                    >
                                        <div className="flex flex-wrap items-center gap-3">
                                            <h3 className="font-semibold text-gray-800">
                                                {job.title}
                                            </h3>

                                            <span className={`text-xs font-medium px-5 py-1 rounded-full ${getJobStatus(job).style}`}>
                                                {getJobStatus(job).label}
                                            </span>
                                        </div>
                                    </Link>

                                    <div className="flex flex-wrap gap-x-6 gap-y-2 mt-3 text-sm text-gray-500">

                                        <span>
                                            Posted: {formatDate(job.createdAt)}
                                        </span>

                                        <span>
                                            Deadline: {formatDate(job.applicationDeadline)}
                                        </span>

                                        <Link
                                            to={`/recruiter-dashboard/applicants?jobId=${job._id}`}
                                            className="flex items-center gap-3 rounded-xl text-sm text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition"
                                        >
                                            <FontAwesomeIcon icon={faUserGroup} />
                                            {job.applicantCount || 0} Applicants
                                        </Link>

                                    </div>

                                </div>

                                {/* Edit option */}
                                {job.isActive && new Date(job.applicationDeadline) >= new Date() ? (
                                    <Link
                                        to={`/recruiter-dashboard/edit-job/${job._id}`}
                                        className="px-4 py-2 text-sm font-medium text-blue-600  rounded-lg hover:bg-blue-50"
                                    >
                                        <FontAwesomeIcon icon={faPen} />
                                    </Link>
                                ) : (
                                    <span className="px-4 py-2 text-sm text-gray-400 rounded-lg cursor-not-allowed">
                                        <FontAwesomeIcon icon={faPen} />
                                    </span>
                                )}

                            </div>

                        </div>

                    ))

                )}

            </div>

        </div>
    )
}

export default MyJobPosts
