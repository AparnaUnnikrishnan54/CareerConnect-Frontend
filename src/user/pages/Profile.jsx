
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
  faExternalLinkAlt,faArrowLeft
} from '@fortawesome/free-solid-svg-icons'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useUserProfile } from '../../context/UserProfileContext'
import { useNavigate } from 'react-router-dom'



function Profile() {

  const [user, setUser] = useState(null)
  const [formData, setFormData] = useState({
    username: '',
    phone: '',
    bio: '',
    location: '',
    skills: [],
    experienceLevel: '',
    preferredJobRole: '',
    education: {
        degree: '',
        institution: '',
        graduationYear: ''
    }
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

  const [skillsInput, setSkillsInput] = useState('')

  const { setProfile } = useUserProfile()
  const navigate=useNavigate()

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
    bio: profile.bio || '',
    location: profile.location || '',
    skills: profile.skills || [],
    experienceLevel: profile.experienceLevel || '',
    preferredJobRole: profile.preferredJobRole || '',
    education: {
        degree: profile.education?.degree || '',
        institution: profile.education?.institution || '',
        graduationYear: profile.education?.graduationYear || ''
    }
})
setSkillsInput((profile.skills || []).join(', '))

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

      const updatedData = {
    ...formData,
    skills: skillsInput
        .split(',')
        .map(skill => skill.trim())
        .filter(Boolean)
}

      // 1. Update personal information
      await updateMyProfileAPI(updatedData)

      // 2. Upload profile picture only if a new image was selected
      if (selectedImage) {
        const data = new FormData()
        data.append('profileImage', selectedImage)

        await uploadProfileImageAPI(data)
      }

      // 3. Fetch the latest profile details
      await fetchProfile()

      // 4. Clear selected image and exit editing mode
      if (imagePreview) {
    URL.revokeObjectURL(imagePreview)
}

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
    bio: user.bio || '',
    location: user.location || '',
    skills: user.skills || [],
    experienceLevel: user.experienceLevel || '',
    preferredJobRole: user.preferredJobRole || '',
    education: {
        degree: user.education?.degree || '',
        institution: user.education?.institution || '',
        graduationYear: user.education?.graduationYear || ''
    }
})
if (imagePreview) {
  URL.revokeObjectURL(imagePreview)
}
    setSelectedImage(null)
    setImagePreview(null)
setSkillsInput((user.skills || []).join(', '))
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

    if (imagePreview) {
  URL.revokeObjectURL(imagePreview)
}

setSelectedImage(file)
setImagePreview(URL.createObjectURL(file))
  }
const handleSkillChange = (e) => {
    setSkillsInput(e.target.value)
}

