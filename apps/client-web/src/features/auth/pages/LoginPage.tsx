import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/authStore';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { Terminal, ShieldAlert } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isLoading, error, clearError } = useAuthStore();

  // Clear stale store error when leaving the page
  useEffect(() => () => clearError(), [clearError]);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear field error on typing
    if (fieldErrors[e.target.name]) {
      setFieldErrors({ ...fieldErrors, [e.target.name]: '' });
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.email.trim()) errors.email = 'Email is required';
    if (!formData.password) errors.password = 'Password is required';

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      await login(formData);
      navigate('/welcome'); // Redirect after login success
    } catch (err) {
      // Error handled by store
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans flex items-center justify-center p-4 selection:bg-brand-100 selection:text-brand-900">
      <div className="w-full max-w-md rounded-xl border border-line bg-surface p-6 md:p-8 shadow-pop">
        {/* Product mark */}
        <div className="mb-6 flex items-center gap-2.5">
          <Terminal size={20} className="text-brand-600" />
          <span className="text-sm font-semibold text-ink">TermiBoard</span>
        </div>

        <form onSubmit={handleSubmit}>
          <h1 className="text-xl font-semibold tracking-tight text-ink">Welcome back</h1>
          <p className="mt-1.5 mb-6 text-sm text-ink-muted">
            Enter your email and password to access your dashboard.
          </p>

          {/* Server error */}
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-danger-line bg-danger-soft p-3 text-sm text-danger">
              <ShieldAlert className="mt-0.5 shrink-0" size={16} />
              <span>{error}</span>
            </div>
          )}

          <Input
            label="Email address"
            name="email"
            type="email"
            placeholder="user@termiboard.com"
            value={formData.email}
            onChange={handleChange}
            error={fieldErrors.email}
            disabled={isLoading}
          />

          <Input
            label="Password"
            name="password"
            type="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            error={fieldErrors.password}
            disabled={isLoading}
          />

          <Button type="submit" isLoading={isLoading} className="mt-2">
            Sign in
          </Button>

          <p className="mt-6 text-center text-sm text-ink-muted">
            New to TermiBoard?{' '}
            <button
              type="button"
              onClick={() => {
                navigate('/register');
              }}
              className="cursor-pointer border-none bg-transparent p-0 font-medium text-brand-600 hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 rounded"
            >
              Create an account
            </button>
          </p>

          {/* Back to home */}
          <div className="mt-5 border-t border-line pt-4 text-center">
            <button
              type="button"
              onClick={() => {
                navigate('/');
              }}
              className="cursor-pointer border-none bg-transparent text-xs text-ink-subtle transition-colors hover:text-ink-muted focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 rounded"
            >
              Back to home
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
