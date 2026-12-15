import apiService from "../apiService";

//fetch all jobs with search,filters and pagination
export const getJobsAPI=(params)=>{
    return apiService('GET','/jobs',null,params)
}

// Fetch a single job using its ID
export const getJobByIdAPI = (id) => {
    return apiService('GET', `/jobs/${id}`)
}

// Fetch jobs posted by the logged-in recruiter
export const getMyRecruiterJobsAPI = () => {
    return apiService('GET', '/jobs/myjobs')
}


export const deleteJobAPI = (id) => {
    return apiService('DELETE', `/jobs/${id}`)
}

// Create a new job
export const createJobAPI = (jobData) => {
    return apiService('POST', '/jobs', jobData)
}

// Update an existing job
export const updateJobAPI = (id, jobData) => {
    return apiService('PATCH', `/jobs/${id}`, jobData)
}

// Fetch a single job posted by the logged-in recruiter
export const getMyRecruiterJobByIdAPI = (id) => {
    return apiService('GET', `/jobs/myjobs/${id}`)
}

// Fetch personalized match for a particular job
export const getJobMatchAPI = (id) => {
    return apiService('GET', `/jobs/${id}/match`)
}


// Generate job description using AI
export const generateJobDescriptionAPI = (jobDetails) => {
    return apiService('POST', '/jobs/generate-description', jobDetails)
}