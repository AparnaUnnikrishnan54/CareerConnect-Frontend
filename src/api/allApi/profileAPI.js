import apiService from "../apiService";

// Fetch logged-in user's profile
export const getMyProfileAPI = () => {
    return apiService('GET', '/users/profile');
}

// Update logged-in user's profile
export const updateMyProfileAPI = (profileData) => {
    return apiService('PUT', '/users/profile', profileData);
}

// Upload profile image
export const uploadProfileImageAPI = (formData) => {
    return apiService('PUT', '/users/profile/image', formData);
}

// Upload or replace resume
export const uploadResumeAPI = (formData) => {
    return apiService('PUT', '/users/profile/resume', formData);
}

// Upload or replace company logo
export const uploadCompanyLogoAPI = (formData) => {
    return apiService('PUT', '/users/company/logo', formData);
}


// Change password
export const changePasswordAPI = (passwordData) => {
    return apiService('PUT', '/users/change-password', passwordData)
}