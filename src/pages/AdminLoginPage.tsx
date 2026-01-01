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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900">Admin Login</h1>
            <p className="text-slate-600">Secure admin access</p>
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
                  className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </FormField>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Signing in...' : 'Sign In as Admin'}
            </Button>
          </Form>

          <div className="mt-6 pt-6 border-t border-slate-200 text-center text-sm text-slate-600 space-y-3">
            <p>
              New admin?{' '}
              <Link to="/admin/signup" className="text-sky-600 hover:text-sky-700 font-semibold">
                Sign up
              </Link>
            </p>
            <p>
              Not admin?{' '}
              <Link to="/login" className="text-sky-600 hover:text-sky-700 font-semibold">
                Regular login
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
