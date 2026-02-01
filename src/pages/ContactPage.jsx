import React, { useState } from 'react'
import { Mail, MapPin, Send } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Card } from '../components/ui/Card'
import { Input, Textarea } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { createMessage, getPortfolioSettings } from '../services/supabase'

export const ContactPage = ({ onOpenAuth }) => {
  const { user } = useAuth()
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [settings, setSettings] = useState(null)

  React.useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    const { data } = await getPortfolioSettings()
    setSettings(data)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!user) {
      onOpenAuth()
      return
    }

    setLoading(true)

    const { error } = await createMessage({
      user_id: user.id,
      name: formData.name,
      email: formData.email,
      subject: formData.subject,
      message: formData.message
    })

    setLoading(false)

    if (!error) {
      setSuccess(true)
      setFormData({ name: '', email: '', subject: '', message: '' })
      setTimeout(() => setSuccess(false), 5000)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  return (
    <div className="min-h-screen py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-black text-slate-900 mb-4">
            Get In <span className="text-gradient">Touch</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Have a project in mind? Let's work together to create something amazing!
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Left - Contact Info */}
          <div className="space-y-6">
            <Card className="p-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 mb-1">Email</h3>
                  <a
                    href={`mailto:${settings?.owner_email || 'anupbaral.new@gmail.com'}`}
                    className="text-cyan-600 hover:underline"
                  >
                    {settings?.owner_email || 'anupbaral.new@gmail.com'}
                  </a>
                </div>
              </div>
            </Card>

            <Card className="p-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 mb-1">Location</h3>
                  <p className="text-slate-600">
                    {settings?.owner_location || 'Arjundhara, Jhapa, Nepal'}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-8 bg-gradient-to-r from-cyan-500 to-blue-600 text-white">
              <h3 className="text-2xl font-bold mb-4">Let's Create Together</h3>
              <p className="mb-4">
                I'm always excited to work on new projects and collaborate with talented people.
                Whether you have a question or just want to say hi, feel free to reach out!
              </p>
              <div className="flex gap-4">
                <a
                  href={settings?.github_url || '#'}
                  className="w-10 h-10 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
                >
                  🔗
                </a>

                <a
                  href={settings?.linkedin_url || '#'}
                  className="w-10 h-10 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
                >
                  💼
                </a>

                <a
                  href={settings?.twitter_url || '#'}
                  className="w-10 h-10 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
                >
                  🐦
                </a>
              </div>
            </Card>
          </div>

          {/* Right - Contact Form */}
          <Card className="p-8">
            {!user && (
              <div className="mb-6 p-4 bg-cyan-50 border border-cyan-200 rounded-lg">
                <p className="text-sm text-cyan-700">
                  Please{' '}
                  <button
                    onClick={onOpenAuth}
                    className="font-semibold underline hover:text-cyan-900"
                  >
                    login
                  </button>{' '}
                  to send a message
                </p>
              </div>
            )}

            {success && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-700 font-semibold">
                  ✓ Message sent successfully! I'll get back to you soon.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Your Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
                disabled={!user}
              />

              <Input
                label="Your Email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                required
                disabled={!user}
              />

              <Input
                label="Subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Project Inquiry"
                required
                disabled={!user}
              />

              <Textarea
                label="Message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell me about your project..."
                rows={5}
                required
                disabled={!user}
              />

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={!user || loading}
              >
                {loading ? (
                  'Sending...'
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Send Message
                  </>
                )}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  )
}
