import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
    faBriefcase,
    faLocationDot,
    faCalendarDays,
    faArrowUpRightFromSquare,
    faEllipsisVertical,
    faBan, faBrain
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { getMyApplicationsAPI, withdrawApplicationAPI } from '../../api/allApi/applicationAPI'

function AppliedJobs() {

    const [applications, setApplications] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [withdrawingId, setWithdrawingId] = useState(null)
    const [activeMenuId, setActiveMenuId] = useState(null)

    // Fetch applications
    useEffect(() => {
        const fetchApplications = async () => {
            try {
                setLoading(true)
                setError('')

                const response = await getMyApplicationsAPI()

                setApplications(response.data.applications || [])

            } catch (err) {
                console.error('Error fetching applications:', err)

                setError(
                    err.response?.data?.message ||
                    'Unable to load your applications.'
                )
            } finally {
                setLoading(false)
            }
        }

        fetchApplications()
    }, [])

    // Format application date
    const formatDate = (date) => {
        if (!date) return 'Date unavailable'

        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        })
    }

    // Status styles
    const getStatusStyle = (status) => {
        switch (status) {
            case 'Applied':
                return 'bg-blue-50 text-blue-700'

            case 'Shortlisted':
                return 'bg-purple-50 text-purple-700'

            case 'Interview':
                return 'bg-indigo-50 text-indigo-700'

            case 'Rejected':
                return 'bg-red-50 text-red-700'

            case 'Hired':
                return 'bg-green-50 text-green-700'

            case 'Withdrawn':
                return 'bg-gray-100 text-gray-600'

            default:
                return 'bg-gray-100 text-gray-700'
        }
    }

    // Withdraw application
    const handleWithdrawApplication = async (applicationId) => {

        const confirmWithdraw = window.confirm(
            'Are you sure you want to withdraw this job application? You will no longer be considered for this position.'
        )

        if (!confirmWithdraw) return

        try {
            setWithdrawingId(applicationId)

            await withdrawApplicationAPI(applicationId)

            // Update application status in the list
            setApplications(prev => prev.map(application =>
                application._id === applicationId
                    ? { ...application, status: 'Withdrawn' }
                    : application
            ))

            alert('Application withdrawn successfully')

        } catch (error) {
            console.error('Error withdrawing application:', error)

            alert(
                error.response?.data?.message ||
                'Failed to withdraw application'
            )

        } finally {
            setWithdrawingId(null)
        }
    }

    return (
        <div className="space-y-6">

            {/* Page heading */}
            <div>
                <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">
                    Applied Jobs
                </h1>

                <p className="text-gray-500 mt-2">
                    Track the status of the jobs you've applied for.
                </p>
            </div>

            {/* AI Interview Preparation Banner */}
{!loading && !error && applications.length > 0 && (
    <div className=" relative overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-500 to-purple-700 rounded-2xl p-6 md:p-7 shadow-md">

        {/* Decorative background circles */}
        <div className="absolute -top-12 -right-10 w-40 h-40 bg-white/10 rounded-full"></div>
        <div className="absolute -bottom-16 right-24 w-36 h-36 bg-purple-300/20 rounded-full"></div>

        <div className="relative z-10">

            {/* Icon and heading */}
            <div className="flex items-center gap-3 mb-4">

                <div className="w-12 h-12 rounded-xl bg-white/20 border border-white/20 flex items-center justify-center shrink-0">
                    <FontAwesomeIcon
                        icon={faBrain}
                        className="text-white text-xl"
                    />
                </div>

                <div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-lg md:text-xl font-bold text-white">
                            AI Interview Preparation
                        </h2>
{/* 
                        <span className="text-xs font-semibold bg-purple-200 text-purple-900 px-2.5 py-1 rounded-full">
                            AI Powered
                        </span> */}
                    </div>
                </div>

            </div>

            {/* Description */}
            <p className="text-indigo-100 text-sm md:text-base leading-relaxed mb-5 ">
                Get ready for your next interview! Generate personalised interview questions based on your applied jobs and resume, and prepare with AI-powered sample answers and tips.
            </p>

            {/* Full width button */}
                <Link
                to="/user-dashboard/ai-interview-preparation"
                className="w-full  inline-flex items-center justify-center gap-2 bg-white hover:bg-indigo-50 text-indigo-700 px-5 py-3 rounded-xl font-semibold text-base transition duration-200 shadow-sm"
            >
                <FontAwesomeIcon icon={faBrain} />
                Prepare for an Interview
            </Link>

        </div>

    </div>
)}

            {/* Loading */}
            {loading && (
                <div className="text-center py-12 text-gray-500">
                    Loading your applications...
                </div>
            )}

            {/* Error */}
            {!loading && error && (
                <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-4">
                    {error}
                </div>
            )}

            {/* Applications list */}
            {!loading && !error && applications.length > 0 && (
                <div className="space-y-4">

                    {applications.map((application) => {

                        const job = application.job

                        if (!job) return null

                        return (
                            <div
                                key={application._id}
                                className="bg-white border border-gray-200 rounded-xl p-5 md:p-6 hover:shadow-md transition duration-300"
                            >

                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">

                                    {/* Job information */}
                                    <div className="flex gap-4">

                                        {/* <div className="w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                                            <FontAwesomeIcon
                                                icon={faBriefcase}
                                                className="text-indigo-600 text-xl"
                                            />
                                        </div> */}

                                        <div>
                                            <h2 className="text-lg font-semibold text-gray-900">
                                                {job.title}
                                            </h2>

                                            <p className="text-gray-600 mt-1">
                                                {job.companyName}
                                            </p>

                                            <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-500">

                                                <span>
                                                    <FontAwesomeIcon
                                                        icon={faLocationDot}
                                                        className="mr-2"
                                                    />
                                                    {job.location || 'Location not specified'}
                                                </span>

                                                {job.jobType && (
                                                    <span>
                                                        {job.jobType}
                                                    </span>
                                                )}

                                            </div>
                                        </div>

                                    </div>

                                    {/* Application status */}
                                    <div>
                                        <span
                                            className={`inline-block px-3 py-1.5 rounded-full text-sm font-medium ${getStatusStyle(application.status)}`}
                                        >
                                            {application.status}
                                        </span>
                                    </div>

                                </div>

                                {/* Bottom section */}
                                <div className="border-t border-gray-100 mt-5 pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                                    <p className="text-sm text-gray-500">
                                        <FontAwesomeIcon
                                            icon={faCalendarDays}
                                            className="mr-2"
                                        />

                                        Applied on: {formatDate(application.createdAt)}
                                    </p>

                                    <div className="flex flex-wrap items-center gap-4">

                                        {/* View Job */}
                                        <Link
                                            to={`/jobs/${job._id}`}
                                            className="inline-flex items-center justify-center gap-2 text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                                        >
                                            View Job

                                            <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                                        </Link>

                                        {/* Withdraw Application */}
                                        {/* Three-dot menu */}
                                        {['Applied', 'Shortlisted', 'Interview'].includes(application.status) && (
                                            <div className="relative">

                                                <button
                                                    type="button"
                                                    onClick={() => setActiveMenuId(
                                                        activeMenuId === application._id ? null : application._id
                                                    )}
                                                    className="text-gray-500 hover:text-gray-800 rounded-lg hover:bg-gray-100"
                                                    title="More options"
                                                >
                                                    <FontAwesomeIcon icon={faEllipsisVertical} />
                                                </button>

                                                {/* Dropdown menu */}
                                                {activeMenuId === application._id && (
                                                    <div className="absolute right-0 bottom-full mb-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-20">

                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setActiveMenuId(null)
                                                                handleWithdrawApplication(application._id)
                                                            }}
                                                            disabled={withdrawingId === application._id}
                                                            className="w-full flex items-center gap-1 px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
                                                        >
                                                            <FontAwesomeIcon icon={faBan} />
                                                            Withdraw Application
                                                        </button>

                                                    </div>
                                                )}

                                            </div>
                                        )}


                                    </div>

                                </div>

                            </div>
                        )
                    })}

                </div>
            )}

            {/* Empty state */}
            {!loading && !error && applications.length === 0 && (
                <div className="bg-white border border-gray-200 rounded-xl text-center py-14 px-5">

                    <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FontAwesomeIcon
                            icon={faBriefcase}
                            className="text-indigo-500 text-2xl"
                        />
                    </div>

                    <h2 className="text-lg font-semibold text-gray-900">
                        No applications yet
                    </h2>

                    <p className="text-gray-500 mt-2 mb-6">
                        Jobs you apply for will appear here.
                    </p>

                    <Link
                        to="/user-dashboard"
                        className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium transition"
                    >
                        Explore Jobs
                    </Link>

                </div>
            )}

        </div>
    )
}

export default AppliedJobs