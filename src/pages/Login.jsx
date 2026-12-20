// import { faEnvelope, faEye, faEyeSlash, faLock } from '@fortawesome/free-solid-svg-icons'
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import React, { useState } from 'react'
// import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
// import api from "../api/axiosInstance";

// function Login() {
//   const [showPswd, setShowPswd] = useState(false)

//   const [email, setEmail] = useState('')
//   const [password, setPassword] = useState('')
//   const [error, setError] = useState('')
//   const [loading, setLoading] = useState(false)

//   const navigate = useNavigate()
//   const [searchParams] = useSearchParams()
//   const isRecruiterLogin = searchParams.get('role') === 'recruiter'

//   const location=useLocation()

//   const handleLogin = async (e) => {
//     e.preventDefault()
//     try {
//       setError('')
//       setLoading(true)

//       const response = await api.post('/users/login', { email, password })
      
//       const { token, user } = response.data
//       //store jwt token
//       sessionStorage.setItem('token', token)
//       //store userdetails
//       sessionStorage.setItem('user', JSON.stringify(user))

//       //get the requested redirect path
// const redirectPath=location.state?.from
//       //redirect acc to role
//       if (user.role === 'jobSeeker') {
//         navigate(redirectPath || '/user-dashboard')
//       }
//       else if (user.role === 'recruiter') {
//         navigate('/recruiter-dashboard')
//       }
//       else if (user.role === 'admin') {
//         navigate('/admin-dashboard')
//       }
//     } catch (error) {
//       setError(error.response?.data?.message || 'Login failed. Please try again.')
//     }
//     finally {
//       setLoading(false)
//     }

//   }

//   return (
//     <section className='min-h-screen bg-gray-50 flex items-center justify-center px-6 py-12'>
//       {/* login card */}
//       <div className='w-full max-w-md bg-white rounded-2xl shadow-lg p-8 md:p-10'>
//         {/* brand name */}
//         <Link to='/' className='flex items-center justify-center gap-2 mb-8'>
//           <img src="/joblogo-removebg-preview.png" alt=""
//             style={{ height: '40px', width: '40px' }} />
//           <h1 className='text-xl md:text-2xl font-bold text-gray-900'>Career<span className='text-blue-600'>Connect</span></h1>
//         </Link>

//         {/* welcome */}
//         <div className='text-center mb-8'>
//           <h2 className='mb-3 text-gray-900 font-bold text-2xl'>
//             {isRecruiterLogin ? 'Recruiter Login' : 'Welcome Back!'}
//           </h2>

//           <p className='text-lg text-gray-600'>
//             {isRecruiterLogin
//               ? 'Login to manage your hiring activities'
//               : 'Login to continue'}
//           </p>
//         </div>

//         {/* login form */}
//         <form className='space-y-5' onSubmit={handleLogin}>
//           {/* email */}
//           <div>
//             <label htmlFor="email" className='block text-sm font-semibold text-gray-700 mb-2'>Email</label>
//             <div className='relative'>
//               <FontAwesomeIcon icon={faEnvelope} className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-400' />
//               <input id='email' value={email} onChange={(e) => setEmail(e.target.value)}
//                 type="email" placeholder='Enter your email' required className='w-full border border-gray-200 rounded-lg py-3 pl-11 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100' />
//             </div>
//           </div>
//           {/* password */}
//           <div>

//             <div className="flex items-center justify-between mb-2">
//               <label htmlFor="password" className='block text-sm font-semibold text-gray-700 mb-2'>Password</label>
//               {/* <a href="#forgot-password" className='text-sm text-blue-600 hover:text-blue-800'>Forgot password?</a> */}
//             </div>

//             <div className='relative'>
//               <FontAwesomeIcon icon={faLock} className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-400' />

//               <input id='password' value={password} onChange={(e) => setPassword(e.target.value)} type={showPswd ? 'text' : 'password'} placeholder='Enter your password' required
//                 className='w-full border border-gray-200 rounded-lg py-3 pl-11 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100' />
//               <button type='button' onClick={() => setShowPswd(!showPswd)} className='absolute right-4 top-1/2 -translate-y-1/2 '>
//                 <FontAwesomeIcon icon={showPswd ? faEyeSlash : faEye} className='text-gray-600' />
//               </button>
//             </div>

//           </div>

//           {/* error message */}
//           {
//             error && (
//               <p className='text-red-600 text-sm text-center'>{error}</p>
//             )
//           }


//           {/* remember me */}
//           <div className='flex items-center gap-2'>
//             <input type="checkbox" className='w-4 h-4 accent-blue-600' id='remember' />
//             <label htmlFor="remember" className='text-sm text-gray-600'>Remember me</label>
//           </div>

//           {/* login btn */}
//           <button type='submit' disabled={loading} className='w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors'>
//             {loading ? 'Logging in...' : 'Login'}
//           </button>
//         </form>


//         {/* register link */}
//         <p className='text-center text-gray-600 text-sm mt-6'>
//           Don't have an account?{' '}
//           <Link
//             to={isRecruiterLogin ? '/register?role=recruiter' : '/register'}
//             className='text-blue-600 font-semibold hover:text-blue-800'
//           >
//             Create Account
//           </Link>
//         </p>

//       </div>
//     </section>
//   )
// }

// export default Login



