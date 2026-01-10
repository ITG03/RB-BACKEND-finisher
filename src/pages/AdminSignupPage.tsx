import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';

export default function AdminSignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signUp, isAdmin } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      addToast('Passwords do not match', 'error');
      return;
    }

    if (password.length < 6) {
      addToast('Password must be at least 6 characters', 'error');
      return;
    }

    setLoading(true);
    try {
      await signUp(email, password, fullName);
      
      // After signUp, check if user became admin
      setTimeout(() => {
        if (!isAdmin) {
          addToast(
            'Account created, but admin status not granted. Contact an existing admin or use the bootstrap endpoint.',
            'error'
          );
          navigate('/login');
          setLoading(false);
          return;
        }

        addToast('Admin account created successfully!', 'success');
        navigate('/admin');
      }, 100);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Signup failed';
      addToast(message, 'error');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-black via-brand-prussian to-brand-black flex items-center justify-center p-4">
      <div className="bg-brand-white dark:bg-brand-prussian rounded-lg shadow-2xl w-full max-w-md p-8 border border-brand-orange/20">
        <div className="flex items-center justify-center gap-2 mb-8">
          <Shield className="text-brand-orange" size={32} />
          <h1 className="text-3xl font-bold text-brand-prussian dark:text-brand-white">Admin Signup</h1>
        </div>

        <div className="bg-brand-orange/10 border border-brand-orange/20 rounded-lg p-3 mb-6 text-sm text-brand-prussian dark:text-brand-alabaster">
          <p>
            <strong>Note:</strong> Only the first user registered becomes an admin automatically, or use the{' '}
            <code className="bg-brand-orange/20 px-1 rounded">/api/bootstrap-admin</code> endpoint to create additional admins.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-brand-prussian dark:text-brand-alabaster mb-2">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Admin Name"
              className="w-full px-4 py-2 border border-brand-alabaster dark:border-brand-black bg-brand-white dark:bg-brand-prussian text-brand-black dark:text-brand-white rounded-lg focus:ring-2 focus:ring-brand-orange focus:border-transparent outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-brand-prussian dark:text-brand-alabaster mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="w-full px-4 py-2 border border-brand-alabaster dark:border-brand-black bg-brand-white dark:bg-brand-prussian text-brand-black dark:text-brand-white rounded-lg focus:ring-2 focus:ring-brand-orange focus:border-transparent outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-brand-prussian dark:text-brand-alabaster mb-2">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2 border border-brand-alabaster dark:border-brand-black bg-brand-white dark:bg-brand-prussian text-brand-black dark:text-brand-white rounded-lg focus:ring-2 focus:ring-brand-orange focus:border-transparent outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-brand-prussian/50 hover:text-brand-prussian dark:text-brand-alabaster/50 dark:hover:text-brand-white"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-brand-prussian dark:text-brand-alabaster mb-2">Confirm Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2 border border-brand-alabaster dark:border-brand-black bg-brand-white dark:bg-brand-prussian text-brand-black dark:text-brand-white rounded-lg focus:ring-2 focus:ring-brand-orange focus:border-transparent outline-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-orange hover:bg-brand-orange/90 text-brand-black font-semibold py-2 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Create Admin Account'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-brand-prussian/70 dark:text-brand-alabaster/70">
          <p>
            Already have an account?{' '}
            <Link to="/admin/login" className="text-brand-orange hover:underline font-semibold">
              Sign in here
            </Link>
          </p>
        </div>

        <div className="mt-6 pt-6 border-t border-brand-alabaster dark:border-brand-black text-center text-sm text-brand-prussian/70 dark:text-brand-alabaster/70">
          <p>
            Looking for regular user signup?{' '}
            <Link to="/signup" className="text-brand-orange hover:underline font-semibold">
              Click here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
