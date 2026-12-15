import {
  faEnvelope,
  faFilePdf,
  faPhone,
  faUser,
  faExternalLinkAlt
} from '@fortawesome/free-solid-svg-icons'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React from 'react'
import { useState } from 'react'
import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getMyProfileAPI } from '../../api/allApi/profileAPI'
import { applyForJobAPI } from '../../api/allApi/applicationAPI'


function ApplicationForm() {
  const [user, setUser] = useState(null)//stores the logged-in user's profile
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [coverLetter, setCoverLetter] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitSuccess, setSubmitSuccess] = useState('')

  const navigate = useNavigate()
  const { id: jobId } = useParams()

  const handleSubmit = async (e) => {
    e.preventDefault()

    setSubmitError('')
    setSubmitSuccess('')
    if (!user?.resume) {
      setSubmitError('Please upload your resume before applying.')
      return
    }
    try {
      setSubmitting(true)
      // Submit application to backend
      const response = await applyForJobAPI(jobId, { coverLetter: coverLetter.trim() })
      // Show success message
      setSubmitSuccess(response.data.message || 'Application submitted successfully!')

      setTimeout(() => {
        navigate('/user-dashboard/applicationSuccess')
      }, 1000)



    } catch (err) {
      setSubmitError(
        err.response?.data?.message ||
        'Unable to submit your application. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getMyProfileAPI()
        setUser(response.data.user)
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load your profile.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])


  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <p className="text-sm text-gray-500 text-center">
          Loading your profile...
        </p>
      </div>
    )
  }
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 md:p-6">

      {/* Heading */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">
          Apply for this Job
        </h2>

        <p className="text-sm text-gray-500 mt-2 leading-6">
          Review your details before submitting your application.
        </p>
      </div>

      {error && (
        <p className="bg-red-50 text-red-600 border border-red-200 rounded-lg p-3 text-sm">
          {error}
        </p>
      )}
      <form className="space-y-5" onSubmit={handleSubmit}>

        {/* Applicant Details */}
        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-4">
            Applicant Information
          </h3>

          <div className="space-y-4">

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>

              <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
                <FontAwesomeIcon icon={faUser} className="text-gray-400" />

                <span className="text-sm text-gray-700">
                  {user?.username || 'Name not available'}
                </span>
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>

              <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
                <FontAwesomeIcon icon={faEnvelope} className="text-gray-400" />

                <span className="text-sm text-gray-700">
                  {user?.email || 'Email not available'}
                </span>
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>

              <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
                <FontAwesomeIcon icon={faPhone} className="text-gray-400" />

                <span className="text-sm text-gray-700">
                  {user?.phone || 'Phone number not provided'}
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* Resume */}
        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-3">
            Resume
          </h3>

          {user?.resume ? (
            <div className="flex items-center justify-between gap-3 bg-blue-50 border border-blue-100 rounded-lg p-4">

              <div className="flex items-center gap-3 min-w-0">
                <FontAwesomeIcon
                  icon={faFilePdf}
                  className="text-red-500 text-2xl"
                />

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-800">
                    Your uploaded resume
                  </p>

                  <p className="text-xs text-green-600 mt-1">
                    Ready to submit
                  </p>
                </div>
              </div>

              <a
                href={`${import.meta.env.VITE_API_URL}${user.resume}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 font-medium hover:underline shrink-0"
              >
                View
              </a>

            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">

              <p className="text-sm text-red-700 mb-1">
                You haven't uploaded a resume yet.
                <Link
                  to="/user-dashboard/profile"
                  className="text-sm text-blue-500 font-semibold hover:underline"
                >
                  {' '}Upload Resume
                </Link>
              </p>

            </div>
          )
          }
          <Link
            to="/user-dashboard/profile"
            className="inline-flex items-center gap-2 text-sm text-blue-600 font-medium mt-3 hover:underline"
          >
            Update Resume
            <FontAwesomeIcon icon={faExternalLinkAlt} className="text-xs" />
          </Link>
        </div>

        {/* Cover Letter */}
        <div>
          <label
            htmlFor="coverLetter"
            className="block text-sm font-semibold text-gray-700 mb-2"
          >
            Cover Letter
            <span className="font-normal text-gray-400"> (Optional)</span>
          </label>

          <textarea value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)}
            id="coverLetter"
            rows={4}
            placeholder="Briefly introduce yourself and explain why you're suitable for this role..."
            className="w-full border border-gray-200 rounded-lg p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-y"
          />
        </div>

        {submitError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
            {submitError}
          </div>
        )}

        {submitSuccess && (
          <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg p-3">
            {submitSuccess}
          </div>
        )}

        {/* Submit */}
        <button disabled={submitting || !user?.resume}
          type="submit"
          className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          {submitting ? 'Submitting...' : 'Submit Application'}
        </button>

        <p className="text-xs text-center text-gray-500">
          Your profile information and uploaded resume will be shared with the recruiter.
        </p>

      </form>

    </div>
  )
}

export default ApplicationForm