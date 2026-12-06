import React, { createContext, useContext, useEffect, useState } from 'react'
import { getMyProfileAPI } from '../api/allApi/profileAPI'

const RecruiterProfileContext = createContext()

export const RecruiterProfileProvider = ({ children }) => {

    const [profile, setProfile] = useState({
        companyName: '',
        companyLogo: '',
        username: ''
    })

    const fetchRecruiterProfile = async () => {
        try {
            const response = await getMyProfileAPI()
            const result = response.data || response
            const user = result.user

            setProfile({
                companyName: user.companyName || '',
                companyLogo: user.companyLogo || '',
                username: user.username || ''
            })
        } catch (error) {
            console.error('Failed to fetch recruiter profile:', error)
        }
    }

    useEffect(() => {
        fetchRecruiterProfile()
    }, [])

    return (
        <RecruiterProfileContext.Provider
            value={{ profile, setProfile, fetchRecruiterProfile }}
        >
            {children}
        </RecruiterProfileContext.Provider>
    )
}

export const useRecruiterProfile = () => useContext(RecruiterProfileContext)