import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../components/Toast'
import Button from '../components/ui/button'
import Input from '../components/ui/input'
import Card from '../components/ui/card'
import { Form, FormField } from '../components/ui/form'

export function LoginPage() {
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const { addToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      await signIn(formData.email, formData.password)
      if (rememberMe) {
        localStorage.setItem('rememberEmail', formData.email)
      } else {
        localStorage.removeItem('rememberEmail')
      }
      addToast('Login successful!', 'success')
      navigate('/dashboard')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed'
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
            <p className="text-brand-prussian/70 dark:text-brand-alabaster/70">Sign in to your account</p>
          </div>

          <Form onSubmit={handleSubmit}>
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

            <div className="flex items-center">
              <input
                type="checkbox"
                id="rememberMe"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-brand-alabaster text-brand-orange focus:ring-brand-orange"
              />
              <label htmlFor="rememberMe" className="ml-2 text-sm text-brand-prussian/80 dark:text-brand-alabaster/80">
                Remember me
              </label>
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                  Signing in...
                </span>
              ) : (
                'Sign In'
              )}
            </Button>

            <div className="text-center text-sm text-brand-prussian/70 dark:text-brand-alabaster/70">
              Don't have an account?{' '}
              <Link to="/signup" className="text-brand-orange hover:text-brand-orange/80 font-semibold">
                Sign up
              </Link>
            </div>
          </Form>
        </Card>
      </div>
    </div>
  )
}

export default LoginPage
