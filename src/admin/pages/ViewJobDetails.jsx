
import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons'
import { toast } from 'react-toastify'
import { getAdminJobByIdAPI } from '../../api/allApi/adminAPI'
import JobDescription from '../../components/JobDescription'

function ViewJobDetails() {

    const { id } = useParams()

    const [job, setJob] = useState(null)
    const [loading, setLoading] = useState(true)

    // Fetch selected job details
    const fetchJobDetails = async () => {
        try {
            setLoading(true)

            const response = await getAdminJobByIdAPI(id)

            setJob(response.data.job)

        } catch (error) {
            console.error(error)

            toast.error(
                error.response?.data?.message || 'Failed to fetch job details'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchJobDetails()
    }, [id])

    if (loading) {
        return (
            <div className="text-center py-16 text-gray-500">
                Loading job details...
            </div>
        )
    }

    if (!job) {
        return (
            <div className="text-center py-16">
                <p className="text-gray-600 mb-4">Job not found.</p>

                <Link
                    to="/admin-dashboard/alljobs"
                    className="text-blue-600 hover:underline"
                >
                    Back to Manage Jobs
                </Link>
            </div>
        )
    }

    return (
        <div className="space-y-6">

            {/* Back Button */}
            <Link
                to="/admin-dashboard/alljobs"
                className="inline-flex items-center gap-2 text-gray-600 hover:text-blue-600 text-sm font-medium"
            >
                <FontAwesomeIcon icon={faArrowLeft} />
                Back to Manage Jobs
            </Link>

            {/* Job Description */}
            <JobDescription job={job} />

        </div>
    )
}

export default ViewJobDetails
