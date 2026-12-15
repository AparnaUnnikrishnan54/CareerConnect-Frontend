
import apiService from "../apiService";

// Fetch all notifications of the logged-in user
export const getMyNotificationsAPI = () => {
    return apiService('GET', '/notifications/my-notifications');
}

// Mark a single notification as read
export const markNotificationAsReadAPI = (id) => {
    return apiService('PATCH', `/notifications/${id}/read`);
}

// Mark all notifications as read
export const markAllNotificationsAsReadAPI = () => {
    return apiService('PATCH', '/notifications/mark-all-read');
}

// Delete a single notification
export const deleteNotificationAPI = (id) => {
    return apiService('DELETE', `/notifications/${id}`);
}

// Delete all notifications
export const deleteAllNotificationsAPI = () => {
    return apiService('DELETE', '/notifications/delete-all');
}
