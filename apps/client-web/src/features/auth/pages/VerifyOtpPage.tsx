import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/authStore';
import { Button } from '../../../components/ui/Button';
import { KeyRound, ShieldAlert, RefreshCw, ArrowLeft } from 'lucide-react';

interface VerifyOtpLocationState {
  email?: string;
}

export const VerifyOtpPage: React.FC = () => {
  const location = useLocation();

  // Email passed from registration via location state
  const email = (location.state as VerifyOtpLocationState | null)?.email;
  if (!email) {
    // Fallback: no email in state, redirect to register
    return <Navigate to="/register" replace />;
  }

  return <VerifyOtpForm email={email} />;
};

interface VerifyOtpFormProps {
  email: string;
}

const VerifyOtpForm: React.FC<VerifyOtpFormProps> = ({ email }) => {
  const navigate = useNavigate();
  const { verifyOtp, resendOtp, isLoading, error, clearError } = useAuthStore();

  // Clear stale store error when leaving the page
  useEffect(() => () => clearError(), [clearError]);

  const [otp, setOtp] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  // Cooldown starts at 60s since OTP was sent during registration
  const [cooldown, setCooldown] = useState(60);
  const [resendSuccess, setResendSuccess] = useState(false);

  // Countdown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleVerifySubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setValidationError(null);
    setResendSuccess(false);

    if (otp.trim().length !== 6) {
      setValidationError('Please enter the 6-digit code');
      return;
    }

    try {
      await verifyOtp(email, otp.trim());
      navigate('/welcome'); // Verification success → go to welcome page
    } catch {
      // Error handled globally by the auth store
    }
  };

  const handleResendClick = async () => {
    if (cooldown > 0 || isLoading) return;
    clearError();
    setValidationError(null);

    try {
      await resendOtp(email);
      setResendSuccess(true);
      setCooldown(60); // Restart cooldown
      setOtp(''); // Clear input for new code
    } catch {
      // Error handled by store
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans flex flex-col items-center justify-center p-4 selection:bg-brand-100 selection:text-brand-900">
      <div className="w-full max-w-md rounded-xl border border-line bg-surface p-6 md:p-8 shadow-pop space-y-5 animate-ui-enter">
        <div className="flex items-center gap-2.5 border-b border-line pb-4">
          <KeyRound className="shrink-0 text-brand-600" size={18} />
          <h1 className="text-base font-semibold tracking-tight text-ink">Verify your email</h1>
        </div>

        <div className="space-y-1 rounded-lg bg-surface-muted p-3.5 text-sm leading-relaxed text-ink-muted">
          <p>We sent a 6-digit code to</p>
          <p className="font-mono font-medium text-ink break-all">{email}</p>
        </div>

        <form onSubmit={handleVerifySubmit} className="space-y-4">
          <div>
            <label htmlFor="otp-input" className="sr-only">
              Verification code
            </label>
            <input
              id="otp-input"
              type="text"
              maxLength={6}
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              className="w-full rounded-lg border border-line bg-surface py-3 text-center text-lg font-mono tracking-[0.4em] text-ink outline-none transition-shadow placeholder:font-sans placeholder:tracking-normal placeholder:text-ink-faint focus-visible:border-brand-500 focus-visible:ring-4 focus-visible:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isLoading}
            />
          </div>

          {/* Error display */}
          {(error || validationError) && (
            <div className="flex items-start gap-2.5 rounded-lg border border-danger-line bg-danger-soft p-3 text-sm text-danger">
              <ShieldAlert size={16} className="mt-0.5 shrink-0" />
              <span>{validationError || error}</span>
            </div>
          )}

          {/* Resend success message */}
          {resendSuccess && !error && (
            <div className="rounded-lg border border-success-line bg-success-soft p-3 text-sm text-success">
              A new code has been sent.
            </div>
          )}

          <div className="flex flex-col gap-3 pt-1">
            <Button type="submit" variant="primary" isLoading={isLoading}>
              Verify code
            </Button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/register')}
                disabled={isLoading}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-line bg-surface py-2.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowLeft size={14} /> Back
              </button>

              <button
                type="button"
                onClick={handleResendClick}
                disabled={cooldown > 0 || isLoading}
                className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 ${
                  cooldown > 0
                    ? 'cursor-not-allowed border-line bg-surface text-ink-faint'
                    : 'border-line bg-surface text-brand-600 hover:bg-brand-50 hover:text-brand-700'
                }`}
              >
                <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
                {cooldown > 0 ? `Resend (${cooldown}s)` : 'Resend code'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
