
import React, { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSearch, faEye, faBan } from '@fortawesome/free-solid-svg-icons'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import {
    getAllJobsAPI,
    removeJobAPI
} from '../../api/allApi/adminAPI'

function ManageJobs() {

    const navigate = useNavigate()

    const [jobs, setJobs] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedStatus, setSelectedStatus] = useState('all')
    const [loading, setLoading] = useState(false)
    const [actionLoadingId, setActionLoadingId] = useState(null)

    // Fetch jobs from backend
    const fetchJobs = async () => {
        try {
            setLoading(true)

            const response = await getAllJobsAPI(selectedStatus)

            setJobs(response.data.jobs || [])

        } catch (error) {
            console.error(error)
            toast.error(
                error.response?.data?.message || 'Failed to fetch jobs'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchJobs()
    }, [selectedStatus])

    // Remove job
    const handleRemoveJob = async (e, jobId) => {
        e.stopPropagation()

        const confirmRemove = window.confirm(
            'Are you sure you want to remove this job?'
        )

        if (!confirmRemove) return

        try {
            setActionLoadingId(jobId)

            const response = await removeJobAPI(jobId)

            toast.success(response.data.message || 'Job removed successfully')

            // Update the job in the current table
            setJobs(prevJobs =>
                prevJobs.map(job =>
                    job._id === jobId
                        ? {
                            ...job,
                            moderationStatus: 'rejected',
                            isActive: false
                        }
                        : job
                )
            )

            // If viewing only published jobs, remove it from the list
            if (selectedStatus === 'published') {
                setJobs(prevJobs =>
                    prevJobs.filter(job => job._id !== jobId)
                )
            }

        } catch (error) {
            console.error(error)
            toast.error(
                error.response?.data?.message || 'Failed to remove job'
            )
        } finally {
            setActionLoadingId(null)
        }
    }

    // Search jobs
    const filteredJobs = jobs.filter(job => {
        const search = searchTerm.toLowerCase()

        return (
            job.title?.toLowerCase().includes(search) ||
            job.companyName?.toLowerCase().includes(search) ||
            job.location?.toLowerCase().includes(search)
        )
    })

    // Format date
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
    }

    // Display status
    const getJobStatus = (job) => {
        if (job.moderationStatus === 'rejected' || job.isActive === false) {
            return 'Removed'
        }

        return 'Published'
    }

    return (
        <div className="space-y-6">

            {/* Page Heading */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">
                    Manage Jobs
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                    View and manage all job postings
                </p>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col md:flex-row gap-4">

                {/* Search */}
                <div className="relative w-full md:w-[350px]">
                    <FontAwesomeIcon
                        icon={faSearch}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                        type="text"
                        placeholder="Search by job, company or location"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 text-sm"
                    />
                </div>

                {/* Status Filter */}
                <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full md:w-[200px] px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 text-sm bg-white"
                >
                    <option value="all">All Jobs</option>
                    <option value="published">Published Jobs</option>
                    <option value="removed">Removed Jobs</option>
                </select>

            </div>

            {/* Jobs Table */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

                {loading ? (
                    <div className="text-center py-12 text-gray-500">
                        Loading jobs...
                    </div>
                ) : filteredJobs.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                        No jobs found.
                    </div>
                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-sm text-left">

                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-6 py-4 font-semibold">Job Title</th>
                                    <th className="px-6 py-4 font-semibold">Company</th>
                                    <th className="px-6 py-4 font-semibold">Location</th>
                                    <th className="px-6 py-4 font-semibold">Posted Date</th>
                                    <th className="px-6 py-4 font-semibold">Status</th>
                                    <th className="px-6 py-4 font-semibold text-center">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">

                                {filteredJobs.map(job => (

                                    <tr
                                        key={job._id}
                                        onClick={() =>
                                            navigate(`/admin-dashboard/viewjob/${job._id}`)
                                        }
                                        className="hover:bg-blue-50/50 cursor-pointer transition"
                                    >

                                        <td className="px-6 py-4 font-medium text-gray-800">
                                            {job.title}
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {job.companyName || job.postedBy?.companyName || '-'}
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {job.location || '-'}
                                        </td>

                                        <td className="px-6 py-4 text-gray-600 whitespace-nowrap">
                                            {formatDate(job.createdAt)}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                getJobStatus(job) === 'Published'
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-red-100 text-red-700'
                                            }`}>
                                                {getJobStatus(job)}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-center">
                                            {getJobStatus(job) === 'Published' && (
                                                <button
                                                    onClick={(e) =>
                                                        handleRemoveJob(e, job._id)
                                                    }
                                                    disabled={actionLoadingId === job._id}
                                                    className="text-red-600 hover:text-red-800 disabled:opacity-50"
                                                    title="Remove Job"
                                                >
                                                    <FontAwesomeIcon icon={faBan} />
                                                    <span className="ml-2">
                                                        {actionLoadingId === job._id
                                                            ? 'Removing...'
                                                            : 'Remove'}
                                                    </span>
                                                </button>
                                            )}

                                            {getJobStatus(job) === 'Removed' && (
                                                <span className="text-gray-400">
                                                    Removed
                                                </span>
                                            )}
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>
                )}

            </div>

        </div>
    )
}

export default ManageJobs
