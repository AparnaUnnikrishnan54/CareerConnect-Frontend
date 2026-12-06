
import apiService from "../apiService";

// Save a job
export const saveJobAPI = (jobId) => {
    return apiService('POST', `/saved-jobs/${jobId}/save`, {});
};

// Get logged-in user's saved jobs
export const getMySavedJobsAPI = () => {
    return apiService('GET', '/saved-jobs/my-saved-jobs');
};

// Remove a saved job
export const removeSavedJobAPI = (savedJobId) => {
    return apiService('DELETE', `/saved-jobs/${savedJobId}`);
};
