import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/authStore';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { ArrowLeft, User, Terminal, ShieldAlert, Edit3 } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateProfile, isLoading, error, clearError } = useAuthStore();

  // Clear stale store error when leaving the page
  useEffect(() => () => clearError(), [clearError]);

  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Controls whether the form is in view or edit mode
  const [isEditing, setIsEditing] = useState(false);

  const handleEdit = () => {
    // Reset form fields to current user data before editing
    setUsername(user?.username || '');
    setEmail(user?.email || '');
    setPassword('');
    setConfirmPassword('');
    clearError();
    setValidationError(null);
    setSuccessMessage(null);
    setIsEditing(true);
  };

  const handleCancel = () => {
    // Discard changes and return to view mode
    setUsername(user?.username || '');
    setEmail(user?.email || '');
    setPassword('');
    setConfirmPassword('');
    setIsEditing(false);
    clearError();
    setValidationError(null);
    setSuccessMessage(null);
  };

  const handleUpdateSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setValidationError(null);
    setSuccessMessage(null);

    if (!username.trim() || !email.trim()) {
      setValidationError('Username and email cannot be left blank');
      return;
    }

    // Validate password only if a new one is provided
    if (password) {
      if (password.length < 6) {
        setValidationError('Password must be at least 6 characters');
        return;
      }
      if (password !== confirmPassword) {
        setValidationError('Passwords do not match');
        return;
      }
    }

    try {
      await updateProfile({
        username: username.trim(),
        email: email.trim(),
        password: password || undefined, // Keep unchanged if empty
      });

      setPassword('');
      setConfirmPassword('');
      setSuccessMessage('> Profile parameters reconfigured and committed to database successfully.');
      setIsEditing(false); // Back to view mode on success
    } catch (err) {
      // Error handled globally by the auth store
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans flex flex-col selection:bg-brand-100 selection:text-brand-900">
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-surface/85 px-4 py-3 backdrop-blur-md md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="shrink-0 cursor-pointer rounded-md border-none bg-transparent p-1.5 text-ink-subtle transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
            aria-label="Back to dashboard"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="flex min-w-0 items-center gap-2">
            <Terminal className="shrink-0 text-brand-600" size={18} />
            <span className="truncate text-sm font-semibold tracking-tight text-ink">Account settings</span>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center p-4">
        <section className="w-full max-w-md space-y-5 rounded-xl border border-line bg-surface p-5 md:p-6 shadow-card animate-ui-enter">
          <div className="flex items-center gap-2.5 border-b border-line pb-3">
            <User className="shrink-0 text-brand-600" size={18} />
            <h2 className="text-sm font-semibold text-ink">{isEditing ? 'Edit profile' : 'Your profile'}</h2>
          </div>

          {/* View mode – read-only */}
          {!isEditing && (
            <div className="space-y-4">
              <div>
                <span className="mb-1 block text-xs font-medium text-ink-subtle">Username</span>
                <p className="text-sm font-medium text-ink">{user?.username}</p>
              </div>
              <div>
                <span className="mb-1 block text-xs font-medium text-ink-subtle">Email</span>
                <p className="text-sm font-medium text-ink">{user?.email}</p>
              </div>
              <div>
                <span className="mb-1 block text-xs font-medium text-ink-subtle">Password</span>
                <p className="text-sm text-ink-muted">••••••••</p>
              </div>

              <div className="pt-2">
                <Button onClick={handleEdit}>
                  <Edit3 size={16} />
                  Edit profile
                </Button>
              </div>
            </div>
          )}

          {/* Edit mode – form */}
          {isEditing && (
            <form onSubmit={handleUpdateSubmit} className="space-y-3">
              <Input
                label="Username"
                placeholder="e.g., sharif_matrix"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
              />

              <Input
                label="Email address"
                type="email"
                placeholder="sharif@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />

              <div className="space-y-3 border-t border-line pt-3">
                <Input
                  label="New password"
                  type="password"
                  placeholder="Leave blank to keep current"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                />
                <Input
                  label="Confirm new password"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isLoading || !password} // disabled until password entered
                />
              </div>

              {(error || validationError) && (
                <div className="flex items-start gap-2.5 rounded-lg border border-danger-line bg-danger-soft p-3 text-sm leading-relaxed text-danger">
                  <ShieldAlert size={16} className="mt-0.5 shrink-0" />
                  <span>{validationError || error}</span>
                </div>
              )}

              {successMessage && (
                <div className="flex items-start gap-2.5 rounded-lg border border-success-line bg-success-soft p-3 text-sm leading-relaxed text-success">
                  <Terminal size={16} className="mt-0.5 shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              <div className="flex gap-3 pt-3">
                <Button type="button" onClick={handleCancel} disabled={isLoading} variant="ghost" className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" isLoading={isLoading} variant="primary" className="flex-1">
                  Save changes
                </Button>
              </div>
            </form>
          )}
        </section>
      </main>
    </div>
  );
};
