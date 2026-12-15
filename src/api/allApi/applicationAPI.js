import apiService from "../apiService";

//apply for a job
export const applyForJobAPI=(jobId,applicationData)=>{
    return apiService('POST',`/applications/${jobId}/apply`,applicationData)
}

// Get all applications submitted by the logged-in job seeker
export const getMyApplicationsAPI = () => {
    return apiService('GET', '/applications/my-applications');
}


// Generate AI interview preparation for a selected job
export const generateInterviewPrepAPI = (jobId) => {
    return apiService('POST',`/applications/${jobId}/interview-preparation`)
}



// Get applicants for a particular job (Recruiter)
export const getJobApplicantsAPI = (jobId) => {
    return apiService('GET', `/applications/job/${jobId}/applicants`)
}

// Download applicant resume (Recruiter)
export const downloadApplicantResumeAPI = (applicationId) => {
    return apiService(
        'GET',
        `/applications/${applicationId}/resume`,
        null,
        null,
        { responseType: 'blob' }
    )
}

// Update application status (Recruiter)
export const updateApplicationStatusAPI = (applicationId, status) => {
    return apiService('PATCH', `/applications/${applicationId}/status`, { status })
}

// Withdraw job application (Job Seeker)
export const withdrawApplicationAPI = (applicationId) => {
    return apiService('PATCH', `/applications/${applicationId}/withdraw`)
}

// Analyse applicant resume using AI
export const analyzeApplicantResumeAPI = (id) => {
    return apiService('POST', `/applications/${id}/ai-analysis`)
}

