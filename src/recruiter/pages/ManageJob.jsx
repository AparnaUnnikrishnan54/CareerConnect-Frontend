
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  createJobAPI,
  updateJobAPI,
  getMyRecruiterJobByIdAPI,
  generateJobDescriptionAPI
} from '../../api/allApi/jobAPI'



function ManageJob() {
  const { id } = useParams()
  const navigate = useNavigate()

  const isEditing = Boolean(id)

  const [loading, setLoading] = useState(isEditing)
  const [error, setError] = useState('')

  const [generating, setGenerating] = useState(false)


  const [formData, setFormData] = useState({
    title: '',
    location: '',
    jobType: '',
    workMode: '',
    experienceLevel: '',
    salaryMin: '',
    salaryMax: '',
    skills: '',
    description: '',
    responsibilities: '',
    requirements: '',
    applicationDeadline: ''
  })

  // Fetch existing job when editing
  useEffect(() => {
    if (isEditing) {
      fetchJobDetails()
    }
  }, [id])

  const fetchJobDetails = async () => {
    try {
      const response = await getMyRecruiterJobByIdAPI(id)
      const result = response.data || response
      const job = result.job || result

      setFormData({
        title: job.title || '',
        location: job.location || '',
        jobType: job.jobType || '',
        workMode: job.workMode || '',
        experienceLevel: job.experienceLevel || '',
        salaryMin: job.salaryMin ?? '',
        salaryMax: job.salaryMax ?? '',
        skills: job.skills?.join(', ') || '',
        description: job.description || '',
        responsibilities: job.responsibilities?.join('\n') || '',
        requirements: job.requirements?.join('\n') || '',
        applicationDeadline: job.applicationDeadline
          ? job.applicationDeadline.slice(0, 10)
          : ''
      })
    } catch (error) {
      console.error(error)
      setError('Failed to load job details.')
    } finally {
      setLoading(false)
    }
  }

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData({
      ...formData,
      [name]: value
    })
  }

  // Generate job description using AI
  const handleGenerateDescription = async () => {
    setError('')

    // Check whether the required details are entered
    if (
      !formData.title.trim() ||
      !formData.location.trim() ||
      !formData.jobType ||
      !formData.workMode ||
      !formData.experienceLevel ||
      !formData.skills.trim()
    ) {
      setError('Please enter Job Title, Location, Job Type, Work Mode, Experience Level and Required Skills before generating.')
      return
    }

    try {
      setGenerating(true)

      const jobDetails = {
        title: formData.title,
        location: formData.location,
        jobType: formData.jobType,
        workMode: formData.workMode,
        experienceLevel: formData.experienceLevel,
        skills: formData.skills
          .split(',')
          .map(skill => skill.trim())
          .filter(Boolean)
      }

      const response = await generateJobDescriptionAPI(jobDetails)

      const result = response.data || response
      const generated = result.generatedContent

      if (!generated) {
        throw new Error('AI did not return generated content.')
      }

      setFormData(prev => ({
        ...prev,
        description: generated.description || prev.description,
        responsibilities: generated.responsibilities?.join('\n') || prev.responsibilities,
        requirements: generated.requirements?.join('\n') || prev.requirements
      }))

    } catch (error) {
      console.error('AI generation error:', error)

      setError(
        error.response?.data?.message ||
        error.message ||
        'Unable to generate job description. Please try again.'
      )
    } finally {
      setGenerating(false)
    }
  }

  // Submit job form
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const jobData = {
        ...formData,

        // Convert comma-separated skills into an array
        skills: formData.skills
          .split(',')
          .map(skill => skill.trim())
          .filter(Boolean),

        // Convert each line into an array item
        responsibilities: formData.responsibilities
          .split('\n')
          .map(item => item.trim())
          .filter(Boolean),

        requirements: formData.requirements
          .split('\n')
          .map(item => item.trim())
          .filter(Boolean),

        // Convert salary values into numbers
        salaryMin: formData.salaryMin === ''
          ? null
          : Number(formData.salaryMin),

        salaryMax: formData.salaryMax === ''
          ? null
          : Number(formData.salaryMax)
      }

      if (isEditing) {
        await updateJobAPI(id, jobData)
        alert('Job updated successfully.')
      } else {
        await createJobAPI(jobData)
        alert('Job posted successfully.')
      }

      navigate('/recruiter-dashboard/my-jobs')

    } catch (error) {
      console.error(error)
      setError(
        error.response?.data?.message || 'Something went wrong. Please try again.'
      )
    }
  }

  if (loading) {
    return <p className="text-center py-10">Loading job details...</p>
  }

  return (
    <div className="max-w-5xl space-y-6">

      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
          {isEditing ? 'Edit Job Post' : 'Create Job Post'}
        </h1>

        <p className="text-gray-500 mt-2">
          {isEditing
            ? 'Update the details of your job opening.'
            : 'Provide the details to publish a new job opening.'}
        </p>
      </div>

      <div className="border border-gray-200 rounded-xl bg-white p-5 md:p-6">

        <form onSubmit={handleSubmit} className="space-y-5">

          {error && (
            <p className="text-red-600 text-sm">{error}</p>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Job Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Full Stack Developer"
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Location
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Location"
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div>
              <label className="block text-sm font-medium text-gray-800 mb-2">
                Job Type
              </label>
              <select
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
                required
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select job type</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-800 mb-2">
                Work Mode
              </label>
              <select
                name="workMode"
                value={formData.workMode}
                onChange={handleChange}
                required
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select work mode</option>
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Experience Required
            </label>
            <select
              name="experienceLevel"
              value={formData.experienceLevel}
              onChange={handleChange}
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select experience level</option>
              <option value="Fresher">Fresher (0 years)</option>
              <option value="Entry-level">Entry-level (0–2 years)</option>
              <option value="Mid-level">Mid-level (2–5 years)</option>
              <option value="Senior-level">Senior-level (5+ years)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Annual Salary (LPA)
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Minimum Salary
                </label>
                <input
                  type="number"
                  name="salaryMin"
                  value={formData.salaryMin}
                  onChange={handleChange}
                  min="0"
                  step="0.1"
                  placeholder="e.g. 3"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Maximum Salary
                </label>
                <input
                  type="number"
                  name="salaryMax"
                  value={formData.salaryMax}
                  onChange={handleChange}
                  min="0"
                  step="0.1"
                  placeholder="e.g. 5"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <p className="text-xs text-gray-500 mt-2">
              Enter the annual salary in Lakhs Per Annum (LPA).
              Leave empty if salary is not disclosed.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Required Skills
            </label>
            <input
              type="text"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="React, JavaScript, Node.js"
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* AI Job Description Generator */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="font-semibold text-gray-900">
                  <i className="fa-solid fa-wand-magic-sparkles mr-2 text-blue-600"></i>
                  AI Job Description Generator
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Generate a job description, responsibilities and requirements using AI.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGenerateDescription}
                disabled={generating}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-4 py-2.5 rounded-lg font-medium text-sm transition whitespace-nowrap"
              >
                {generating ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                    Generating...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-wand-magic-sparkles mr-2"></i>
                    Generate with AI
                  </>
                )}
              </button>
            </div>
          </div>



          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Job Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              placeholder="Describe the role..."
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Key Responsibilities
            </label>
            <textarea
              name="responsibilities"
              value={formData.responsibilities}
              onChange={handleChange}
              rows={4}
              placeholder="Enter each responsibility on a new line"
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Requirements
            </label>
            <textarea
              name="requirements"
              value={formData.requirements}
              onChange={handleChange}
              rows={4}
              placeholder="Enter each requirement on a new line"
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Application Deadline
            </label>
            <input
              type="date"
              name="applicationDeadline"
              value={formData.applicationDeadline}
              onChange={handleChange}
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3">

            <button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-semibold transition"
            >
              {isEditing ? 'Save Changes' : 'Post Job'}
            </button>

            {isEditing && (
              <button
                type="button"
                onClick={() => navigate('/recruiter-dashboard/my-jobs')}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-lg font-semibold transition"
              >
                Cancel
              </button>
            )}

          </div>

        </form>
      </div>
    </div>
  )
}

export default ManageJob
