import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../components/Toast'
import Button from '../components/ui/button'
import Input from '../components/ui/input'
import Card from '../components/ui/card'
import { Form, FormField } from '../components/ui/form'

function SignupPage() {
  const navigate = useNavigate()
  const { signUp } = useAuth()
  const { addToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      addToast('Full name is required', 'error')
      return false
    }
    if (formData.password.length < 6) {
      addToast('Password must be at least 6 characters', 'error')
      return false
    }
    if (formData.password !== formData.confirmPassword) {
      addToast('Passwords do not match', 'error')
      return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setLoading(true)

    try {
      await signUp(formData.email, formData.password, formData.fullName)
      addToast('Account created successfully! Please check your email to confirm.', 'success')
      setTimeout(() => navigate('/login'), 2000)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Signup failed'
      addToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-black via-brand-prussian to-brand-black flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-brand-prussian dark:text-brand-white">RB COMMONWEALTH</h1>
            <p className="text-brand-prussian/70 dark:text-brand-alabaster/70">Create your account</p>
          </div>

          <Form onSubmit={handleSubmit}>
            <FormField label="Full Name">
              <Input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="John Doe"
                required
              />
            </FormField>

            <FormField label="Email Address">
              <Input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
              />
            </FormField>

            <FormField label="Password">
              <Input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />
            </FormField>

            <FormField label="Confirm Password">
              <Input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />
            </FormField>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Creating Account...' : 'Sign Up'}
            </Button>

            <div className="text-center text-sm text-brand-prussian/70 dark:text-brand-alabaster/70">
              Already have an account?{' '}
              <Link to="/login" className="text-brand-orange hover:text-brand-orange/80 font-semibold">
                Sign in
              </Link>
            </div>
          </Form>
        </Card>
      </div>
    </div>
  )
}

export default SignupPage
