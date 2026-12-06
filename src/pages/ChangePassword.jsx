
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowLeft, faLock } from '@fortawesome/free-solid-svg-icons'
import { toast } from 'react-toastify'
import { changePasswordAPI } from '../api/allApi/profileAPI'

function ChangePassword() {

    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    })

    const [loading, setLoading] = useState(false)

    // Handle input changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    // Handle password change
    const handleSubmit = async (e) => {
        e.preventDefault()

        if (formData.newPassword.length < 8) {
            toast.error('New password must contain at least 8 characters')
            return
        }

        if (formData.newPassword !== formData.confirmPassword) {
            toast.error('New passwords do not match')
            return
        }

        try {
            setLoading(true)

            const result = await changePasswordAPI(formData)

            toast.success(
                result.data.message || 'Password changed successfully'
            )

            // Clear form after successful update
            setFormData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            })

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                'Failed to change password'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-[70vh] bg-gray-50 px-4 py-8 sm:px-6">

            <div className="mx-auto max-w-2xl">

                {/* Back Button */}
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="mb-5 flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
                >
                    <FontAwesomeIcon icon={faArrowLeft} />
                    Back
                </button>

                {/* Page Heading */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">
                        Change Password
                    </h1>
                </div>

                {/* Password Form Card */}
                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">

                    <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <FontAwesomeIcon icon={faLock} size="lg" />
                        </div>

                        <div>
                            <h2 className="font-semibold text-gray-800">
                                Update your account password to keep your account secure.
                            </h2>

                            
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Current Password */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Current Password
                            </label>

                            <input
                                type="password"
                                name="currentPassword"
                                value={formData.currentPassword}
                                onChange={handleChange}
                                placeholder="Enter current password"
                                required
                                autoComplete="current-password"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>

                        {/* New Password */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                New Password
                            </label>

                            <input
                                type="password"
                                name="newPassword"
                                value={formData.newPassword}
                                onChange={handleChange}
                                placeholder="Enter new password"
                                required
                                minLength={8}
                                autoComplete="new-password"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />

                            <p className="mt-1 text-xs text-gray-400">
                                Password must contain at least 8 characters.
                            </p>
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Confirm New Password
                            </label>

                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm new password"
                                required
                                autoComplete="new-password"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">

                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                disabled={loading}
                                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={loading}
                                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? 'Updating...' : 'Update Password'}
                            </button>

                        </div>

                    </form>

                </div>

            </div>

        </div>
    )
}

export default ChangePassword
