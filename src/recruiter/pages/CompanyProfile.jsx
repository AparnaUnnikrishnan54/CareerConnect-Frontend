
import React, { useEffect, useState } from 'react'
import {
  getMyProfileAPI,
  updateMyProfileAPI,
  uploadCompanyLogoAPI
} from '../../api/allApi/profileAPI'
import { useRecruiterProfile } from '../../context/RecruiterProfileContext'


function CompanyProfile() {

  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    companyName: '',
    officialEmail: '',
    phone: '',
    website: '',
    companyLocation: '',
    industry: '',
    companySize: '',
    companyDescription: ''
  })

  const [companyLogo, setCompanyLogo] = useState('')
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState('')

  const { setProfile } = useRecruiterProfile()

  // Fetch company profile
  const fetchCompanyProfile = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await getMyProfileAPI()
      const result = response.data || response
      const user = result.user

      setFormData({
        username: user.username || '',
        email: user.email || '',
        companyName: user.companyName || '',
        officialEmail: user.officialEmail || '',
        phone: user.phone || '',
        website: user.website || '',
        companyLocation: user.companyLocation || '',
        industry: user.industry || '',
        companySize: user.companySize || '',
        companyDescription: user.companyDescription || ''
      })
      setProfile({
        companyName: user.companyName || '',
        companyLogo: user.companyLogo || '',
        username: user.username || ''
      })

      setCompanyLogo(user.companyLogo || '')
      setLogoPreview(user.companyLogo || '')

    } catch (error) {
      console.error(error)
      setError('Failed to load company profile.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCompanyProfile()
  }, [])

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Handle logo selection
  const handleLogoChange = (e) => {
    const file = e.target.files[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image.')
      return
    }

    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
    setError('')
  }

  // Save company profile
  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      // Update company details
      await updateMyProfileAPI(formData)

      // Upload logo only if a new file was selected
      if (logoFile) {
        const data = new FormData()
        data.append('companyLogo', logoFile)

        const response = await uploadCompanyLogoAPI(data)
        const result = response.data || response

        setCompanyLogo(result.companyLogo)
        setLogoFile(null)

        setProfile(prev => ({
          ...prev,
          companyLogo: result.companyLogo
        }))
      }

      setIsEditing(false)
      setSuccess('Company profile updated successfully.')

      await fetchCompanyProfile()

    } catch (error) {
      console.error(error)
      setError(
        error.response?.data?.message ||
        'Failed to update company profile.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Cancel editing and restore saved data
  const handleCancel = () => {
    setIsEditing(false)
    setLogoFile(null)
    setLogoPreview(companyLogo)
    setError('')
    setSuccess('')
    fetchCompanyProfile()
  }

  // Build image URL
  const getLogoURL = (path) => {
    if (!path) return ''

    if (path.startsWith('http')) return path

    return `${import.meta.env.VITE_API_URL}${path}`
  }

  const handleRemoveLogo = async () => {
    try {
      const response = await updateMyProfileAPI({
        companyLogo: null
      })

      if (response.status === 200) {
        setCompanyLogo('')
        setLogoPreview('')
        setLogoFile(null)

        setProfile(prev => ({
          ...prev,
          companyLogo: ''
        }))
      }
    } catch (error) {
      console.error(error)
      alert('Failed to remove company logo')
    }
  }

  if (loading) {
    return (
      <p className="text-center text-gray-500 py-10">
        Loading company profile...
      </p>
    )
  }

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
          Company Profile
        </h1>
        <p className="text-gray-500 mt-2">
          Manage your company's information.
        </p>
      </div>

      <div className="max-w-5xl bg-white border border-gray-200 rounded-xl p-5 md:p-6">

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Company Logo */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-3">
              Company Logo
            </label>

            <div className="flex items-center gap-5">
              <div className="w-24 h-24 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden">
                {logoPreview ? (
                  <img
                    src={
                      logoPreview.startsWith('blob:')
                        ? logoPreview
                        : getLogoURL(logoPreview)
                    }
                    alt="Company logo"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full rounded-xl bg-blue-100 text-4xl  text-blue-700 flex items-center justify-center font-bold">
                    {formData.companyName.charAt(0)}
                  </div>
                )}
              </div>

              {isEditing && (
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="text-sm text-gray-600 file:mr-4 file:text-blue-600 file:font-semibold file:hover:bg-blue-200 file:rounded-lg file:p-1" />
                  <p className="text-xs text-gray-400 mt-2">
                    Select an image for your company logo.
                  </p>
                  {companyLogo && (
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="text-sm text-red-400 hover:text-red-600"
                    >
                      Remove Logo
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Company Name */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Company Name
            </label>
            <input
              type="text"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              disabled={!isEditing}
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Recruiter Name
            </label>
            <input
              type="text"
              value={formData.username}
              disabled
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 bg-gray-50 text-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              disabled
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 bg-gray-50 text-gray-500"
            />
          </div>

          {/* Official Email */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Company Official Email
            </label>
            <input
              type="email"
              name="officialEmail"
              value={formData.officialEmail}
              onChange={handleChange}
              disabled={!isEditing}
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
            />
          </div>

          {/* Contact Number */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Contact Number
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              disabled={!isEditing}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
            />
          </div>

          {/* Website */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Website
            </label>
            <input
              type="url"
              name="website"
              value={formData.website}
              onChange={handleChange}
              disabled={!isEditing}
              placeholder="https://www.example.com"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
            />
          </div>

          {/* Company Location */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Company Location
            </label>
            <input
              type="text"
              name="companyLocation"
              value={formData.companyLocation}
              onChange={handleChange}
              disabled={!isEditing}
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
            />
          </div>

          {/* Industry */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Industry
            </label>
            <input
              type="text"
              name="industry"
              value={formData.industry}
              onChange={handleChange}
              disabled={!isEditing}
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
            />
          </div>

          {/* Company Size */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Company Size
            </label>
            <select
              name="companySize"
              value={formData.companySize}
              onChange={handleChange}
              disabled={!isEditing}
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
            >
              <option value="">Select company size</option>
              <option value="1-10">1-10 employees</option>
              <option value="11-50">11-50 employees</option>
              <option value="51-200">51-200 employees</option>
              <option value="201-500">201-500 employees</option>
              <option value="501+">501+ employees</option>
            </select>
          </div>

          {/* About Company */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              About Company
            </label>
            <textarea
              rows={4}
              name="companyDescription"
              value={formData.companyDescription}
              onChange={handleChange}
              disabled={!isEditing}
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
            />
          </div>

          {/* Messages */}
          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          {success && (
            <p className="text-sm text-green-600">{success}</p>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">

            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="border border-gray-300 text-gray-700 px-5 py-2.5 rounded-lg font-semibold hover:bg-gray-50 transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSuccess('')
                  setIsEditing(true)
                }}
                className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Edit Profile
              </button>
            )}

          </div>

        </form>
      </div>
    </div>
  )
}

export default CompanyProfile
