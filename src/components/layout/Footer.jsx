import React from 'react'
import { Link } from 'react-router-dom'
import { Mail, MapPin, Github, Linkedin, Twitter } from 'lucide-react'

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center">
                <span className="text-white font-bold text-xl">D</span>
              </div>
              <span className="font-bold text-xl">Dipesh Baral</span>
            </div>
            <p className="text-slate-400 text-sm">
              Web Developer & UI/UX Designer creating beautiful digital experiences.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-lg mb-4">Quick Links</h3>
            <div className="space-y-2">
              <Link to="/" className="block text-slate-400 hover:text-white transition-colors">Home</Link>
              <Link to="/products" className="block text-slate-400 hover:text-white transition-colors">Products</Link>
              <Link to="/about" className="block text-slate-400 hover:text-white transition-colors">About</Link>
              <Link to="/contact" className="block text-slate-400 hover:text-white transition-colors">Contact</Link>
            </div>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-bold text-lg mb-4">Legal</h3>
            <div className="space-y-2">
              <Link to="/terms" className="block text-slate-400 hover:text-white transition-colors">Terms & Conditions</Link>
              <Link to="/privacy" className="block text-slate-400 hover:text-white transition-colors">Privacy Policy</Link>
              <Link to="/refund" className="block text-slate-400 hover:text-white transition-colors">Refund Policy</Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-lg mb-4">Contact</h3>
            <div className="space-y-3">
              <a href="mailto:anupbaral.new@gmail.com" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                <Mail className="w-4 h-4" />
                <span className="text-sm">anupbaral.new@gmail.com</span>
              </a>
              <div className="flex items-center gap-2 text-slate-400">
                <MapPin className="w-4 h-4" />
                <span className="text-sm">Arjundhara, Jhapa, Nepal</span>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <a href="#" className="p-2 rounded-lg bg-slate-800 hover:bg-cyan-500 transition-colors">
                  <Github className="w-5 h-5" />
                </a>
                <a href="#" className="p-2 rounded-lg bg-slate-800 hover:bg-cyan-500 transition-colors">
                  <Linkedin className="w-5 h-5" />
                </a>
                <a href="#" className="p-2 rounded-lg bg-slate-800 hover:bg-cyan-500 transition-colors">
                  <Twitter className="w-5 h-5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400 text-sm">
          <p>&copy; {new Date().getFullYear()} Dipesh Baral. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}