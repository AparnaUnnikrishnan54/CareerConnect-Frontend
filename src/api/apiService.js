import axiosInstance from "./axiosInstance";

const apiService = async (httpMethod, url, reqBody = null, params = null, config = {}) => {

    const reqConfig = {
        method: httpMethod,
        url: url,
        data: reqBody,
        params: params,
        ...config
    }

    try {
        const response = await axiosInstance(reqConfig)
        return response
    } catch (error) {
        throw error
    }
}

export default apiService