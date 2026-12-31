import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/authStore';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { Terminal, ShieldAlert } from 'lucide-react';
import { LegalModal } from '../../../components/ui/LegalModal';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register, isLoading, error, clearError } = useAuthStore();

  // Clear stale store error when leaving the page
  useEffect(() => () => clearError(), [clearError]);

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });

  const [agreedToTerms, setAgreedToTerms] = useState<boolean>(false);
  const [modalType, setModalType] = useState<'privacy' | 'terms'>('privacy');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (fieldErrors[e.target.name]) {
      setFieldErrors({ ...fieldErrors, [e.target.name]: '' });
    }
  };

  const openLegalModal = (type: 'privacy' | 'terms') => {
    setModalType(type);
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.username.trim()) errors.username = 'Username is required';
    if (!formData.email.trim()) errors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'Invalid email address';
    if (!formData.password) errors.password = 'Password is required';
    else if (formData.password.length < 6) errors.password = 'Min password length is 6 characters';

    if (!agreedToTerms) {
      errors.terms = 'You must accept the legal protocols to proceed';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const registeredEmail = await register(formData);
      // Pass email via location state so VerifyOtpPage can access it
      navigate('/verify-otp', { state: { email: registeredEmail } });
    } catch (err) {
      // Error handled globally by the store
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
          <h1 className="text-xl font-semibold tracking-tight text-ink">Create your account</h1>
          <p className="mt-1.5 mb-6 text-sm text-ink-muted">
            Set up your collaborative workspace on TermiBoard.
          </p>

          {/* Server error */}
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-danger-line bg-danger-soft p-3 text-sm text-danger">
              <ShieldAlert className="mt-0.5 shrink-0" size={16} />
              <span>{error}</span>
            </div>
          )}

          <Input
            label="Username"
            name="username"
            placeholder="e.g., sharifpoetra"
            value={formData.username}
            onChange={handleChange}
            error={fieldErrors.username}
            disabled={isLoading}
          />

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

          {/* Legal agreement */}
          <div className="mb-5 mt-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => {
                  setAgreedToTerms(e.target.checked);
                  if (fieldErrors.terms) setFieldErrors({ ...fieldErrors, terms: '' });
                }}
                disabled={isLoading}
                className="mt-0.5 h-4 w-4 cursor-pointer rounded accent-brand-600"
              />
              <span className="text-sm leading-snug text-ink-muted">
                I accept the{' '}
                <button
                  type="button"
                  onClick={() => openLegalModal('terms')}
                  className="inline cursor-pointer border-none bg-transparent p-0 font-medium text-brand-600 hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 rounded"
                >
                  Terms of Use
                </button>{' '}
                and the{' '}
                <button
                  type="button"
                  onClick={() => openLegalModal('privacy')}
                  className="inline cursor-pointer border-none bg-transparent p-0 font-medium text-brand-600 hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 rounded"
                >
                  Privacy Policy
                </button>
              </span>
            </label>
            {fieldErrors.terms && <p className="mt-1.5 text-xs text-danger">{fieldErrors.terms}</p>}
          </div>

          <Button type="submit" isLoading={isLoading} disabled={!agreedToTerms || isLoading} className="mt-2">
            Create account
          </Button>

          <p className="mt-6 text-center text-sm text-ink-muted">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => {
                navigate('/login');
              }}
              className="cursor-pointer border-none bg-transparent p-0 font-medium text-brand-600 hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 rounded"
            >
              Sign in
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

      {/* Legal modal */}
      <LegalModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} type={modalType} />
    </div>
  );
};
