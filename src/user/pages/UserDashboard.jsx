import {
  faSearch,
  faIndianRupeeSign,
  faLocationDot,
  faSliders,
  faSuitcase,
  faUser,
  faLaptopHouse,
  faChevronUp,
  faChevronDown
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React, { useEffect, useState } from 'react'
import JobCard from '../../components/JobCard'
import { getJobsAPI } from '../../api/allApi/jobAPI'
import { getMyProfileAPI } from '../../api/allApi/profileAPI'
import { getMySavedJobsAPI, removeSavedJobAPI, saveJobAPI } from '../../api/allApi/savedJobAPI'
import { getMyApplicationsAPI } from '../../api/allApi/applicationAPI'



function UserDashboard() {

  const [username, setUsername] = useState('')
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [keyword, setKeyword] = useState('')
  const [searchedKeyword, setSearchedKeyword] = useState('')
  const [location, setLocation] = useState('')
  const [searchedLocation, setSearchedLocation] = useState('')

  const [selectedWorkModes, setSelectedWorkModes] = useState([])
  const [selectedJobTypes, setSelectedJobTypes] = useState([])
  const [selectedExperienceLevels, setSelectedExperienceLevels] = useState([])
  const [selectedSalary, setSelectedSalary] = useState('')

  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalJobs, setTotalJobs] = useState(0)

  const [showFilters, setShowFilters] = useState(false)

  const [savedJobs, setSavedJobs] = useState([])
  const [savingJobId, setSavingJobId] = useState(null)
  const [saveError, setSaveError] = useState('')

  const [appliedJobIds, setAppliedJobIds] = useState([])
  const [applicationsLoading, setApplicationsLoading] = useState(true)


  //fetch logged-in user's profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getMyProfileAPI()
        setUsername(response.data.user.username)
      } catch (error) {
        console.error('Error fetching profile:', error)
      }
    }
    fetchProfile()
  }, [])

  // Fetch jobs already applied to by the logged-in user
  useEffect(() => {
    const fetchAppliedJobs = async () => {
      try {
        const response = await getMyApplicationsAPI()

        const applications = response.data.applications || []

        const appliedIds = applications.map(
          application => String(application.job?._id)
        )

        setAppliedJobIds(appliedIds)

      } catch (error) {
        console.error('Error fetching applied jobs:', error)
      } finally {
        setApplicationsLoading(false)
      }
    }

    fetchAppliedJobs()
  }, [])

  //fetch jobs
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true)
        setError('')

        //api request
        const response = await getJobsAPI({
          page: currentPage,
          limit: 10,
          ...(searchedKeyword && { keyword: searchedKeyword }),
          ...(searchedLocation && { location: searchedLocation }),
          ...(selectedWorkModes.length > 0 && { workMode: selectedWorkModes.join(',') }),
          ...(selectedJobTypes.length > 0 && { jobType: selectedJobTypes.join(',') }),
          ...(selectedExperienceLevels.length > 0 && { experienceLevel: selectedExperienceLevels.join(',') }),
          ...(selectedSalary && { ...getSalaryParams() })
        })
        setJobs(response.data.jobs)

        setCurrentPage(response.data.pagination.currentPage)
        setTotalPages(response.data.pagination.totalPages)
        setTotalJobs(response.data.pagination.totalJobs)

      } catch (error) {
        console.error(error)
        setError('Failed to fetch jobs')
      }
      finally {
        setLoading(false)
      }
    }
    fetchJobs()
  }, [currentPage, searchedKeyword, searchedLocation, selectedWorkModes, selectedJobTypes, selectedExperienceLevels, selectedSalary])

  //hanle search form submission
  const handleSearch = (e) => {
    e.preventDefault()
    setCurrentPage(1)
    setSearchedKeyword(keyword.trim())
    setSearchedLocation(location.trim())
  }

  //save job
  useEffect(() => {
    const fetchSavedJobs = async () => {
      try {
        const response = await getMySavedJobsAPI()
        setSavedJobs(response.data.savedJobs || [])
      } catch (error) {
        console.error('Unable to fetch saved jobs:', error)
      }
    }

    fetchSavedJobs()
  }, [])
  const handleSaveToggle = async (job) => {
    try {
      setSaveError('')
      setSavingJobId(job._id)

      // Find the saved-job record using the actual job ID
      const existingSavedJob = savedJobs.find(
        savedJob => String(savedJob.job?._id) === String(job._id)
      )

      if (existingSavedJob) {
        // Remove using the SavedJob document ID
        await removeSavedJobAPI(existingSavedJob._id)

        setSavedJobs(prev =>
          prev.filter(item => item._id !== existingSavedJob._id)
        )

      } else {
        // Save the job
        await saveJobAPI(job._id)

        // Fetch updated saved jobs
        const response = await getMySavedJobsAPI()
        setSavedJobs(response.data.savedJobs || [])
      }

    } catch (error) {
      console.error('Unable to update saved job:', error)

      setSaveError(
        error.response?.data?.message || 'Unable to update saved job.'
      )

    } finally {
      setSavingJobId(null)
    }
  }
  // Static options for the filter UI
  const workModes = ['On-site', 'Remote', 'Hybrid']
  const jobTypes = ['Full-time', 'Part-time', 'Internship', 'Contract']
  const experienceLevels = ['Fresher', 'Entry-level', 'Mid-level', 'Senior-level']
  const salaries = ['₹0 - 4 LPA', '₹4 - 8 LPA', '₹8 - 12 LPA', '₹12+ LPA']

  // Reusable filter section UI
  const FilterSection = ({ title, icon, items }) => (
    <div className='border border-[#E7E7F0] p-5 last:border-b-0'>

      <h3 className="flex items-center gap-2 font-semibold text-slate-900 mb-4">
        <FontAwesomeIcon icon={icon} className="text-[#5941C8]" />{title}
      </h3>

      <div className='space-y-3'>
        {items.map((item) => {

          const isWorkMode = title == 'Work Mode'
          const isJobType = title === 'Job Type'
          const isExperienceLevel = title === 'Experience Level'
          const isSalary = title === 'Salary'

          return (
            <label key={item} className='flex items-center gap-3 text-sm text-slate-600 cursor-pointer hover:text-[#5941C8] transition'>
              <input type="checkbox" className='h-4 w-4 accent-[#5941C8] cursor-pointer'
                checked={
                  isWorkMode ? selectedWorkModes.includes(item) :
                    isJobType ? selectedJobTypes.includes(item) :
                      isExperienceLevel ? selectedExperienceLevels.includes(item) :
                        isSalary ? selectedSalary === item :
                          false
                }
                onChange={(e) => {
                  setCurrentPage(1)
                  const isChecked = e.target.checked

                  if (isWorkMode) {
                    if (isChecked) {
                      setSelectedWorkModes(prev => [...prev, item])
                    } else {
                      setSelectedWorkModes(prev => prev.filter(type => type !== item))
                    }
                  }
                  if (isJobType) {
                    if (isChecked) {
                      setSelectedJobTypes(prev => [...prev, item])
                    } else {
                      setSelectedJobTypes(prev => prev.filter(type => type !== item))
                    }
                  }

                  if (isExperienceLevel) {
                    if (isChecked) {
                      setSelectedExperienceLevels(prev => [...prev, item])
                    } else {
                      setSelectedExperienceLevels(prev => prev.filter(type => type !== item))
                    }
                  }

                  if (isSalary) {
                    setSelectedSalary(isChecked ? item : '')
                  }

                }} />
              <span>{item}</span>
            </label>
          )
        })}
      </div>

    </div>
  )

  const getSalaryParams = () => {
    switch (selectedSalary) {
      case '₹0 - 4 LPA':
        return { salaryMin: 0, salaryMax: 4 }

      case '₹4 - 8 LPA':
        return { salaryMin: 4, salaryMax: 8 }

      case '₹8 - 12 LPA':
        return { salaryMin: 8, salaryMax: 12 }

      case '₹12+ LPA':
        return { salaryMin: 12 }

      default:
        return {}
    }
  }

  // Exclude jobs that the user has already applied to
  const availableJobs = jobs
  // .filter(
  //   job => !appliedJobIds.includes(String(job._id))
  // )
  return (
    <div className='min-h-screen bg-gray-50'>


      {/* A. Welcome and job search section */}
      <section className="px-4 sm:px-6 lg:px-8 pt-6 md:pt-8">

        {/* Welcome Banner */}
        <section className="relative overflow-hidden h-27.5 rounded-xl
  bg-linear-to-r from-[#DCDFFF] via-[#E9E9FF] to-[#E4E6FF]
  px-6 md:px-8 flex items-center">

          {/* Welcome text */}
          <div className="relative z-10">
            <h1 className="text-2xl md:text-3xl font-bold text-[#111827] mb-1">
              Welcome back, {username || 'there'}! 👋
            </h1>

            <p className="text-sm md:text-base text-[#1E293B]">
              Discover opportunities that match your skills and career goals.
            </p>
          </div>

          {/* Exact reference illustration */}
          <img
            src="/careerconnect-welcome-illustration.png"
            alt="Woman working on a laptop with a briefcase"
            className="absolute right-0 top-0 h-full w-[403px] max-w-[40%] object-cover object-right"
          />

        </section>


        {/* Job Search Section */}
        <section className="mt-5 bg-white border border-slate-200 rounded-xl shadow-sm p-5">

          {/* Search heading */}
          <div className="flex items-center gap-3 mb-5">

            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
              <FontAwesomeIcon
                icon={faSearch}
                className="text-indigo-700 text-xl"
              />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Find your next opportunity
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Search jobs by title, skills, company or location.
              </p>
            </div>

          </div>

          {/* Search form */}
          <form
            onSubmit={handleSearch}
            className="flex flex-col md:flex-row gap-3"
          >

            {/* Keyword */}
            <div className="relative flex-1">
              <FontAwesomeIcon
                icon={faSearch}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                type="text"
                placeholder="Job title, skills or company"
                className="w-full py-3 pl-11 pr-4 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition"
              />
            </div>

            {/* Location */}
            <div className="relative flex-1">
              <FontAwesomeIcon
                icon={faLocationDot}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                type="text"
                placeholder="Preferred location"
                className="w-full py-3 pl-11 pr-4 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition"
              />
            </div>

            {/* Search button */}
            <button
              type="submit"
              className="bg-indigo-700 hover:bg-indigo-800 text-white font-semibold px-7 py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <FontAwesomeIcon icon={faSearch} />
              Search Jobs
            </button>

          </form>

        </section>


      </section>


      {/* B. Main content - filters and job listings , pagination */}
      <section className='w-full px-4 sm:px-6 lg:px-8 py-8'>

        <div className="flex justify-end lg:hidden mb-4">
          <button type='button' onClick={() => setShowFilters(prev => !prev)}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg bg-white text-gray-700 font-medium hover:bg-gray-50"
          >
            <FontAwesomeIcon icon={faSliders} />Filters
            <FontAwesomeIcon icon={showFilters ? faChevronUp : faChevronDown} className='text-xs' />
          </button>
        </div>
        <div className='grid grid-cols-1 lg:grid-cols-4 gap-8'>

          {/* 1. Filter sidebar */}
          <aside className={`bg-white border border-[#E1E2F0] rounded-xl shadow-sm h-fit
              ${showFilters ? 'block' : 'hidden'}
              lg:block`}>

            {/* Filter heading */}
            <div className="flex items-center justify-between px-5 py-5 border-b border-[#E7E7F0]">
              <h1 className="text-lg font-bold text-slate-900 flex items-center gap-3">
                <span className="w-9 h-9 rounded-lg bg-[#F0EDFF] flex items-center justify-center">
                  <FontAwesomeIcon icon={faSliders} className="text-[#5941C8]" />
                </span>
                Filters
              </h1>

              <button
                type="button"
                className="text-[#5941C8] text-sm font-semibold hover:text-[#3925A8] transition"
                onClick={() => {
                  setCurrentPage(1)
                  setSelectedWorkModes([])
                  setSelectedJobTypes([])
                  setSelectedExperienceLevels([])
                  setSelectedSalary('')
                }}
              >
                Clear All
              </button>
            </div>

            {/* workmode filter */}
            <FilterSection
              title="Work Mode"
              icon={faLaptopHouse}
              items={workModes}
            />

            {/* Job type filter */}
            <FilterSection
              title="Job Type"
              icon={faSuitcase}
              items={jobTypes}
            />

            {/* Experience filter */}
            <FilterSection
              title="Experience Level"
              icon={faUser}
              items={experienceLevels}
            />

            {/* Salary filter */}
            <FilterSection
              title="Salary"
              icon={faIndianRupeeSign}
              items={salaries}
            />

          </aside>

          {/* 2. Job listings */}
          <div className='lg:col-span-3'>

            {/* Job count */}
            <div className='mb-5'>
              <p className='text-sm text-gray-600'>
                {loading || applicationsLoading
                  ? 'Loading jobs...'
                  : `${availableJobs.length} jobs found`}
              </p>
            </div>

            {/* JobCard will be rendered here when we implement fetching */}

            <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
              {/* loading */}
              {(loading || applicationsLoading) && (
                <p className="text-center text-gray-500 py-10">
                  Loading jobs...
                </p>
              )}
              {/* error */}
              {!loading && error && (
                <p className="text-center text-red-500 py-10">{error}</p>
              )}

              {saveError && (
                <p className="text-sm text-red-600 mb-3">
                  {saveError}
                </p>
              )}

              {/* jobs */}
              {!loading && !applicationsLoading && !error && availableJobs.length > 0 && (
                availableJobs.map((job) => {
                  const isSaved = savedJobs.some(
                    savedJob => String(savedJob.job?._id) === String(job._id)
                  )

                  return (
                    <JobCard
                      key={job._id}
                      job={job}
                      dashboardView={true}
                      isSaved={isSaved}
                      saving={savingJobId === job._id}
                      onSaveToggle={handleSaveToggle}
                    />
                  )
                })
              )}

              {/* empty state */}
              {!loading && !applicationsLoading && !error && availableJobs.length === 0 && (
                <p className="text-center text-gray-500 py-10 col-span-full">
                  No new jobs available. Try changing your search or filters!
                </p>
              )}

            </div>

          </div>

        </div>

        {/* 3. Pagination UI */}
        {!loading && !error && totalPages > 1 && (
          <div className='flex justify-center items-center gap-2 mt-10'>

            {/* Previous button */}
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => prev - 1)}
              className={`px-4 py-2 rounded-lg border text-sm ${currentPage === 1
                ? 'cursor-not-allowed text-gray-400 bg-gray-100'
                : 'text-gray-700 hover:bg-gray-100'
                }`}
            >
              &lt;
            </button>

            {/* Page numbers */}
            {Array.from({ length: totalPages }, (_, index) => index + 1).map(page => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`px-4 py-2 rounded-lg border text-sm ${currentPage === page
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
              >
                {page}
              </button>
            ))}

            {/* Next button */}
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => prev + 1)}
              className={`px-4 py-2 rounded-lg border text-sm ${currentPage === totalPages
                ? 'cursor-not-allowed text-gray-400 bg-gray-100'
                : 'text-gray-700 hover:bg-gray-100'
                }`}
            >
              &gt;
            </button>

          </div>

        )
        }
      </section>

    </div>

  )
}

export default UserDashboard