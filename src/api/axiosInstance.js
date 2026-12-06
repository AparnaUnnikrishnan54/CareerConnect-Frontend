
import axios from 'axios'

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_URL
})

// Request Interceptor
axiosInstance.interceptors.request.use(
    (config) => {
        // Get token from the current tab's session
        const token = sessionStorage.getItem('token')

        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }

        // Let Axios automatically set multipart boundary for FormData
        if (config.data instanceof FormData) {
            delete config.headers['Content-Type']
        } else if (config.data && typeof config.data === 'object') {
            config.headers['Content-Type'] = 'application/json'
        }

        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

export default axiosInstance