const handleEducationChange = (e) => {
    const { name, value } = e.target

    setFormData(prev => ({
        ...prev,
        education: {
            ...prev.education,
            [name]: value
        }
    }))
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

//profile completion calculation
const calculateProfileCompletion=()=>{
  if (!user) return { percentage: 0, missingFields: [] }
  const fields = [
        { label: 'Full Name', weight: 10, completed: !!user.username?.trim() },
        { label: 'Phone Number', weight: 10, completed: !!user.phone?.trim() },
        { label: 'Location', weight: 10, completed: !!user.location?.trim() },
        { label: 'Professional Bio', weight: 10, completed: !!user.bio?.trim() },
        { label: 'Profile Picture', weight: 5, completed: !!user.profileImage },
        { label: 'Skills', weight: 15, completed: Array.isArray(user.skills) && user.skills.length > 0},
        { label: 'Experience Level', weight: 10, completed: !!user.experienceLevel },
        { label: 'Preferred Job Role', weight: 5, completed: !!user.preferredJobRole?.trim() },
        {label: 'Education Details',weight: 15,
            completed: !!(
                user.education?.degree?.trim() &&
                user.education?.institution?.trim() &&
                Number(user.education?.graduationYear) > 0
            )
        },
        { label: 'Resume', weight: 10, completed: !!user.resume }
    ]

    const percentage=fields.filter(field=>field.completed).reduce((total,field)=>total+field.weight,0)
    const missingFields=fields.filter(field=>!field.completed).map(field=>field.label)
    return {percentage,missingFields}
}
const { percentage, missingFields } = calculateProfileCompletion()



  if (loading) {
    return (
      <div className="p-6 text-gray-500">
        Loading profile...
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">

{/* back link */}
<button
  type="button"
  onClick={() => navigate(-1)}
  className="text-sm text-blue-600 hover:underline"
>
  <FontAwesomeIcon icon={faArrowLeft}/> Back 
</button>

      {/* Page heading */}
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold text-gray-900 mt-2">
          My Profile
        </h1>
      </div>


{/* Profile Completion */}
<div className="bg-white border border-gray-200 rounded-xl p-5 md:p-6">

    <div className="flex justify-between items-center mb-3">
        <div>
            <h2 className="text-lg font-semibold text-gray-900">
                Profile Completion
            </h2>
            <p className="text-sm text-gray-500 mt-1">
                Complete your profile to help recruiters know you better.
            </p>
        </div>

        <span className="text-2xl font-bold text-blue-600">
            {percentage}%
        </span>
    </div>

    {/* Progress Bar */}
    <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
        <div
            className="bg-blue-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${percentage}%` }}
        />
    </div>

    {/* Completion Message */}
    <div className="mt-4">
        {percentage === 100 ? (
            <p className="text-sm text-green-600 font-medium">
                Your profile is complete!
            </p>
        ) : (
            <>
                <p className="text-sm font-medium text-gray-800 mb-2">
                    Complete these details to improve your profile:
                </p>

                <div className="flex flex-wrap gap-2">
                    {missingFields.map(field => (
                        <span
                            key={field}
                            className="bg-blue-50 text-blue-700 text-xs px-3 py-1.5 rounded-full"
                        >
                            + {field}
                        </span>
                    ))}
                </div>
            </>
        )}
    </div>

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

      
      <div className=" border border-gray-200 rounded-xl bg-white p-5 md:p-6 ">
        {/* Personal information */}
        <div className="flex items-center justify-between mb-6">
          
          <div className="bg-white max-w-3xl">

            <h2 className="text-lg font-semibold text-gray-900 mb-5">
              Personal Information
            </h2>

{/* Profile Picture */}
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



{/* edit button */}
          {!isEditing && (
            <button
              type="button"
              onClick={() => {
                setIsEditing(true)
                setMessage('')
                setError('')
              }}
              className="text-black hover:text-blue-700 font-semibold text-sm flex items-center gap-2"
            >
              <FontAwesomeIcon icon={faPen} />
              Edit 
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

          {/* Location */}
    <div>
        <label className="block text-sm font-medium text-gray-800 mb-2">
            Location
        </label>
        <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            disabled={!isEditing}
            placeholder="e.g. Kozhikode, Kerala"
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 disabled:bg-gray-50"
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

    {/* Professional Information */}
<div className="border-t border-gray-100 pt-5 space-y-5">

    <h2 className="text-lg font-semibold text-gray-900">
        Professional Information
    </h2>

    {/* Skills */}
    <div>
        <label className="block text-sm font-medium text-gray-800 mb-2">
            Skills
        </label>
        <input
            type="text"
            value={skillsInput}
            onChange={handleSkillChange}
            disabled={!isEditing}
            placeholder="React, JavaScript, Node.js"
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 disabled:bg-gray-50"
        />
        <p className="text-xs text-gray-400 mt-1">
            Enter skills separated by commas.
        </p>
    </div>

    {/* Experience Level */}
    <div>
        <label className="block text-sm font-medium text-gray-800 mb-2">
            Experience Level
        </label>
        <select
            name="experienceLevel"
            value={formData.experienceLevel}
            onChange={handleChange}
            disabled={!isEditing}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 disabled:bg-gray-50"
        >
            <option value="">Select experience level</option>
            <option value="Fresher">Fresher</option>
            <option value="Less than 1 year">Less than 1 year</option>
            <option value="1-3 years">1-3 years</option>
            <option value="3-5 years">3-5 years</option>
            <option value="5+ years">5+ years</option>
        </select>
    </div>

    {/* Preferred Job Role */}
    <div>
        <label className="block text-sm font-medium text-gray-800 mb-2">
            Preferred Job Role
        </label>
        <input
            type="text"
            name="preferredJobRole"
            value={formData.preferredJobRole}
            onChange={handleChange}
            disabled={!isEditing}
            placeholder="e.g. Software Engineer"
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 disabled:bg-gray-50"
        />
    </div>

</div>

{/* Education */}
<div className="border-t border-gray-100 pt-5 space-y-5">

    <h2 className="text-lg font-semibold text-gray-900">
        Education
    </h2>

    <div>
        <label className="block text-sm font-medium text-gray-800 mb-2">
            Degree / Qualification
        </label>
        <input
            type="text"
            name="degree"
            value={formData.education.degree}
            onChange={handleEducationChange}
            disabled={!isEditing}
            placeholder="e.g. B.Tech Computer Science"
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 disabled:bg-gray-50"
        />
    </div>

    <div>
        <label className="block text-sm font-medium text-gray-800 mb-2">
            Institution
        </label>
        <input
            type="text"
            name="institution"
            value={formData.education.institution}
            onChange={handleEducationChange}
            disabled={!isEditing}
            placeholder="Enter college or university"
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 disabled:bg-gray-50"
        />
    </div>

    <div>
        <label className="block text-sm font-medium text-gray-800 mb-2">
            Graduation Year
        </label>
        <input
            type="number"
            name="graduationYear"
            value={formData.education.graduationYear}
            onChange={handleEducationChange}
            disabled={!isEditing}
            placeholder="e.g. 2026"
            min="1950"
            max={new Date().getFullYear() + 10}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 disabled:bg-gray-50"
        />
    </div>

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

        {/* Resume section */}
      <div className=" border border-gray-200 rounded-xl bg-white p-5 md:p-6 mb-4 mt-10">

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
    </div>
  )
}

export default Profile
