
import apiService from "../apiService";

// Schedule an interview
export const scheduleInterviewAPI = (applicationId, interviewData) => {
    return apiService(
        'POST',
        `/interviews/${applicationId}/schedule`,
        interviewData
    )
}

// Get all interviews scheduled by the recruiter
export const getRecruiterInterviewsAPI = () => {
    return apiService('GET', '/interviews/scheduled-interviews')
}

// Get interviews of the logged-in job seeker
export const getMyInterviewsAPI = () => {
    return apiService('GET', '/interviews/my-interviews')
}

// Reschedule an interview
export const rescheduleInterviewAPI = (interviewId, interviewData) => {
    return apiService(
        'PATCH',
        `/interviews/${interviewId}/reschedule`,
        interviewData
    )
}

// Cancel an interview
export const cancelInterviewAPI = (interviewId) => {
    return apiService('PATCH', `/interviews/${interviewId}/cancel`)
}

// Mark an interview as completed
export const completeInterviewAPI = (interviewId) => {
    return apiService('PATCH', `/interviews/${interviewId}/complete`)
}


//Accept / Decline interview
export const respondToInterviewAPI=(interviewId,confirmationStatus)=>{
    return apiService('PATCH',`/interviews/${interviewId}/respond`,{confirmationStatus})
}