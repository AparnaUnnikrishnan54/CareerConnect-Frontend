import React, { createContext, useContext, useEffect, useState } from 'react'
import { getMyProfileAPI } from '../api/allApi/profileAPI'

const UserProfileContext = createContext()

export const UserProfileProvider = ({ children }) => {

    const [profile, setProfile] = useState({
        username: '',
        profileImage: ''
    })

    const fetchUserProfile = async () => {
        try {
            const response = await getMyProfileAPI()
            const result = response.data || response
            const user = result.user

            setProfile({
                username: user.username || '',
                profileImage: user.profileImage || ''
            })

        } catch (error) {
            console.error('Failed to fetch user profile:', error)
        }
    }

    useEffect(() => {
        fetchUserProfile()
    }, [])

    return (
        <UserProfileContext.Provider
            value={{ profile, setProfile, fetchUserProfile }}
        >
            {children}
        </UserProfileContext.Provider>
    )
}

export const useUserProfile = () => useContext(UserProfileContext)