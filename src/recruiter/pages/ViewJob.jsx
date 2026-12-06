
import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import JobDescription from '../../components/JobDescription'
import { faArrowLeft, faPen, faTrash } from '@fortawesome/free-solid-svg-icons'
import { deleteJobAPI, getMyRecruiterJobByIdAPI } from '../../api/allApi/jobAPI'

function ViewJob() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch job details
  const fetchJob = async () => {
    try {
      const response = await getMyRecruiterJobByIdAPI(id)
      const result = response.data || response
      setJob(result.job || result)
    } catch (error) {
      console.error(error)
      setError('Failed to fetch job details.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJob()
  }, [id])

  // Delete job
  const handleDeleteJob = async () => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this job?'
    )

    if (!confirmDelete) return

    try {
      await deleteJobAPI(id)
      alert('Job deleted successfully.')
      navigate('/recruiter-dashboard/my-jobs')
    } catch (error) {
      console.error(error)
      alert('Failed to delete job.')
    }
  }

  if (loading) {
    return <p className="text-center py-10">Loading job details...</p>
  }

  if (error || !job) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-2xl font-semibold text-gray-800">
          Job Not Found
        </h1>
        <Link to="/recruiter-dashboard/my-jobs" className="text-blue-600 mt-4">
          Back to My Job Posts
        </Link>
      </div>
    )
  }

  // Map backend fields to the JobDescription component's existing fields
  const jobDetails = {
    ...job,
    company: job.companyName,
    type: job.jobType,
    experience: job.experienceLevel,
    salary:
      job.salaryMin != null && job.salaryMax != null
        ? `₹${job.salaryMin} - ${job.salaryMax} LPA`
        : job.salaryMin != null
          ? `₹${job.salaryMin} LPA`
          : job.salaryMax != null
            ? `Up to ₹${job.salaryMax} LPA`
            : 'Not disclosed'
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

        <div>
          <Link
            to="/recruiter-dashboard/my-jobs"
            className="text-blue-600 text-sm hover:text-blue-800"
          >
            <FontAwesomeIcon icon={faArrowLeft} /> Back to My Job Posts
          </Link>

          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mt-3">
            Job Details
          </h1>
        </div>

        <div className="flex gap-3">
          <Link
            to={`/recruiter-dashboard/edit-job/${job._id}`}
            className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold"
          >
            <FontAwesomeIcon icon={faPen} />
            Edit Job
          </Link>

          <button
            onClick={handleDeleteJob}
            className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold"
          >
            <FontAwesomeIcon icon={faTrash} />
            Delete Job
          </button>
        </div>

      </div>

      <JobDescription job={jobDetails} />

    </div>
  )
}

export default ViewJob
