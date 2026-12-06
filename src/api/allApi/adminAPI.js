import apiService from "../apiService";

//get pending recruiters
export const getPendingRecruitersAPI=()=>{
    return apiService('GET','/admin/pending-recruiters')
}
//verify recruiters
export const verifyRecruiterAPI=(recruiterId)=>{
    return apiService('PATCH',`/admin/recruiters/${recruiterId}/verify`)
}
//reject recruiters
export const rejectRecruiterAPI=(recruiterId)=>{
    return apiService('PATCH',`/admin/recruiters/${recruiterId}/reject`)
}

//get all recruiters with optional status filters
export const getAllRecruitersAPI=(status='all')=>{
    const params=status==='all'?null:{status}
    return apiService('GET','/admin/recruiters',null,params)
}

//suspend verifies recruiters
export const suspendRecruiterAPI = (recruiterId) =>
    apiService('PATCH', `/admin/recruiters/${recruiterId}/suspend`)

//reactivate suspended accounts
export const reactivateRecruiterAPI = (recruiterId) =>
    apiService('PATCH', `/admin/recruiters/${recruiterId}/reactivate`)


// Get all job seekers
export const getAllUsersAPI = (status = 'all') => {
    const params = status === 'all' ? null : { status }
    return apiService('GET', '/admin/users', null, params)
}

// Suspend a job seeker
export const suspendUserAPI = (userId) => {
    return apiService('PATCH', `/admin/users/${userId}/suspend`)
}

// Reactivate a job seeker
export const reactivateUserAPI = (userId) => {
    return apiService('PATCH', `/admin/users/${userId}/reactivate`)
}




// Get all jobs for admin
export const getAllJobsAPI = (status = 'all') => {
    const params = status === 'all' ? null : { status }
    return apiService('GET', '/admin/jobs', null, params)
}

// Get single job details for admin
export const getAdminJobByIdAPI = (jobId) => {
    return apiService('GET', `/admin/jobs/${jobId}`)
}

// Remove a job
export const removeJobAPI = (jobId) => {
    return apiService('PATCH', `/admin/jobs/${jobId}/remove`)
}


// Get admin dashboard data
export const getAdminDashboardAPI = () => {
    return apiService('GET', '/admin/dashboard')
}