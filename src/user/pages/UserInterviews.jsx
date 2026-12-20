
import React, { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
    faCalendarCheck,
    faClock,
    faBriefcase,
    faVideo,
    faLocationDot,
    faEye,
    faBrain,
    faLink
} from '@fortawesome/free-solid-svg-icons'

import { getMyInterviewsAPI } from '../../api/allApi/interviewAPI'
import { respondToInterviewAPI } from '../../api/allApi/interviewAPI'
import { Link, useSearchParams } from 'react-router-dom'


function UserInterviews() {

    const [interviews, setInterviews] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [filter, setFilter] = useState('All')
    const [selectedInterview, setSelectedInterview] = useState(null)
    const [searchParams] = useSearchParams()
    const interviewIdFromURL = searchParams.get('interviewId')

    // Fetch logged-in user's interviews
    const fetchInterviews = async () => {
        try {
            setLoading(true)
            setError('')

            const response = await getMyInterviewsAPI()
            const result = response.data || response

            setInterviews(result.interviews || [])

        } catch (error) {
            console.error('Failed to fetch interviews:', error)
            setError(
                error.response?.data?.message || 'Failed to load interviews.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchInterviews()
    }, [])

    //scroll to the interview
    useEffect(() => {
        if (loading || !interviewIdFromURL || interviews.length === 0) {
            return
        }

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
    }, [interviews, loading, interviewIdFromURL])

    // Format date
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        })
    }

    // Format time
    const formatTime = (date) => {
        return new Date(date).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    // Filter interviews
    const filteredInterviews = interviews.filter(interview => {
        return filter === 'All' || interview.status === filter
    })

    // Interview counts
    const scheduledCount = interviews.filter(
        item => item.status === 'Scheduled'
    ).length

    const completedCount = interviews.filter(
        item => item.status === 'Completed'
    ).length

    const cancelledCount = interviews.filter(
        item => item.status === 'Cancelled'
    ).length

    // Status badge styling
    const getStatusStyle = (status) => {
        if (status === 'Scheduled') {
            return 'bg-blue-50 text-blue-700'
        }

        if (status === 'Completed') {
            return 'bg-green-50 text-green-700'
        }

        return 'bg-red-50 text-red-700'
    }

    //response- accept/decline interview
    const handleInterviewResponse = async (interviewId, confirmationStatus) => {

        // Ask for confirmation only when declining
        if (confirmationStatus === 'Declined') {
            const confirmDecline = window.confirm(
                'Are you sure you want to decline this interview?'
            )

            if (!confirmDecline) return
        }

        try {
            await respondToInterviewAPI(interviewId, confirmationStatus)

            // Update interview in the list
            setInterviews(prev => prev.map(interview =>
                interview._id === interviewId
                    ? { ...interview, confirmationStatus }
                    : interview
            ))

            // Update the selected interview in the modal
            setSelectedInterview(prev =>
                prev && prev._id === interviewId
                    ? { ...prev, confirmationStatus }
                    : prev
            )

        } catch (error) {
            console.log(error)
            alert('Failed to update interview response')
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">

            {/* Heading */}
            <div className="mb-7">
                <h1 className="text-2xl font-bold text-gray-900">
                    My Interviews
                </h1>
            </div>

{/* AI Interview Preparation Banner */}

    <div className=" relative overflow-hidden bg-linear-to-br from-indigo-700 via-indigo-500 to-purple-700 rounded-2xl p-6 md:p-7 shadow-md">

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



            {/* Filters */}
            <div className='mt-4 mb-3 font-semibold text-base text-gray-900'>Filters</div>
            <div className="flex flex-wrap gap-2 mb-5">

                {[
                    { name: 'All', count: interviews.length },
                    { name: 'Scheduled', count: scheduledCount },
                    { name: 'Completed', count: completedCount },
                    { name: 'Cancelled', count: cancelledCount }
                ].map(item => (
                    <button
                        key={item.name}
                        type="button"
                        onClick={() => setFilter(item.name)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${filter === item.name
                            ? 'bg-indigo-700 text-white'
                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        {item.name}

                        <span className="text-xs">
                            ({item.count})
                        </span>

                    </button>
                ))}

            </div>

            {/* Interview list */}
            <div className='mt-4 mb-3 font-semibold text-base text-gray-900'>Interview List</div>
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

                {loading ? (
                    <p className="text-center text-gray-500 py-12">
                        Loading interviews...
                    </p>
                ) : error ? (
                    <p className="text-center text-red-600 py-12">
                        {error}
                    </p>
                ) : filteredInterviews.length === 0 ? (
                    <div className="text-center py-14">
                        <FontAwesomeIcon
                            icon={faCalendarCheck}
                            className="text-4xl text-gray-300 mb-4"
                        />

                        <h3 className="text-lg font-semibold text-gray-800">
                            No interviews found
                        </h3>

                        <p className="text-sm text-gray-500 mt-1">
                            Your {filter === 'All' ? '' : filter.toLowerCase()} interviews will appear here.
                        </p>
                    </div>
                ) : (

                    <div className="divide-y divide-gray-100">

                        {filteredInterviews.map(interview => {

                            const application = interview.application || {}
                            const job = application.job || {}

                            return (
                                <div
                                    key={interview._id}
                                    id={`interview-${interview._id}`}
                                    className={`p-5 transition rounded-lg ${interview._id === interviewIdFromURL
                                            ? 'bg-indigo-50 border-2 border-indigo-500 shadow-md'
                                            : 'hover:bg-gray-50'
                                        }`}
                                >

                                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">

                                        {/* Interview details */}
                                        <div className="flex-1">

                                            <div className="flex flex-wrap items-center gap-3 mb-2">

                                                <h3 className="font-semibold text-gray-900 text-lg">
                                                    {job.title || 'Job title unavailable'}
                                                </h3>

                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(interview.status)}`}>
                                                    {interview.status}
                                                </span>

                                            </div>

                                            <p className="text-sm text-gray-600 mb-3">
                                                {job.companyName || 'Company not available'}
                                            </p>

                                            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">

                                                <span>
                                                    <FontAwesomeIcon icon={faCalendarCheck} className="mr-2 text-indigo-600" />
                                                    {formatDate(interview.scheduledAt)}
                                                </span>

                                                <span>
                                                    <FontAwesomeIcon icon={faClock} className="mr-2 text-indigo-600" />
                                                    {formatTime(interview.scheduledAt)}
                                                </span>

                                                <span>
                                                    <FontAwesomeIcon
                                                        icon={interview.interviewMode === 'Online' ? faVideo : faLocationDot}
                                                        className="mr-2 text-indigo-600"
                                                    />
                                                    {interview.interviewMode}
                                                </span>

                                            </div>

                                        </div>

                                        {/* Actions */}
                                        <div className="flex flex-col items-start lg:items-end gap-2">

                                            {interview.status === 'Scheduled' &&
                                                (!interview.confirmationStatus ||
                                                    interview.confirmationStatus === 'Pending') && (
                                                    <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg">
                                                        <FontAwesomeIcon icon={faClock} className="mr-2" />
                                                        Please accept or decline this invitation
                                                    </span>
                                                )}

                                            {interview.status === 'Scheduled' &&
                                                interview.interviewMode === 'Online' &&
                                                interview.meetingLink && (
                                                    <a
                                                        href={interview.meetingLink}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-medium transition"
                                                    >
                                                        <FontAwesomeIcon icon={faVideo} className="mr-2" />
                                                        Join Interview
                                                    </a>
                                                )}

                                            <button
                                                type="button"
                                                onClick={() => setSelectedInterview(interview)}
                                                className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 text-sm font-medium transition"
                                            >
                                                <FontAwesomeIcon icon={faEye} className="mr-2" />
                                                View Details
                                            </button>

                                        </div>

                                    </div>

                                </div>
                            )
                        })}

                    </div>
                )}

            </div>

            {/* Interview Details Modal */}
            {selectedInterview && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">

                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-xl font-bold text-gray-900">
                                Interview Details
                            </h2>

                            <button
                                type="button"
                                onClick={() => setSelectedInterview(null)}
                                className="text-gray-500 hover:text-gray-800 text-xl"
                            >
                                &times;
                            </button>
                        </div>

                        {(() => {
                            const application = selectedInterview.application || {}
                            const job = application.job || {}

                            return (
                                <div className="space-y-4 text-sm">

                                    <div>
                                        <p className="text-gray-500">Job Title</p>
                                        <p className="font-semibold text-gray-900">
                                            {selectedInterview.application?.job?.title || 'Not available'}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-gray-500">Company</p>
                                        <p className="font-semibold text-gray-900">
                                            {selectedInterview.application?.job?.companyName || 'Not available'}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-gray-500">Date</p>
                                            <p className="font-medium text-gray-900">
                                                {formatDate(selectedInterview.scheduledAt)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-gray-500">Time</p>
                                            <p className="font-medium text-gray-900">
                                                {formatTime(selectedInterview.scheduledAt)}
                                            </p>
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-gray-500">Interview Mode</p>
                                        <p className="font-medium text-gray-900">
                                            {selectedInterview.interviewMode}
                                        </p>
                                    </div>

                                    {selectedInterview.interviewMode === 'Online' ? (
                                        <div>
                                            <p className="text-gray-500">Meeting Link</p>
                                            <a
                                                href={selectedInterview.meetingLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-indigo-700 hover:underline break-all"
                                            >
                                                {selectedInterview.meetingLink || 'Not provided'}
                                            </a>
                                        </div>
                                    ) : (
                                        <div>
                                            <p className="text-gray-500">Location</p>
                                            <p className="font-medium text-gray-900">
                                                {selectedInterview.location || 'Not provided'}
                                            </p>
                                        </div>
                                    )}

                                    <div>
                                        <p className="text-gray-500">Notes</p>
                                        <p className="text-gray-700 whitespace-pre-wrap">
                                            {selectedInterview.notes || 'No additional notes'}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-gray-500 mb-1">Interview Status</p>
                                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(selectedInterview.status)}`}>
                                            {selectedInterview.status}
                                        </span>
                                    </div>

                                    <div>
                                        <p className="text-gray-500">Your Response</p>
                                        <p className={`font-semibold ${selectedInterview.confirmationStatus === 'Accepted'
                                            ? 'text-green-600'
                                            : selectedInterview.confirmationStatus === 'Declined'
                                                ? 'text-red-600'
                                                : 'text-yellow-600'
                                            }`}>
                                            {selectedInterview.confirmationStatus || 'Pending'}
                                        </p>
                                    </div>

                                    {selectedInterview.status === 'Scheduled' &&
                                        (!selectedInterview.confirmationStatus ||
                                            selectedInterview.confirmationStatus === 'Pending') && (
                                            <div className="flex gap-3 pt-2">
                                                <button
                                                    onClick={() => handleInterviewResponse(selectedInterview._id, 'Accepted')}
                                                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                                                >
                                                    Accept Interview
                                                </button>

                                                <button
                                                    onClick={() => handleInterviewResponse(selectedInterview._id, 'Declined')}
                                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                                                >
                                                    Decline Interview
                                                </button>
                                            </div>
                                        )}

                                </div>
                            )
                        })()}

                        <div className="flex justify-end mt-6">
                            <button
                                type="button"
                                onClick={() => setSelectedInterview(null)}
                                className="px-5 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium"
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

export default UserInterviews
