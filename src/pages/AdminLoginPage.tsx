import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../components/Toast'
import Button from '../components/ui/button'
import Input from '../components/ui/input'
import Card from '../components/ui/card'
import { Form, FormField } from '../components/ui/form'

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const { signIn, isAdmin } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await signIn(email, password)
      setTimeout(() => {
        if (!isAdmin) {
          addToast('Admin access required. This account is not an admin.', 'error')
          setLoading(false)
          return
        }
        addToast('Welcome back, Admin!', 'success')
        navigate('/admin')
      }, 100)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed'
      addToast(message, 'error')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-black via-brand-prussian to-brand-black flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl border-brand-orange/20">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-brand-prussian dark:text-brand-white">Admin Login</h1>
            <p className="text-brand-prussian/70 dark:text-brand-alabaster/70">Secure admin access</p>
          </div>

          <Form onSubmit={handleSubmit}>
            <FormField label="Email">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                required
              />
            </FormField>

            <FormField label="Password">
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2 text-brand-prussian/50 hover:text-brand-prussian dark:text-brand-alabaster/50 dark:hover:text-brand-white"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </FormField>

            <Button type="submit" disabled={loading} className="w-full bg-brand-orange text-brand-black hover:bg-brand-orange/90">
              {loading ? 'Signing in...' : 'Sign In as Admin'}
            </Button>
          </Form>

          <div className="mt-6 pt-6 border-t border-brand-alabaster dark:border-brand-black text-center text-sm text-brand-prussian/70 dark:text-brand-alabaster/70 space-y-3">
            <p>
              New admin?{' '}
              <Link to="/admin/signup" className="text-brand-orange hover:text-brand-orange/80 font-semibold">
                Sign up
              </Link>
            </p>
            <p>
              Not admin?{' '}
              <Link to="/login" className="text-brand-orange hover:text-brand-orange/80 font-semibold">
                Regular login
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
