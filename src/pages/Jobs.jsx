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
import JobCard from '../components/JobCard'
import { getJobsAPI } from '../api/allApi/jobAPI'
import Navbar from '../components/Navbar'

function Jobs() {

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


  // Static options for the filter UI
  const workModes = ['On-site', 'Remote', 'Hybrid']
  const jobTypes = ['Full-time', 'Part-time', 'Internship', 'Contract']
  const experienceLevels = ['Fresher', 'Entry-level', 'Mid-level', 'Senior-level']
  const salaries = ['₹0 - 4 LPA', '₹4 - 8 LPA', '₹8 - 12 LPA', '₹12+ LPA']

  // Reusable filter section UI
  const FilterSection = ({ title, icon, items }) => (
    <div className='border border-gray-100 p-5'>

      <h3 className="flex items-center gap-2 font-semibold text-gray-800 mb-4">
        <FontAwesomeIcon icon={icon} className="text-blue-600" />{title}
      </h3>

      <div className='space-y-3'>
        {items.map((item) => {

          const isWorkMode = title == 'Work Mode'
          const isJobType = title === 'Job Type'
          const isExperienceLevel = title === 'Experience Level'
          const isSalary = title === 'Salary'

          return (
            <label key={item} className='flex items-center gap-3 text-sm text-gray-600 cursor-pointer'>
              <input type="checkbox" className='h-4 w-4 accent-blue-600'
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

  return (
 
   
      <div className='min-h-screen bg-gray-50'>

        {/* A. Heading and search section */}
        <section>

          {/* Page heading */}
          <div className='w-full px-8 pt-8 md:pt-10'>
            <h1 className='text-3xl text-gray-900 font-bold mb-2'>
              Find Your Dream Job Here
            </h1>
          </div>

          {/* Job search UI */}
          <form onSubmit={handleSearch}
            className='max-w-7xl  bg-white rounded-xl shadow-md p-3 flex flex-col gap-3 md:flex-row mx-8'>
            <div className='relative flex-1'>
              <FontAwesomeIcon icon={faSearch} className='absolute text-gray-400 left-4 top-1/2 -translate-y-1/2' />
              <input value={keyword} onChange={(e) => setKeyword(e.target.value)}
                type="text" placeholder='Job title, keyword or company' className='w-full flex-1 px-3 py-3 pl-11 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500' />
            </div>
            <div className='relative flex-1'>
              <FontAwesomeIcon icon={faLocationDot} className='absolute text-gray-400 left-4 top-1/2 -translate-y-1/2' />
              <input value={location} onChange={(e) => setLocation(e.target.value)}
                type="text" placeholder='Location' className='w-full flex-1 py-3 px-3 pl-11 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500' />
            </div>
            <button type="submit" className=' bg-blue-600 text-white py-3 md:px-4 rounded-lg font-semibold hover:bg-blue-700'>
              <FontAwesomeIcon icon={faSearch} />
            </button>

          </form>
        </section>

        {/* B. Main content - filters and job listings , pagination */}
        <section className='w-full px-8 py-10'>

          <div className="flex justify-end lg:hidden mb-4">
            <button type='button' onClick={()=>setShowFilters(prev=>!prev)}
              className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg bg-white text-gray-700 font-medium hover:bg-gray-50"
              >
              <FontAwesomeIcon icon={faSliders}/>Filters
              <FontAwesomeIcon icon={showFilters?faChevronUp:faChevronDown} className='text-xs'/>
            </button>
          </div>
          <div className='grid grid-cols-1 lg:grid-cols-4 gap-8'>

            {/* 1. Filter sidebar */}
            <aside className={`bg-white border border-gray-200 rounded-xl shadow-sm h-fit
              ${showFilters ? 'block' : 'hidden'}
              lg:block`}>

              {/* Filter heading */}
              <div className='flex items-center justify-between p-5 border border-gray-100'>
                <h1 className='text-lg font-bold text-gray-900'>
                  <FontAwesomeIcon icon={faSliders} />
                  {' '}Filter
                </h1>

                <button type='button' className='text-blue-500 text-sm'
                  onClick={() => {
                    setCurrentPage(1)
                    setSelectedWorkModes([])
                    setSelectedJobTypes([])
                    setSelectedExperienceLevels([])
                    setSelectedSalary('')
                  }}>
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
                  {loading ? 'Loading jobs...' : `${totalJobs} jobs found`}
                </p>
              </div>

              {/* JobCard will be rendered here when we implement fetching */}

              <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
                {/* loading */}
                {loading && (
                  <p className="text-center text-gray-500 py-10">Loading jobs...</p>
                )}
                {/* error */}
                {!loading && error && (
                  <p className="text-center text-red-500 py-10">{error}</p>
                )}
                {/* jobs */}
                {!loading && !error && jobs.length > 0 && (
                  jobs.map((job) => (
                    <JobCard
                      key={job._id}
                      job={job}
                    />
                  ))
                )}
                {/* empty state */}
                {!loading && !error && jobs.length === 0 && (
                  <p className="text-center text-gray-500 py-10">No jobs found...</p>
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

export default Jobs