import { useState } from 'react'
import './App.css'
import { Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Login from './pages/Login'
import Register from './pages/Register'
import Terms from './pages/Terms'
import Jobs from './pages/Jobs'
import JobDetails from './pages/JobDetails'
import ApplicationSuccess from './user/pages/ApplicationSuccess'
import DashboardLayout from './user/layouts/DashboardLayout'
import AppliedJobs from './user/pages/AppliedJobs'
import UserDashboard from './user/pages/UserDashboard'
import SavedJobs from './user/pages/SavedJobs'
import Profile from './user/pages/Profile'
import RecruiterDashboard from './recruiter/pages/RecruiterDashboard'
import RecruiterLayout from './recruiter/layouts/RecruiterLayout'
import Applicants from './recruiter/pages/Applicants'
import CompanyProfile from './recruiter/pages/CompanyProfile'
import AdminLayout from './admin/layouts/AdminLayout'
import AdminDashboard from './admin/pages/AdminDashboard'
import ManageUsers from './admin/pages/ManageUsers'
import ManageRecruiters from './admin/pages/ManageRecruiters'
import ManageJobs from './admin/pages/ManageJobs'
import ViewJob from './recruiter/pages/ViewJob'
import ViewJobDetails from './admin/pages/ViewJobDetails'
import ApplicationForm from './user/pages/ApplicationForm'
import ManageJob from './recruiter/pages/ManageJob'
import MyJobPosts from './recruiter/pages/MyJobPosts'
import RecruiterInterviews from './recruiter/pages/RecruiterInterviews'
import UserInterviews from './user/pages/UserInterviews'
import ChangePassword from './pages/ChangePassword'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import ContactAdmin from './pages/ContactAdmin'
import ProtectedRoute from './components/ProtectedRoute'
import Notifications from './user/pages/Notifications'
import RecruiterNotifications from './recruiter/pages/RecruiterNotifications'
import InterviewPrep from './user/pages/InterviewPrep'


function NotFound() {
  return (
    <div className='min-h-screen flex items-center justify-center'>
      <h1 className='text-3xl font-bold'>404 - Page Not Found</h1>
    </div>
  )
}
function App() {
  const location=useLocation()
  const hideLayout=location.pathname==='/login'||location.pathname==='/register'
  const showNavbar = ['/', '/jobs', '/contact'].includes(location.pathname)
  return (
    <>
    <ToastContainer position="top-right" autoClose={3000} />
      {showNavbar && <Navbar />}
      <Routes>
        
        {/* guest */}
        <Route path='/' element={<Home />} />
        <Route path='/login' element={<Login />} />
        <Route path='/register' element={<Register />} />
        <Route path='/terms' element={<Terms/>}/>
        <Route path='*' element={<NotFound />} />
        <Route path='/jobs' element={<Jobs/>}/>
        <Route path='/jobs/:id' element={<JobDetails/>}/>
        <Route path='/contact' element={<ContactAdmin/>}/>
        
        {/* job seeker */}
        <Route element={<ProtectedRoute allowedRoles={['jobSeeker']}/>}>
          <Route path='/user-dashboard' element={<DashboardLayout/>}>
          <Route index element={<UserDashboard/>}/>
          <Route path='applications' element={<AppliedJobs/>}/>
          <Route path='saved-jobs' element={<SavedJobs/>}/>
          <Route path='profile' element={<Profile/>}/>
           <Route path='jobs/:id' element={<JobDetails/>}/>
          <Route path=':id/apply' element={<ApplicationForm />} />
          <Route path='applicationSuccess' element={<ApplicationSuccess/>}/>
          <Route path='interviews' element={<UserInterviews/>}/>
          <Route path='contact' element={<ContactAdmin/>}/>
          <Route path='change-password' element={<ChangePassword/>}/>
          <Route path='notification' element={<Notifications/>}/>
          <Route path='ai-interview-preparation' element={<InterviewPrep/>}/>
        </Route>
        </Route>

        {/* recruiter */}
        <Route element={<ProtectedRoute allowedRoles={['recruiter']} />}>
          <Route path='/recruiter-dashboard' element={<RecruiterLayout/>}>
          <Route index element={<RecruiterDashboard/>}/>
          <Route path="post-job" element={<ManageJob />} />
          <Route path="edit-job/:id" element={<ManageJob />} />
          <Route path='my-jobs' element={<MyJobPosts/>}/>
          <Route path='applicants' element={<Applicants/>}/>
          <Route path='company-profile' element={<CompanyProfile/>}/>
          <Route path='view-job/:id' element={<ViewJob/>}/>
          <Route path='interview' element={<RecruiterInterviews/>}/>
          <Route path='contact' element={<ContactAdmin/>}/>
          <Route path='change-password' element={<ChangePassword/>}/>
          <Route path='notifications' element={<RecruiterNotifications/>}/>
        </Route>
        </Route>

        {/* admin */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path='/admin-dashboard' element={<AdminLayout/>}>
          <Route index element={<AdminDashboard/>}/>
          <Route path='users' element={<ManageUsers/>}/>
          <Route path='recruiters' element={<ManageRecruiters/>}/>
          <Route path='alljobs' element={<ManageJobs/>}/>
          <Route path='viewjob/:id' element={<ViewJobDetails/>}/>
          <Route path='change-password' element={<ChangePassword/>}/>
        </Route>
        </Route>
        
      </Routes>
      {!hideLayout && <Footer />}
    </>
  )
}

export default App
