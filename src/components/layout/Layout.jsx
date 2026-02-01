import React from 'react'
import { Navbar } from './Navbar'
import { Footer } from './Footer'

export const Layout = ({ children, onOpenAuth }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onOpenAuth={onOpenAuth} />
      <main className="flex-1 pt-16">
        {children}
      </main>
      <Footer />
    </div>
  )
}