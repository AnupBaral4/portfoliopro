import React, { useState, useEffect } from 'react'
import { Input, Textarea } from '../ui/Input'
import { Button } from '../ui/Button'
import { ImageUpload } from '../ui/ImageUpload'
import { updatePortfolioSettings } from '../../services/supabase'

export const SettingsForm = ({ settings, onSuccess }) => {
  const [formData, setFormData] = useState({
    owner_name: '',
    owner_title: '',
    owner_bio: '',
    owner_email: '',
    owner_location: '',
    owner_avatar: '',
    years_experience: 0,
    projects_completed: 0,
    github_url: '',
    linkedin_url: '',
    twitter_url: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (settings) {
      setFormData({
        owner_name: settings.owner_name || '',
        owner_title: settings.owner_title || '',
        owner_bio: settings.owner_bio || '',
        owner_email: settings.owner_email || '',
        owner_location: settings.owner_location || '',
        owner_avatar: settings.owner_avatar || '',
        years_experience: settings.years_experience || 0,
        projects_completed: settings.projects_completed || 0,
        github_url: settings.github_url || '',
        linkedin_url: settings.linkedin_url || '',
        twitter_url: settings.twitter_url || ''
      })
    }
  }, [settings])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setSuccess(false)

    const { error } = await updatePortfolioSettings(formData)

    setLoading(false)

    if (!error) {
      setSuccess(true)
      onSuccess()
      setTimeout(() => setSuccess(false), 3000)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {success && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-700 font-semibold">✓ Settings updated successfully!</p>
        </div>
      )}

      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-4">Personal Information</h3>
        <div className="space-y-4">
          <Input
            label="Your Name"
            name="owner_name"
            value={formData.owner_name}
            onChange={handleChange}
            required
          />

          <Input
            label="Your Title"
            name="owner_title"
            value={formData.owner_title}
            onChange={handleChange}
            placeholder="e.g., Web Developer & UI/UX Designer"
            required
          />

          <Textarea
            label="Bio"
            name="owner_bio"
            value={formData.owner_bio}
            onChange={handleChange}
            rows={4}
            required
          />

          <Input
            label="Email"
            name="owner_email"
            type="email"
            value={formData.owner_email}
            onChange={handleChange}
            required
          />

          <Input
            label="Location"
            name="owner_location"
            value={formData.owner_location}
            onChange={handleChange}
            required
          />

          <ImageUpload
            label="Profile Picture"
            bucket="avatars"
            currentImage={formData.owner_avatar}
            onUploadComplete={(url) => setFormData({ ...formData, owner_avatar: url })}
          />
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-4">Experience</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <Input
            label="Years of Experience"
            name="years_experience"
            type="number"
            value={formData.years_experience}
            onChange={handleChange}
            required
          />

          <Input
            label="Projects Completed"
            name="projects_completed"
            type="number"
            value={formData.projects_completed}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-4">Social Links</h3>
        <div className="space-y-4">
          <Input
            label="GitHub URL"
            name="github_url"
            value={formData.github_url}
            onChange={handleChange}
            placeholder="https://github.com/yourusername"
          />

          <Input
            label="LinkedIn URL"
            name="linkedin_url"
            value={formData.linkedin_url}
            onChange={handleChange}
            placeholder="https://linkedin.com/in/yourusername"
          />

          <Input
            label="Twitter URL"
            name="twitter_url"
            value={formData.twitter_url}
            onChange={handleChange}
            placeholder="https://twitter.com/yourusername"
          />
        </div>
      </div>

      <Button type="submit" size="lg" disabled={loading} className="w-full">
        {loading ? 'Saving...' : 'Save Settings'}
      </Button>
    </form>
  )
}