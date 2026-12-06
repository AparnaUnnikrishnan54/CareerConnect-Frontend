
import {
  faBriefcase,
  faCheckCircle,
  faIndianRupeeSign,
  faLocationDot,
  faLaptopHouse,
  faCalendarDays
} from '@fortawesome/free-solid-svg-icons'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React from 'react'

function JobDescription({ job }) {

  // Format salary
  const formatSalary = () => {
    const min = job.salaryMin
    const max = job.salaryMax

    if (min == null && max == null) return 'Not disclosed'
    if (min != null && max != null) return `₹${min} - ₹${max} LPA`
    if (min != null) return `₹${min}+ LPA`

    return `Up to ₹${max} LPA`
  }

  // Format application deadline
  const formatDeadline = () => {
    if (!job.applicationDeadline) return 'Not specified'

    return new Date(job.applicationDeadline).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

 const logoPath = job.postedBy?.companyLogo

const companyLogo = logoPath
    ? logoPath.startsWith('http')
        ? logoPath
        : `${import.meta.env.VITE_API_URL}${logoPath}`
    : null

  const skills = job.skills || job.requiredSkills || []

  return (
    <div className="space-y-5">

      {/* Job Header */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 md:p-7">

        <div className="flex items-start gap-4">

          {/* Company Logo */}
          <div className="w-16 h-16 shrink-0 rounded-xl bg-blue-50 flex items-center justify-center overflow-hidden">

            {companyLogo ? (
              <img
                src={companyLogo}
                alt={`${job.companyName} logo`}
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="text-2xl font-bold text-blue-600">
                {job.companyName?.charAt(0)?.toUpperCase() || 'C'}
              </span>
            )}

          </div>

          {/* Job Information */}
          <div className="min-w-0 flex-1">

            <p className="text-blue-600 font-semibold text-sm mb-1">
              {job.companyName}
            </p>

            <h1 className="text-xl md:text-2xl font-bold text-gray-900 break-words">
              {job.title}
            </h1>

            <p className="text-sm text-gray-500 mt-2">
              {job.experienceLevel}
            </p>

          </div>

        </div>

        {/* Job Highlights */}
        <div className="flex flex-wrap gap-x-5 gap-y-3 mt-6 text-sm text-gray-600">

          <span className="flex items-center gap-2">
            <FontAwesomeIcon icon={faLocationDot} className="text-blue-600" />
            {job.location}
          </span>

          <span className="flex items-center gap-2">
            <FontAwesomeIcon icon={faBriefcase} className="text-blue-600" />
            {job.jobType}
          </span>

          <span className="flex items-center gap-2">
            <FontAwesomeIcon icon={faLaptopHouse} className="text-blue-600" />
            {job.workMode}
          </span>

        </div>

        {/* Required Skills */}
        {skills.length > 0 && (
          <div className="border-t border-gray-100 mt-5 pt-5">

            <h3 className="text-sm font-semibold text-gray-800 mb-3">
              Required Skills
            </h3>

            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <span
                  key={index}
                  className="bg-blue-50 text-blue-700 border border-blue-100 text-xs font-medium px-3 py-2 rounded-lg"
                >
                  {skill}
                </span>
              ))}
            </div>

          </div>
        )}

      </div>

      {/* Job Description */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 md:p-7 space-y-7">

        {/* About the Role */}
        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-3">
            About the Role
          </h2>

          <p className=" text-gray-700 leading-7 whitespace-pre-line">
            {job.description || 'No description provided.'}
          </p>
        </section>

        {/* Responsibilities */}
        {job.responsibilities?.length > 0 && (
          <section>

            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Key Responsibilities
            </h2>

            <ul className="space-y-3">

              {job.responsibilities.map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3  text-gray-700 leading-6"
                >
                  <FontAwesomeIcon
                    icon={faCheckCircle}
                    className="text-blue-600 mt-1 shrink-0"
                  />

                  <span>{item}</span>
                </li>
              ))}

            </ul>

          </section>
        )}

        {/* Requirements */}
        {job.requirements?.length > 0 && (
          <section>

            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Requirements
            </h2>

            <ul className="space-y-3">

              {job.requirements.map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3  text-gray-700 leading-6"
                >
                  <FontAwesomeIcon
                    icon={faCheckCircle}
                    className="text-blue-600 mt-1 shrink-0"
                  />

                  <span>{item}</span>
                </li>
              ))}

            </ul>

          </section>
        )}

        {/* Job Overview */}
        <section className="border-t border-gray-100 pt-6">

          <h2 className="text-lg font-bold text-gray-900 mb-4">
            Job Overview
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

            <OverviewItem
              label="Job Type"
              value={job.jobType}
              icon={faBriefcase}
            />

            <OverviewItem
              label="Experience"
              value={job.experienceLevel}
              icon={faCheckCircle}
            />

            <OverviewItem
              label="Salary"
              value={formatSalary()}
              icon={faIndianRupeeSign}
            />

            <OverviewItem
              label="Work Mode"
              value={job.workMode}
              icon={faLaptopHouse}
            />

          </div>

          <div className="flex items-center gap-2 mt-5 text-sm text-gray-600">
            <FontAwesomeIcon icon={faCalendarDays} className="text-blue-600" />

            <span>
              Application Deadline:
              <strong className="text-gray-800 ml-1">
                {formatDeadline()}
              </strong>
            </span>
          </div>

        </section>

      </div>

    </div>
  )
}

// Reusable overview item
function OverviewItem({ label, value, icon }) {
  return (
    <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">

      <div className="flex items-center gap-2 mb-2">
        <FontAwesomeIcon icon={icon} className="text-blue-600 text-sm" />

        <p className="text-xs text-gray-500">
          {label}
        </p>
      </div>

      <p className="text-sm font-semibold text-gray-900">
        {value || 'Not specified'}
      </p>

    </div>
  )
}

export default JobDescription
