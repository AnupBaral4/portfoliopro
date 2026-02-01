import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Code, Palette, Zap, Users, Award, TrendingUp } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ProductCard } from '../components/products/ProductCard'
import { getAllProducts, getPortfolioSettings } from '../services/supabase'

export const HomePage = () => {
  const [products, setProducts] = useState([])
  const [settings, setSettings] = useState(null)
  const [stats, setStats] = useState({ patients: 0, doctors: 0, success: 0, countries: 0 })

  useEffect(() => {
    fetchData()
    animateStats()
  }, [])

  const fetchData = async () => {
    const { data: productsData } = await getAllProducts()
    const { data: settingsData } = await getPortfolioSettings()
    
    setProducts(productsData?.filter(p => p.is_featured) || [])
    setSettings(settingsData)
  }

  const animateStats = () => {
    const targets = { 
      experience: 2, 
      projects: 5, 
      clients: 50, 
      satisfaction: 100 
    }
    const duration = 2000
    const steps = 60
    let current = { experience: 0, projects: 0, clients: 0, satisfaction: 0 }
    
    const timer = setInterval(() => {
      current = {
        experience: Math.min(current.experience + targets.experience / steps, targets.experience),
        projects: Math.min(current.projects + targets.projects / steps, targets.projects),
        clients: Math.min(current.clients + targets.clients / steps, targets.clients),
        satisfaction: Math.min(current.satisfaction + targets.satisfaction / steps, targets.satisfaction)
      }
      setStats(current)
      if (current.satisfaction >= targets.satisfaction) clearInterval(timer)
    }, duration / steps)
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-50 via-blue-50 to-violet-50 -z-10">
          <div className="absolute top-20 left-10 w-64 h-64 bg-cyan-400 rounded-full blur-3xl opacity-20 animate-pulse" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-violet-400 rounded-full blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-6 text-center lg:text-left">
              <div className="inline-block px-4 py-2 bg-cyan-100 rounded-full">
                <span className="text-cyan-600 font-semibold text-sm">👋 Welcome to my portfolio</span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-black leading-tight">
                Hi, I'm <span className="text-gradient">{settings?.owner_name || 'Dipesh Baral'}</span>
              </h1>
              
              <p className="text-xl md:text-2xl text-slate-600 leading-relaxed">
                {settings?.owner_title || 'Web Developer & UI/UX Designer'}
              </p>
              
              <p className="text-lg text-slate-600 max-w-2xl">
                {settings?.owner_bio || 'Passionate developer with 2 years of experience creating beautiful, functional web applications.'}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link to="/products">
                  <Button size="lg" className="w-full sm:w-auto">
                    View My Work
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/contact">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                    Get In Touch
                  </Button>
                </Link>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-8">
                <div>
                  <div className="text-3xl md:text-4xl font-black text-gradient">
                    {Math.round(stats.experience)}+
                  </div>
                  <div className="text-sm text-slate-600 font-medium">Years Experience</div>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl font-black text-gradient">
                    {Math.round(stats.projects)}+
                  </div>
                  <div className="text-sm text-slate-600 font-medium">Projects</div>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl font-black text-gradient">
                    {Math.round(stats.clients)}+
                  </div>
                  <div className="text-sm text-slate-600 font-medium">Happy Clients</div>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl font-black text-gradient">
                    {Math.round(stats.satisfaction)}%
                  </div>
                  <div className="text-sm text-slate-600 font-medium">Satisfaction</div>
                </div>
              </div>
            </div>

            {/* Right - Profile Image */}
            <div className="relative">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-3xl blur-2xl opacity-20 group-hover:opacity-30 transition-opacity" />
                <div className="relative w-64 h-64 md:w-80 md:h-80 mx-auto">
                  <img
                    src={settings?.owner_avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crops"}
                    alt={settings?.owner_name || 'Dipesh Baral'}
                    className="w-full h-full object-cover rounded-3xl shadow-2xl border-4 border-white"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
              What I Do
            </h2>
            <p className="text-xl text-slate-600">Building amazing digital experiences</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Code, title: 'Web Development', desc: 'Building responsive and performant web applications with modern technologies' },
              { icon: Palette, title: 'UI/UX Design', desc: 'Creating beautiful, intuitive interfaces that users love' },
              { icon: Zap, title: 'Fast & Optimized', desc: 'Delivering lightning-fast experiences with best practices' }
            ].map((skill, i) => (
              <Card key={i} className="p-8 text-center hover:shadow-xl transition-all group">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <skill.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{skill.title}</h3>
                <p className="text-slate-600">{skill.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {products.length > 0 && (
        <section className="py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
                Featured <span className="text-gradient">Products</span>
              </h2>
              <p className="text-xl text-slate-600">Check out my latest work</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="text-center">
              <Link to="/products">
                <Button size="lg">
                  View All Products
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-6xl font-black mb-6">
            Ready to Work Together?
          </h2>
          <p className="text-xl md:text-2xl mb-8 text-cyan-100">
            Let's create something amazing together
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/contact">
              <Button size="lg" className="bg-white text-blue-600 hover:bg-slate-100 w-full sm:w-auto">
                Get In Touch
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link to="/products">
              <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-blue-600 w-full sm:w-auto">
                View Portfolio
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}