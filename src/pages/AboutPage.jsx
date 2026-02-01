import React, { useState, useEffect } from 'react'
import { Code, Palette, Zap, Award, Users, TrendingUp } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { getPortfolioSettings } from '../services/supabase'

export const AboutPage = () => {
  const [settings, setSettings] = useState(null)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    const { data } = await getPortfolioSettings()
    setSettings(data)
  }

  const skills = [
    { name: 'React', level: 90 },
    { name: 'JavaScript', level: 85 },
    { name: 'Tailwind CSS', level: 95 },
    { name: 'UI/UX Design', level: 80 },
    { name: 'Node.js', level: 75 },
    { name: 'Supabase', level: 85 }
  ]

  return (
    <div className="min-h-screen py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-black text-slate-900 mb-4">
            About <span className="text-gradient">Me</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Passionate developer creating amazing digital experiences
          </p>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-12 mb-20">
          {/* Left - Image */}
          <div className="relative">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-3xl blur-2xl opacity-20 group-hover:opacity-30 transition-opacity" />
              <img
                src={settings?.owner_avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=600&fit=crop"}
                alt={settings?.owner_name || 'Dipesh Baral'}
                className="relative w-full rounded-3xl shadow-2xl border-4 border-white"
              />
            </div>
          </div>

          {/* Right - Bio */}
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-4">
                {settings?.owner_name || 'Dipesh Baral'}
              </h2>
              <p className="text-xl text-cyan-600 font-semibold mb-4">
                {settings?.owner_title || 'Web Developer & UI/UX Designer'}
              </p>
              <p className="text-lg text-slate-600 leading-relaxed mb-4">
                {settings?.owner_bio || "I'm a passionate web developer with a keen eye for design. I specialize in creating beautiful, functional websites and applications that provide excellent user experiences."}
              </p>
              <p className="text-lg text-slate-600 leading-relaxed">
                With {settings?.years_experience || 2} years of experience and {settings?.projects_completed || 5} completed projects, I've helped numerous clients bring their ideas to life through clean code and thoughtful design.
              </p>
            </div>

            {/* Contact Info */}
            <Card className="p-6">
              <h3 className="font-bold text-slate-900 mb-4">Contact Information</h3>
              <div className="space-y-3">
                <div>
                  <span className="text-slate-600 text-sm">Email</span>
                  <p className="font-semibold text-slate-900">
                    {settings?.owner_email || 'anupbaral.new@gmail.com'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-600 text-sm">Location</span>
                  <p className="font-semibold text-slate-900">
                    {settings?.owner_location || 'Arjundhara, Jhapa, Nepal'}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Skills */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-slate-900 mb-8 text-center">Technical Skills</h2>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {skills.map((skill, i) => (
              <div key={i}>
                <div className="flex justify-between mb-2">
                  <span className="font-semibold text-slate-900">{skill.name}</span>
                  <span className="text-slate-600">{skill.level}%</span>
                </div>
                <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full transition-all duration-1000"
                    style={{ width: `${skill.level}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: Award, label: 'Years Experience', value: settings?.years_experience || 2 },
            { icon: Users, label: 'Projects Completed', value: settings?.projects_completed || 5 },
            { icon: TrendingUp, label: 'Client Satisfaction', value: '100%' }
          ].map((stat, i) => (
            <Card key={i} className="p-8 text-center hover:shadow-xl transition-all">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center mx-auto mb-4">
                <stat.icon className="w-8 h-8 text-white" />
              </div>
              <div className="text-4xl font-black text-gradient mb-2">{stat.value}</div>
              <div className="text-slate-600 font-medium">{stat.label}</div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}