
import React, { useEffect, useState } from 'react'
import {
  getMyProfileAPI,
  updateMyProfileAPI,
  uploadProfileImageAPI,
  uploadResumeAPI
} from '../../api/allApi/profileAPI'

import {
  faFilePdf,
  faUpload,
  faPen,
  faCheck,
  faXmark,
  faExternalLinkAlt
} from '@fortawesome/free-solid-svg-icons'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useUserProfile } from '../../context/UserProfileContext'

function MyProfile() {

  const [user, setUser] = useState(null)
  const [formData, setFormData] = useState({
    username: '',
    phone: '',
    bio: ''
  })

  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)

  const [uploading, setUploading] = useState(false)
  const [selectedResume, setSelectedResume] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const { setProfile } = useUserProfile()

  // Fetch profile
  const fetchProfile = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await getMyProfileAPI()
      const result = response.data || response
      const profile = result.user
      setUser(profile)
      // Update shared context for UserHeader
      setProfile({
        username: profile.username || '',
        profileImage: profile.profileImage || ''
      })
      setFormData({
        username: profile.username || '',
        phone: profile.phone || '',
        bio: profile.bio || ''
      })

    } catch (err) {
      setError(err.response?.data?.message || 'Unable to fetch profile')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Save profile details and profile picture
  const handleSave = async (e) => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')
      setMessage('')

      // 1. Update personal information
      await updateMyProfileAPI(formData)

      // 2. Upload profile picture only if a new image was selected
      if (selectedImage) {
        const data = new FormData()
        data.append('profileImage', selectedImage)

        await uploadProfileImageAPI(data)
      }

      // 3. Fetch the latest profile details
      await fetchProfile()

      // 4. Clear selected image and exit editing mode
      setSelectedImage(null)
      setImagePreview(null)
      setIsEditing(false)

      setMessage('Profile updated successfully')

    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to update profile'
      )
    } finally {
      setSaving(false)
    }
  }

  // Cancel editing and restore original values
  const handleCancel = () => {
    setFormData({
      username: user.username || '',
      phone: user.phone || '',
      bio: user.bio || ''
    })

    setSelectedImage(null)
    setImagePreview(null)

    setIsEditing(false)
    setError('')
    setMessage('')
  }
  // Get complete image URL
  const getProfileImageURL = (image) => {
    if (!image) return ''

    return image.startsWith('http')
      ? image
      : `${import.meta.env.VITE_API_URL}${image}`
  }

  // Select profile image
  const handleImageChange = (e) => {
    const file = e.target.files[0]

    if (!file) return

    setError('')
    setMessage('')

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPG, PNG or WEBP image')
      e.target.value = ''
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Image size should not exceed 2 MB')
      e.target.value = ''
      return
    }

    setSelectedImage(file)
    setImagePreview(URL.createObjectURL(file))
  }

  // Select resume
  const handleResumeChange = (e) => {
    const file = e.target.files[0]

    if (!file) return

    setError('')
    setMessage('')

    if (file.type !== 'application/pdf') {
      setError('Please select a PDF file')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Resume size should not exceed 5 MB')
      e.target.value = ''
      return
    }

    setSelectedResume(file)
  }

  // Upload resume
  const handleResumeUpload = async () => {

    if (!selectedResume) {
      setError('Please select a resume first')
      return
    }

    try {
      setUploading(true)
      setError('')
      setMessage('')

      const formData = new FormData()
      formData.append('resume', selectedResume)

      await uploadResumeAPI(formData)

      setSelectedResume(null)
      await fetchProfile()

      setMessage('Resume uploaded successfully')

    } catch (err) {
      setError(err.response?.data?.message || 'Resume upload failed')
    } finally {
      setUploading(false)
    }
  }

  // Open uploaded resume
  const handleViewResume = () => {
    if (!user?.resume) return

    window.open(
      `${import.meta.env.VITE_API_URL}${user.resume}`,
      '_blank',
      'noopener,noreferrer'
    )
  }

  if (loading) {
    return (
      <div className="p-6 text-gray-500">
        Loading profile...
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      {/* Page heading */}
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold text-gray-900 mt-2">
          My Profile
        </h1>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {message && (
        <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg text-sm">
          {message}
        </div>
      )}

      {/* Personal information */}
      <div className=" border border-gray-200 rounded-xl bg-white p-5 md:p-6 ">

        <div className="flex items-center justify-between mb-6">
          {/* Profile Picture */}
          <div className="bg-white max-w-3xl">

            <h2 className="text-lg font-semibold text-gray-900 mb-5">
              Personal Information
            </h2>

            <div className="flex flex-col sm:flex-row items-center gap-5">

              {/* Image Preview */}
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-gray-200 flex items-center justify-center bg-blue-100 shrink-0">

                {imagePreview || user?.profileImage ? (
                  <img
                    src={imagePreview || getProfileImageURL(user.profileImage)}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src="https://static.vecteezy.com/system/resources/previews/002/534/006/original/social-media-chatting-online-blank-profile-picture-head-and-body-icon-people-standing-icon-grey-background-free-vector.jpg"
                    alt="Default profile"
                    className="w-full h-full object-cover"
                  />
                )}

              </div>

              {/* Show image upload option only when editing */}
              {isEditing && (
                <div className="flex-1 text-center sm:text-left">

                  <p className="text-sm font-medium text-gray-800">
                    Change profile picture
                  </p>

                  <p className="text-xs text-gray-500 mt-1 mb-3">
                    JPG, PNG or WEBP. Maximum size: 2 MB.
                  </p>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="block w-full text-sm text-gray-600 file:mr-3 file:bg-blue-100 file:text-blue-800 file:border-0 file:px-3 file:py-2 file:rounded-lg file:font-medium file:cursor-pointer hover:file:bg-blue-200"
                  />

                  {/* {selectedImage && (
          <p className="text-xs text-green-600 mt-2">
            Selected: {selectedImage.name}
          </p>
        )} */}

                </div>
              )}

            </div>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={() => {
                setIsEditing(true)
                setMessage('')
                setError('')
              }}
              className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-2"
            >
              <FontAwesomeIcon icon={faPen} />
              Edit Profile
            </button>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-5">

          {/* Full name */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Full Name
            </label>

            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              disabled={!isEditing}
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Email Address
            </label>

            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 bg-gray-50 text-gray-500 outline-none"
            />

            <p className="text-xs text-gray-400 mt-1">
              Email address cannot be changed.
            </p>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Phone Number
            </label>

            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              disabled={!isEditing}
              placeholder="Add your phone number"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
            />
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Professional Bio
              <span className="text-gray-400 font-normal"> (Optional)</span>
            </label>

            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              disabled={!isEditing}
              rows="4"
              placeholder="Briefly introduce yourself..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500 resize-none"
            />
          </div>

          {/* Save and Cancel */}
          {isEditing && (
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">

              <button
                type="button"
                onClick={handleCancel}
                className="border border-gray-300 text-gray-700 px-5 py-2.5 rounded-lg font-semibold hover:bg-gray-50 transition"
              >
                <FontAwesomeIcon icon={faXmark} className="mr-2" />
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-60"
              >
                <FontAwesomeIcon icon={faCheck} className="mr-2" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

            </div>
          )}

        </form>
      </div>

      {/* Resume section */}
      <div className=" border border-gray-200 rounded-xl bg-white p-5 md:p-6 mb-4">

        <h2 className="text-lg font-semibold text-gray-900">
          Resume
        </h2>



        {/* Existing resume */}
        {user?.resume ? (
          <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-100 rounded-lg mb-5">

            <FontAwesomeIcon
              icon={faFilePdf}
              className="text-red-500 text-2xl"
            />

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800">
                Resume uploaded
              </p>

              <p className="text-xs text-gray-500">
                Your resume is available in your profile.
              </p>
            </div>

            <button
              type="button"
              onClick={handleViewResume}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-2"
            >
              View
              <FontAwesomeIcon icon={faExternalLinkAlt} />
            </button>

          </div>
        ) : (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg mb-5">
            <p className="text-sm text-amber-800">
              You haven't uploaded a resume yet. Upload one before applying for jobs.
            </p>
          </div>
        )}

        {/* Resume upload */}
        <div>
          <label className="block text-sm font-medium text-gray-800 mb-2">
            Upload Resume (PDF)
          </label>

          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleResumeChange}
            className="block w-full text-sm text-gray-600 file:mr-3 file:bg-blue-100 file:text-blue-800 file:border-0 file:px-3 file:py-2 file:rounded-lg file:font-medium file:cursor-pointer hover:file:bg-blue-200"
          />

          <p className="text-xs text-gray-400 mt-2">
            PDF only. Maximum file size: 5 MB.
          </p>

          {selectedResume && (
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-sm text-gray-700 truncate">
                {selectedResume.name}
              </p>

              <button
                type="button"
                onClick={() => setSelectedResume(null)}
                className="text-red-500 text-sm font-medium"
              >
                Remove
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleResumeUpload}
            disabled={!selectedResume || uploading}
            className="mt-4 bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <FontAwesomeIcon icon={faUpload} className="mr-2" />
            {uploading ? 'Uploading...' : 'Upload Resume'}
          </button>
        </div>

      </div>

    </div>
  )
}

export default MyProfile
