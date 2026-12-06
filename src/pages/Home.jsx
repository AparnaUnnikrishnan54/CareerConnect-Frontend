import {
  faArrowRight,
  faBuilding,
  faBriefcase,
  faChartLine,
  faComputer,
  faHandshake,
  faLocationDot,
  faPalette,
  faRocket,
  faSackDollar,
  faSearch
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import JobCard from '../components/JobCard'
import { getJobsAPI } from '../api/allApi/jobAPI'


function Home() {

  return (
    <>

      {/* TOP SECTION */}
      <section className="bg-blue-50 px-6 py-20 md:py-28">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 items-center gap-12">

          {/* LEFT CONTENT */}
          <div className="text-center lg:text-left">

            <p className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-5">
              Welcome to CareerConnect
            </p>

            <h1 className="text-gray-900 font-bold text-4xl sm:text-5xl lg:text-6xl leading-tight mb-6">
              Find Talent.
              <span className="text-blue-600"> Discover Opportunities.</span>
            </h1>

            <p className="text-gray-600 text-base md:text-lg leading-8 max-w-xl mx-auto lg:mx-0 mb-9">
              Connecting skilled professionals with opportunities and helping
              businesses find the right talent to grow. Take your next step
              with CareerConnect.
            </p>

            {/* CTA BUTTONS */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">

              <Link
                to="/jobs"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-7 py-3.5 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Explore Jobs
                <FontAwesomeIcon icon={faArrowRight} />
              </Link>

              <Link
                to="/register?role=recruiter"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-gray-800 border border-gray-300 px-7 py-3.5 rounded-lg font-semibold hover:border-blue-500 hover:text-blue-600 transition"
              >
                <FontAwesomeIcon icon={faBuilding} />
                Hire Talent
              </Link>

            </div>

            <p className="text-gray-500 text-sm mt-6">
              Opportunities for professionals. Solutions for employers.
            </p>

          </div>

          {/* RIGHT IMAGE */}
          <div className="flex justify-center lg:justify-end">

            <img
              src="/woman-working-with-computer-bright-colorful-vector-illustration-removebg-preview.png"
              alt="Professional working on a computer"
              className="w-full max-w-md lg:max-w-xl h-auto object-contain"
            />

          </div>

        </div>
      </section>

      {/* JOB SEEKERS AND RECRUITERS SECTION */}
      <section className="bg-white px-6 py-16 md:py-20">
        <div className="max-w-7xl mx-auto">

          {/* SECTION HEADING */}
          <div className="text-center mb-12">
            <p className="text-blue-600 font-semibold mb-3">
              BUILT FOR EVERYONE
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Opportunities for Everyone
            </h2>

            <p className="text-gray-600 max-w-2xl mx-auto">
              Whether you're looking for your next career opportunity or
              searching for the right talent, CareerConnect brings you together.
            </p>
          </div>

          {/* CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

            {/* JOB SEEKER CARD */}
            <div className="border border-gray-200 rounded-xl p-8 hover:shadow-lg hover:border-blue-300 transition">

              <div className="bg-blue-100 text-blue-600 w-14 h-14 rounded-lg flex items-center justify-center mb-6">
                <FontAwesomeIcon icon={faBriefcase} className="text-2xl" />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-3">
                For Job Seekers
              </h3>

              <p className="text-gray-600 leading-7 mb-6">
                Discover opportunities that match your skills, apply for
                jobs and keep track of your applications in one place.
              </p>

              <Link
                to="/jobs"
                className="inline-flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-800 transition"
              >
                Explore Opportunities
                <FontAwesomeIcon icon={faArrowRight} />
              </Link>

            </div>

            {/* RECRUITER CARD */}
            <div className="border border-gray-200 rounded-xl p-8 hover:shadow-lg hover:border-blue-300 transition">

              <div className="bg-purple-100 text-purple-600 w-14 h-14 rounded-lg flex items-center justify-center mb-6">
                <FontAwesomeIcon icon={faBuilding} className="text-2xl" />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-3">
                For Recruiters
              </h3>

              <p className="text-gray-600 leading-7 mb-6">
                Connect with potential candidates, publish job openings
                and manage applications through a simple recruitment platform.
              </p>

              <Link
                to="/register?role=recruiter"
                className="inline-flex items-center gap-2 text-purple-600 font-semibold hover:text-purple-800 transition"
              >
                Start Hiring
                <FontAwesomeIcon icon={faArrowRight} />
              </Link>

            </div>

          </div>
        </div>
      </section>


      {/* CATEGORIES SECTION */}
      <section id='categories' className='px-6 py-20 bg-white'>
        <div className='max-w-7xl mx-auto'>

          <div className="text-center mb-12">
            <p className="text-blue-600 font-semibold mb-3">
              EXPLORE CAREER PATHS
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Explore Jobs by Category
            </h2>

            <p className="text-gray-600 max-w-2xl mx-auto">
              Browse opportunities across different industries and find
              a career path that matches your interests and skills.
            </p>
          </div>

          {/* cards */}
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>

            <div className='border border-gray-200 rounded-xl p-6 hover:shadow-lg hover:border-blue-300 transition'>
              <div className='bg-blue-100 text-blue-600 w-14 h-14 rounded-lg flex items-center justify-center mb-5'>
                <FontAwesomeIcon icon={faComputer} className='text-2xl' />
              </div>
              <h3 className='text-lg font-bold text-gray-900 mb-2'>Software Development</h3>
              <p className="text-gray-600 text-sm leading-6 mb-4">Build applications, websites, and software solutions.</p>
              <Link to="/jobs" className="text-blue-600 font-semibold text-sm">Explore Jobs <FontAwesomeIcon icon={faArrowRight} /> </Link>
            </div>

            <div className='border border-gray-200 rounded-xl p-6 hover:shadow-lg hover:border-blue-300 transition'>
              <div className='bg-purple-100 text-purple-600 w-14 h-14 rounded-lg flex items-center justify-center mb-5'>
                <FontAwesomeIcon icon={faPalette} className='text-2xl' />
              </div>
              <h3 className='text-lg font-bold text-gray-900 mb-2'>Design</h3>
              <p className="text-gray-600 text-sm leading-6 mb-4">Create engaging digital experiences and visual designs.</p>
              <Link to="/jobs" className="text-blue-600 font-semibold text-sm">Explore Jobs <FontAwesomeIcon icon={faArrowRight} /> </Link>
            </div>

            <div className='border border-gray-200 rounded-xl p-6 hover:shadow-lg hover:border-blue-300 transition'>
              <div className='bg-orange-100 text-orange-600 w-14 h-14 rounded-lg flex items-center justify-center mb-5'>
                <FontAwesomeIcon icon={faChartLine} className='text-2xl' />
              </div>
              <h3 className='text-lg font-bold text-gray-900 mb-2'>Marketing</h3>
              <p className="text-gray-600 text-sm leading-6 mb-4">Grow brands through digital marketing and strategy.</p>
              <Link to="/jobs" className="text-blue-600 font-semibold text-sm">Explore Jobs <FontAwesomeIcon icon={faArrowRight} /> </Link>
            </div>

            <div className='border border-gray-200 rounded-xl p-6 hover:shadow-lg hover:border-blue-300 transition'>
              <div className='bg-green-100 text-green-600 w-14 h-14 rounded-lg flex items-center justify-center mb-5'>
                <FontAwesomeIcon icon={faSackDollar} className='text-2xl' />
              </div>
              <h3 className='text-lg font-bold text-gray-900 mb-2'>Finance</h3>
              <p className="text-gray-600 text-sm leading-6 mb-4">Discover roles in accounting, banking, and finance.</p>
              <Link to="/jobs" className="text-blue-600 font-semibold text-sm">Explore Jobs <FontAwesomeIcon icon={faArrowRight} /> </Link>
            </div>

          </div>

        </div>
      </section>


      {/* HOW IT WORKS SECTION */}
      <section className="bg-gray-50 px-6 py-20">
        <div className="max-w-7xl mx-auto">

          {/* HEADING */}
          <div className="text-center mb-12">
            <p className="text-blue-600 font-semibold mb-3">
              SIMPLE AND STRAIGHTFORWARD
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How CareerConnect Works
            </h2>

            <p className="text-gray-600 max-w-2xl mx-auto">
              A simple process to help job seekers find opportunities
              and recruiters connect with the right talent.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

            {/* JOB SEEKER WORKFLOW */}
            <div className="bg-white border border-gray-200 rounded-xl p-7 md:p-8">

              <h3 className="text-xl font-bold text-gray-900 mb-7">
                For Job Seekers
              </h3>

              <div className="space-y-7">

                {[
                  {
                    number: '01',
                    title: 'Create Your Account',
                    description: 'Register and set up your professional profile.'
                  },
                  {
                    number: '02',
                    title: 'Explore Opportunities',
                    description: 'Browse jobs that match your skills and interests.'
                  },
                  {
                    number: '03',
                    title: 'Apply for Jobs',
                    description: 'Submit applications and share your resume.'
                  },
                  {
                    number: '04',
                    title: 'Track Applications',
                    description: 'Stay updated on your application progress.'
                  }
                ].map((step) => (
                  <div key={step.number} className="flex gap-4">

                    <div className="shrink-0 w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
                      {step.number}
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 mb-1">
                        {step.title}
                      </h4>

                      <p className="text-sm text-gray-600 leading-6">
                        {step.description}
                      </p>
                    </div>

                  </div>
                ))}

              </div>
            </div>

            {/* RECRUITER WORKFLOW */}
            <div className="bg-white border border-gray-200 rounded-xl p-7 md:p-8">

              <h3 className="text-xl font-bold text-gray-900 mb-7">
                For Recruiters
              </h3>

              <div className="space-y-7">

                {[
                  {
                    number: '01',
                    title: 'Register as a Recruiter',
                    description: 'Create your recruiter account on CareerConnect.'
                  },
                  {
                    number: '02',
                    title: 'Complete Verification',
                    description: 'Get your recruiter account reviewed and verified.'
                  },
                  {
                    number: '03',
                    title: 'Post Job Openings',
                    description: 'Publish opportunities for potential candidates.'
                  },
                  {
                    number: '04',
                    title: 'Manage Applicants',
                    description: 'Review applications and manage the hiring process.'
                  }
                ].map((step) => (
                  <div key={step.number} className="flex gap-4">

                    <div className="shrink-0 w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-sm">
                      {step.number}
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 mb-1">
                        {step.title}
                      </h4>

                      <p className="text-sm text-gray-600 leading-6">
                        {step.description}
                      </p>
                    </div>

                  </div>
                ))}

              </div>
            </div>

          </div>
        </div>
      </section>




      {/* WHY CAREERCONNECT SECTION */}
      <section id="about" className="bg-white px-6 py-20">
        <div className="max-w-7xl mx-auto">

          {/* SECTION HEADING */}
          <div className="text-center mb-12">
            <p className="text-blue-600 font-semibold mb-3">
              WHY CAREERCONNECT?
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Making Recruitment Simpler
            </h2>

            <p className="text-gray-600 max-w-2xl mx-auto">
              A platform designed to make job discovery and recruitment
              more organized, accessible and efficient.
            </p>
          </div>

          {/* BENEFIT CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

            {/* CARD 1 */}
            <div className="border border-gray-200 p-7 rounded-xl hover:shadow-lg hover:border-blue-300 transition">

              <div className="flex items-center justify-center bg-blue-100 text-blue-600 w-14 h-14 rounded-lg mb-5">
                <FontAwesomeIcon icon={faSearch} className="text-2xl" />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Easy Job Discovery
              </h3>

              <p className="text-gray-600 leading-7">
                Find relevant opportunities with convenient search and
                filtering options based on your preferences.
              </p>

            </div>

            {/* CARD 2 */}
            <div className="border border-gray-200 p-7 rounded-xl hover:shadow-lg hover:border-blue-300 transition">

              <div className="flex items-center justify-center bg-green-100 text-green-600 w-14 h-14 rounded-lg mb-5">
                <FontAwesomeIcon icon={faHandshake} className="text-2xl" />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Organized Recruitment
              </h3>

              <p className="text-gray-600 leading-7">
                Help recruiters manage job postings, review applicants
                and keep the hiring process organized.
              </p>

            </div>

            {/* CARD 3 */}
            <div className="border border-gray-200 p-7 rounded-xl hover:shadow-lg hover:border-blue-300 transition">

              <div className="flex items-center justify-center bg-purple-100 text-purple-600 w-14 h-14 rounded-lg mb-5">
                <FontAwesomeIcon icon={faRocket} className="text-2xl" />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Career Opportunities
              </h3>

              <p className="text-gray-600 leading-7">
                Connect professionals with potential employers and
                make the journey from discovery to application simpler.
              </p>

            </div>

          </div>
        </div>
      </section>


      {/* FINAL CTA SECTION */}
      <section className="px-6 py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto">

          <div className="bg-blue-700 rounded-2xl px-8 py-12 md:px-14 md:py-14">

            {/* HEADING */}
            <div className="text-center mb-10">
              <p className="text-blue-200 font-semibold mb-3">
                GET STARTED WITH CAREERCONNECT
              </p>

              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Your Next Step Starts Here
              </h2>

              <p className="text-blue-100 max-w-2xl mx-auto leading-7">
                Whether you're searching for your next opportunity or
                looking to hire talented professionals, CareerConnect
                is here to help.
              </p>
            </div>

            {/* CTA CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto">

              {/* JOB SEEKER */}
              <div className="bg-white rounded-xl p-7 text-center">

                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  Looking for a Job?
                </h3>

                <p className="text-gray-600 text-sm leading-6 mb-6">
                  Explore opportunities and take the next step
                  in your career.
                </p>

                <Link
                  to="/jobs"
                  className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
                >
                  Explore Jobs
                  <FontAwesomeIcon icon={faArrowRight} />
                </Link>

              </div>

              {/* RECRUITER */}
              <div className="bg-white rounded-xl p-7 text-center">

                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  Looking to Hire?
                </h3>

                <p className="text-gray-600 text-sm leading-6 mb-6">
                  Connect with potential candidates and find
                  the right talent for your team.
                </p>

                <Link
                  to="/register?role=recruiter"
                  className="inline-flex items-center justify-center gap-2 border border-blue-600 text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition"
                >
                  Start Hiring
                  <FontAwesomeIcon icon={faArrowRight} />
                </Link>

              </div>

            </div>

          </div>
        </div>
      </section>

    </>
  )
}

export default Home