import { faBuilding, faEnvelope, faEye, faEyeSlash, faLock, faUser, faUserCheck } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import api from "../api/axiosInstance";
import { toast } from 'react-toastify'
import { GoogleLogin } from '@react-oauth/google'


function Register() {


  const [showPswd, setShowPswd] = useState(false)
  const [showConfirmPswd, setShowConfirmPswd] = useState(false)
  const [searchParams] = useSearchParams()

  const [role, setRole] = useState(() =>
    searchParams.get('role') === 'recruiter'
      ? 'recruiter'
      : 'job-seeker'
  )


  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [website, setWebsite] = useState('')
  const [companyLocation, setCompanyLocation] = useState('')
  const [industry, setIndustry] = useState('')
  const [companySize, setCompanySize] = useState('')
  const [companyDescription, setCompanyDescription] = useState('')
  const navigate = useNavigate()

  const [termsAccepted, setTermsAccepted] = useState(false)
  const [showTermsError, setShowTermsError] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [googleCredential, setGoogleCredential] = useState(null)
  const [googleRegisterMode, setGoogleRegisterMode] = useState(false)

  const [showTermsModal, setShowTermsModal] = useState(false)


  const handleRegister = async (e) => {
    e.preventDefault()

    if (!termsAccepted) {
      setShowTermsError(true)
      return
    }

    setShowTermsError(false)

    // Check passwords only for normal registration
    if (!googleRegisterMode && password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    try {
      setError('')
      setLoading(true)

      let response

      if (googleRegisterMode) {
        // Google recruiter registration
        response = await api.post('/users/google-register', {
          credential: googleCredential,
          role: 'recruiter',
          companyDetails: {
            companyName,
            website,
            companyLocation,
            industry,
            companySize,
            companyDescription
          }
        })
      } else {
        // Normal email/password registration
        response = await api.post('/users/register', {
          username,
          email,
          password,
          role: role === 'job-seeker' ? 'jobSeeker' : 'recruiter',
          ...(role === 'recruiter' && {
            companyName,
            website,
            companyLocation,
            industry,
            companySize,
            companyDescription
          })
        })
      }

      toast.success(response.data.message || 'Registration successful!')

      // Google registration returns a token, so log in automatically
      if (googleRegisterMode) {
        sessionStorage.setItem('token', response.data.token)
        sessionStorage.setItem('user', JSON.stringify(response.data.user))

        navigate('/recruiter-dashboard')
        return
      }

      // Normal registration redirects to login
      setTimeout(() => {
        navigate(
          role === 'recruiter'
            ? '/login?role=recruiter'
            : '/login'
        )
      }, 1500)

    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Registration failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleRegister = async (credential) => {
    if (!termsAccepted) {
      setShowTermsError(true)
      toast.error('Please accept the Terms & Conditions first.')
      return
    }

    setShowTermsError(false)
    try {
      setError('')
      setLoading(true)

      // For recruiters, wait until company details are provided
      if (role === 'recruiter') {
        setGoogleCredential(credential)
        setGoogleRegisterMode(true)
        return
      }

      // Register job seeker immediately
      const response = await api.post('/users/google-register', {
        credential,
        role: 'jobSeeker'
      })

      toast.success(response.data.message || 'Google registration successful!')

      sessionStorage.setItem('token', response.data.token)
      sessionStorage.setItem('user', JSON.stringify(response.data.user))

      navigate('/user-dashboard')

    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Google registration failed.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className='min-h-screen bg-blue-50 flex items-center justify-center px-4 py-10'>
      <div className='w-full max-w-7xl bg-white rounded-2xl shadow-xl grid grid-cols-1 md:grid-cols-2 overflow-hidden'>
        {/* left side */}
        <div className='p-6'>
          {/* logo */}
          <Link to='/' className='flex items-center justify-center gap-2 mb-8'>
            <img src="/joblogo-removebg-preview.png" alt=""
              style={{ height: '40px', width: '40px' }} />
            <h1 className='text-xl md:text-2xl font-bold text-gray-900'>Career<span className='text-blue-600'>Connect</span></h1>
          </Link>
          <h2 className='text-gray-900 font-bold text-3xl mb-2'>Create Your Account</h2>
          <p className='text-gray-500 mb-7'>Register Now to Join CareerConnect</p>

          {/* form */}
          <form className='space-y-5' onSubmit={handleRegister}>

            {/* role  */}
            <div>
              <label htmlFor="role" className='font-semibold text-sm text-gray-700' required>Register As</label>
              <select name="role" value={role} onChange={(e) => setRole(e.target.value)} className='w-full border mt-2 border-gray-200 py-3 px-4 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-gray-600' defaultValue='job-seeker'>
                <option value="job-seeker">Job Seeker</option>
                <option value="recruiter">Recruiter</option>
              </select>
            </div>

            {!googleRegisterMode && (
              <>
                {/* full name /recruiter name  */}
                <div>
                  <label htmlFor="name" className='text-sm font-semibold text-gray-700'>
                    {
                      role == 'job-seeker' ? 'Full Name' : 'Recruiter Name'
                    }
                  </label>
                  <div className='mt-2 relative'>
                    <FontAwesomeIcon icon={faUser} className='absolute top-1/2 -translate-y-1/2 left-4 text-gray-400' />
                    <input value={username} onChange={(e) => setUsername(e.target.value)} type="text" placeholder='Enter your name' required className='w-full border border-gray-200 rounded-lg py-3 pl-11 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100' />
                  </div>
                </div>

                {/* email */}
                <div>
                  <label htmlFor="email" className='text-sm font-semibold text-gray-700'>{role === 'job-seeker' ? 'Email' : 'Work Email'}</label>
                  <div className='mt-2 relative'>
                    <FontAwesomeIcon icon={faEnvelope} className='absolute top-1/2 -translate-y-1/2 left-4 text-gray-400' />
                    <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder='Enter your email' required className='w-full border border-gray-200 rounded-lg py-3 pl-11 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100' />
                  </div>
                </div>
              </>
            )}


            {/* Additional company details - recruiter only */}
            {role === 'recruiter' && (
              <>
                {/* company name */}
                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Enter company name"
                    required
                    className="w-full border border-gray-200 rounded-lg py-3 px-4 mt-2 outline-none focus:border-blue-500"
                  />
                </div>
                {/* Company Website */}
                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Company Website
                  </label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://www.example.com"
                    required
                    className="w-full border border-gray-200 rounded-lg py-3 px-4 mt-2 outline-none focus:border-blue-500"
                  />
                </div>

                {/* Company Location */}
                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Company Location
                  </label>
                  <input
                    type="text"
                    value={companyLocation}
                    onChange={(e) => setCompanyLocation(e.target.value)}
                    placeholder="e.g. Kochi, Kerala"
                    required
                    className="w-full border border-gray-200 rounded-lg py-3 px-4 mt-2 outline-none focus:border-blue-500"
                  />
                </div>

                {/* Industry */}
                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Industry
                  </label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    required
                    className="w-full border border-gray-200 rounded-lg py-3 px-4 mt-2 outline-none focus:border-blue-500"
                  >
                    <option value="">Select Industry</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Software Development">Software Development</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Finance">Finance</option>
                    <option value="Education">Education</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Company Size */}
                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Company Size
                  </label>
                  <select
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                    required
                    className="w-full border border-gray-200 rounded-lg py-3 px-4 mt-2 outline-none focus:border-blue-500"
                  >
                    <option value="">Select Company Size</option>
                    <option value="1-10">1-10 employees</option>
                    <option value="11-50">11-50 employees</option>
                    <option value="51-200">51-200 employees</option>
                    <option value="201-500">201-500 employees</option>
                    <option value="501+">501+ employees</option>
                  </select>
                </div>

                {/* Company Description */}
                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Company Description
                  </label>
                  <textarea
                    value={companyDescription}
                    onChange={(e) => setCompanyDescription(e.target.value)}
                    placeholder="Tell us about your company..."
                    required
                    rows={3}
                    className="w-full border border-gray-200 rounded-lg py-3 px-4 mt-2 outline-none focus:border-blue-500"
                  />
                </div>
              </>
            )}

            {!googleRegisterMode && (
              <>
                {/* password */}
                <div>
                  <label htmlFor="password" className='text-sm font-semibold text-gray-700'>Password</label>
                  <div className='mt-2 relative'>
                    <FontAwesomeIcon icon={faLock} className='absolute top-1/2 -translate-y-1/2 left-4 text-gray-400' />
                    <input value={password} onChange={(e) => setPassword(e.target.value)} type={showPswd ? "text" : "password"} placeholder='Create a password' required className='w-full border border-gray-200 rounded-lg py-3 pl-11 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100' />
                    <button onClick={() => setShowPswd(!showPswd)} type='button' className='absolute right-4 top-1/2 -translate-1/2 text-gray-400'>
                      <FontAwesomeIcon icon={showPswd ? faEyeSlash : faEye} />
                    </button>
                  </div>
                </div>
                {/* confirm password */}
                <div>
                  <label htmlFor="confirmPassword" className='text-sm font-semibold text-gray-700'>Confirm Password</label>
                  <div className='mt-2 relative'>
                    <FontAwesomeIcon icon={faLock} className='absolute top-1/2 -translate-y-1/2 left-4 text-gray-400' />
                    <input value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} type={showConfirmPswd ? "text" : "password"} placeholder='Confirm your password' required className='w-full border border-gray-200 rounded-lg py-3 pl-11 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100' />
                    <button onClick={() => setShowConfirmPswd(!showConfirmPswd)} type='button' className='absolute right-4 top-1/2 -translate-1/2 text-gray-400'>
                      <FontAwesomeIcon icon={showConfirmPswd ? faEyeSlash : faEye} />
                    </button>
                  </div>
                  {confirmPassword.length > 0 && (
                    <p className={`text-xs mt-2 ${password === confirmPassword ? 'text-green-600' : 'text-red-500'
                      }`}>
                      {password === confirmPassword
                        ? 'Passwords match'
                        : 'Passwords do not match'}
                    </p>
                  )}
                </div>
              </>
            )}


            {/* terms and conditions */}
            <div>
              <label className='text-sm text-gray-600 flex text-start gap-2'>
                <input type="checkbox" required className=' accent-blue-600 mt-1'
                  checked={termsAccepted}
                  onChange={(e) => {
                    setTermsAccepted(e.target.checked)
                    setShowTermsError(false)
                  }} />
                <span>I agree to the
                  <button
                    type="button"
                    onClick={() => setShowTermsModal(true)}
                    className="text-blue-600 hover:underline"
                  >
                    Terms & Conditions
                  </button>and Privacy Policy. </span>
              </label>
              {showTermsError && (
                <p className='text-red-500 text-xs mt-1 ml-6'>
                  You must agree to the Terms & Conditions to register.
                </p>
              )}
            </div>
            {/* create ac btn  */}
            <button type='submit' disabled={loading} className='text-white bg-blue-600 font-semibold w-full py-2 flex gap-3 items-center justify-center rounded-lg hover:bg-blue-700 transition-colors'>
              <FontAwesomeIcon icon={faUserCheck} />
              {loading
                ? 'Registering...'
                : googleRegisterMode
                  ? 'Complete Google Registration'
                  : 'Register'}
            </button>

            {error && <p className="text-red-500">{error}</p>}
          </form>

          {/* login  */}
          <p className='text-sm text-gray-600 my-3 text-center'>Already have an account?
            <Link
              to={role === 'recruiter' ? '/login?role=recruiter' : '/login'}
              className='text-blue-600 font-semibold hover:text-blue-800'
            >
              Login
            </Link>
          </p>

          {/* Continue with Google */}
          {!googleRegisterMode && (
            <>
              <div className="flex items-center gap-3">
                <div className="flex-1 border-t border-gray-200"></div>
                <span className="text-sm text-gray-400">OR</span>
                <div className="flex-1 border-t border-gray-200"></div>
              </div>

              <div className='mt-3'>
                <GoogleLogin
                  onSuccess={(credentialResponse) => {
                    handleGoogleRegister(credentialResponse.credential)
                  }}
                  onError={() => {
                    toast.error('Google registration failed. Please try again.')
                  }}
                />
              </div>
            </>
          )}

        </div>

        {/* right side- illustration */}
        <div className='hidden md:flex flex-col pt-30 items-center bg-blue-50 p-5 text-center'>
          <p className="text-blue-700 leading-relaxed mb-6">Build your profile, explore opportunities and get closer to your dream career.</p>
          <img src="/reg_page_image-removebg-preview.png" alt="" style={{ height: '500px', width: '500px' }} />
          <p className="text-blue-600 font-medium mt-6">Create. Connect. Grow.</p>
        </div>

      </div>




      {showTermsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-xl bg-white p-6 shadow-xl">



            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-gray-800">
                Terms & Conditions
              </h2>

              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="text-2xl text-gray-500 hover:text-gray-800"
              >
                &times;
              </button>
            </div>




            <ul className='space-y-6 text-gray-600 leading-7'>
              <li>
                <h2 className='text-lg font-semibold text-gray-900 mb-1'>1. Acceptance of Terms</h2>
                <p>By creating an account on CareerConnect, you agree to follow these terms when using our job portal.</p>
              </li>

              <li>
                <h2 className='text-lg font-semibold text-gray-900 mb-1'>2. User Accounts</h2>
                <p>Users should provide accurate information and keep their account credentials secure.</p>
              </li>

              <li>
                <h2 className='text-lg font-semibold text-gray-900 mb-1'>3. Job Seekers</h2>
                <p>Job seekers can browse jobs and apply for suitable opportunities using accurate information.</p>
              </li>

              <li>
                <h2 className='text-lg font-semibold text-gray-900 mb-1'>4. Employers</h2>
                <p>Employers should provide accurate job descriptions when publishing vacancies.</p>
              </li>

              <li>
                <h2 className='text-lg font-semibold text-gray-900 mb-1'>5. Responsible Use</h2>
                <p>Users must not misuse the platform or submit misleading information.</p>
              </li>

              <li>
                <h2 className='text-lg font-semibold text-gray-900 mb-1'>6. Contact</h2>
                <p>Contact the CareerConnect team if you have questions about these terms.</p>
              </li>

            </ul>





            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}
    </section>
  )
}

export default Register