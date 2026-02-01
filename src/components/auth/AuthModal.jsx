import React, { useState } from 'react'
import { Modal } from '../ui/Modal'
import { LoginForm } from './LoginForm'
import { SignupForm } from './SignupForm'

export const AuthModal = ({ isOpen, onClose }) => {
  const [mode, setMode] = useState('login')

  const handleSuccess = () => {
    onClose()
    setMode('login')
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      {mode === 'login' ? (
        <LoginForm
          onSuccess={handleSuccess}
          onSwitchToSignup={() => setMode('signup')}
        />
      ) : (
        <SignupForm
          onSuccess={handleSuccess}
          onSwitchToLogin={() => setMode('login')}
        />
      )}
    </Modal>
  )
}