import { faLocationDot } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React from 'react'
import { useNavigate } from 'react-router-dom'
import { faBookmark as faSolidBookmark } from '@fortawesome/free-solid-svg-icons'
import { faBookmark as faRegularBookmark } from '@fortawesome/free-regular-svg-icons'




function JobCard({ job, isSaved = false, onSaveToggle, saving = false ,dashboardView = false}) {

  const navigate = useNavigate()

  // Navigate to job details
 const handleCardClick = () => {
    if (dashboardView) {
        navigate(`/user-dashboard/jobs/${job._id}`)
    } else {
        navigate(`/jobs/${job._id}`)
    }
}

  // Save button should not trigger card navigation
  const handleSaveClick = (e) => {
    e.stopPropagation()
    onSaveToggle?.(job)
  }

  // company logo fallback
  const logoPath = job.postedBy?.companyLogo

const companyLogo = logoPath
    ? logoPath.startsWith('http')
        ? logoPath
        : `${import.meta.env.VITE_API_URL}${logoPath}`
    : null

  const formatSalary = () => {
    const min = job.salaryMin
    const max = job.salaryMax

    if (min == null && max == null) {
        return 'Salary not disclosed'
    }
    if (min != null && max != null) {
        return `₹${min} - ₹${max} LPA`
    }
    if (min != null) {
        return `₹${min}+ LPA`
    }
    return `Up to ₹${max} LPA`
}


  return (
    <div className="bg-white border border-[#E8E5E4] rounded-xl p-5 hover:border-[#F0C9BE] hover:shadow-md transition duration-300 cursor-pointer"
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter') handleCardClick()
      }}
      role="button"
      tabIndex={0}>

      {/* Logo, job information and bookmark */}
      <div className="flex items-start gap-4">

        {/* Company logo / first letter */}
        <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-[#FCE4DF] flex items-center justify-center">
          {companyLogo ? (
            <img
              src={companyLogo}
              alt={`${job.companyName} logo`}
              className="w-full h-full object-contain"
            />
          ) : (
            <span className="text-xl font-bold text-[#C2410C]">
              {job.companyName?.charAt(0)?.toUpperCase() || 'C'}
            </span>
          )}
        </div>

        {/* Job information */}
        <div className="flex-1 min-w-0">

          {/* Job title */}
          <h3 className="text-xl  font-bold text-gray-900 leading-snug break-words">
            {job.title}
          </h3>

          {/* Company name */}
          <p className="text-base font-medium text-gray-600 mt-1 break-words">
            {job.companyName}
          </p>

          {/* Location */}
          <span className="flex items-center mt-2 gap-2 text-sm text-gray-600">
            <FontAwesomeIcon icon={faLocationDot} className='text-xs' />
            {job.location}
          </span>

        </div>

        {/* Bookmark */}
         <button
          type="button"
          onClick={handleSaveClick}
          disabled={saving}
          title={isSaved ? 'Remove Saved Job' : 'Save Job'}
          aria-label={isSaved ? 'Remove saved job' : 'Save job'}
          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition disabled:opacity-50 ${
            isSaved
              ? 'bg-[#FCE4DF] text-[#C2410C]'
              : 'bg-gray-50 text-gray-500 hover:bg-[#FCE4DF] hover:text-[#C2410C]'
          }`}
        >
          <FontAwesomeIcon
            icon={isSaved ? faSolidBookmark : faRegularBookmark}
          />
        </button>
      </div>


      {/* Salary & job type*/}
      <div className="border-t border-[#F0ECEA] mt-4 pt-3 flex justify-between">


        <p className="text-sm font-semibold text-gray-700">
          {formatSalary()}
        </p>
        <span className="text-sm text-gray-500">
          {job.jobType}
        </span>
      </div>

    </div>
  )
}

export default JobCard