import { faEnvelope, faEye, faEyeSlash, faLock } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React, { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import api from "../api/axiosInstance"

function Login() {
  const [showPswd, setShowPswd] = useState(false)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isRecruiterLogin = searchParams.get('role') === 'recruiter'

  const location = useLocation()

  // Common function to store login details and redirect
  const handleLoginSuccess = (token, user) => {
    sessionStorage.setItem('token', token)
    sessionStorage.setItem('user', JSON.stringify(user))

    const redirectPath = location.state?.from

    if (user.role === 'jobSeeker') {
      navigate(redirectPath || '/user-dashboard')
    }
    else if (user.role === 'recruiter') {
      navigate('/recruiter-dashboard')
    }
    else if (user.role === 'admin') {
      navigate('/admin-dashboard')
    }
  }

  // Normal email/password login
  const handleLogin = async (e) => {
    e.preventDefault()

    try {
      setError('')
      setLoading(true)

      const response = await api.post('/users/login', {
        email,
        password
      })

      const { token, user } = response.data

      handleLoginSuccess(token, user)

    } catch (error) {
      setError(error.response?.data?.message || 'Login failed. Please try again.')
    }
    finally {
      setLoading(false)
    }
  }

  // Google login
  const handleGoogleSuccess = async (googleResponse) => {
    try {
      setError('')
      setLoading(true)

      const role = isRecruiterLogin ? 'recruiter' : 'jobSeeker'

      const response = await api.post('/users/google-login', {
        credential: googleResponse.credential,
        role
      })

      const { token, user } = response.data

      handleLoginSuccess(token, user)

    } catch (error) {
      setError(error.response?.data?.message || 'Google login failed. Please try again.')
    }
    finally {
      setLoading(false)
    }
  }

  return (
    <section className='min-h-screen bg-gray-50 flex items-center justify-center px-6 py-12'>

      <div className='w-full max-w-md bg-white rounded-2xl shadow-lg p-8 md:p-10'>

        {/* Brand name */}
        <Link to='/' className='flex items-center justify-center gap-2 mb-8'>
          <img
            src="/joblogo-removebg-preview.png"
            alt="CareerConnect logo"
            style={{ height: '40px', width: '40px' }}
          />

          <h1 className='text-xl md:text-2xl font-bold text-gray-900'>
            Career<span className='text-blue-600'>Connect</span>
          </h1>
        </Link>

        {/* Welcome */}
        <div className='text-center mb-8'>
          <h2 className='mb-3 text-gray-900 font-bold text-2xl'>
            {isRecruiterLogin ? 'Recruiter Login' : 'Welcome Back!'}
          </h2>

          <p className='text-lg text-gray-600'>
            {isRecruiterLogin
              ? 'Login to manage your hiring activities'
              : 'Login to continue'}
          </p>
        </div>

        {/* Login form */}
        <form className='space-y-5' onSubmit={handleLogin}>

          {/* Email */}
          <div>
            <label htmlFor="email" className='block text-sm font-semibold text-gray-700 mb-2'>
              Email
            </label>

            <div className='relative'>
              <FontAwesomeIcon
                icon={faEnvelope}
                className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-400'
              />

              <input
                id='email'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder='Enter your email'
                required
                className='w-full border border-gray-200 rounded-lg py-3 pl-11 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="password" className='block text-sm font-semibold text-gray-700 mb-2'>
                Password
              </label>
            </div>

            <div className='relative'>
              <FontAwesomeIcon
                icon={faLock}
                className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-400'
              />

              <input
                id='password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type={showPswd ? 'text' : 'password'}
                placeholder='Enter your password'
                required
                className='w-full border border-gray-200 rounded-lg py-3 pl-11 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
              />

              <button
                type='button'
                onClick={() => setShowPswd(!showPswd)}
                className='absolute right-4 top-1/2 -translate-y-1/2'
              >
                <FontAwesomeIcon
                  icon={showPswd ? faEyeSlash : faEye}
                  className='text-gray-600'
                />
              </button>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <p className='text-red-600 text-sm text-center'>
              {error}
            </p>
          )}

          {/* Remember me */}
          <div className='flex items-center gap-2'>
            <input
              type="checkbox"
              className='w-4 h-4 accent-blue-600'
              id='remember'
            />

            <label htmlFor="remember" className='text-sm text-gray-600'>
              Remember me
            </label>
          </div>

          {/* Login button */}
          <button
            type='submit'
            disabled={loading}
            className='w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60'
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        {/* OR separator */}
        <div className='flex items-center gap-3 my-6'>
          <div className='flex-1 border-t border-gray-200'></div>
          <span className='text-sm text-gray-400'>OR</span>
          <div className='flex-1 border-t border-gray-200'></div>
        </div>

        {/* Google login */}
        <div className='flex justify-center'>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => {
              setError('Google login failed. Please try again.')
            }}
            text="signin_with"
            shape="rectangular"
            width="300"
          />
        </div>

        {/* Register link */}
        <p className='text-center text-gray-600 text-sm mt-6'>
          Don't have an account?{' '}

          <Link
            to={isRecruiterLogin ? '/register?role=recruiter' : '/register'}
            className='text-blue-600 font-semibold hover:text-blue-800'
          >
            Create Account
          </Link>
        </p>

      </div>
    </section>
  )
}

export default Login