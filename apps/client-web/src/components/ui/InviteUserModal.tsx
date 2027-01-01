import React, { useState } from 'react';
import axiosInstance from '../../lib/axios';
import { UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Modal } from './Modal';
import { modalButton, modalField } from './modalStyles';
import { getApiErrorMessage } from '../../lib/apiError';

interface InviteUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  boardId: string;
}

export const InviteUserModal: React.FC<InviteUserModalProps> = ({ isOpen, onClose, boardId }) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleInviteSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!email.trim()) {
      setError('Email address cannot be empty');
      return;
    }

    setIsLoading(true);
    try {
      // POST /api/boards/invite
      await axiosInstance.post('/boards/invite', { boardId, email });

      setSuccessMessage(`Invitation sent for: ${email}`);
      setEmail('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to send invitation'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseModal = () => {
    setError(null);
    setSuccessMessage(null);
    setEmail('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCloseModal}
      title="Invite collaborator"
      icon={<UserPlus size={18} className="text-brand-600 shrink-0" />}
      footer={
        <>
          <button type="button" onClick={handleCloseModal} className={modalButton.ghost}>
            Close
          </button>
          <button type="submit" form="invite-user-form" disabled={isLoading} className={modalButton.primary}>
            {isLoading ? 'Sending…' : 'Send invitation'}
          </button>
        </>
      }
    >
      <form id="invite-user-form" onSubmit={handleInviteSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="invite-user-email" className={modalField.label}>
            Email address
          </label>
          <input
            id="invite-user-email"
            type="email"
            placeholder="someone@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            className={modalField.input}
            autoFocus
          />
        </div>

        {/* FEEDBACK */}
        {error && (
          <div className="flex items-start gap-2.5 rounded-lg border border-danger-line bg-danger-soft p-3 text-sm leading-relaxed text-danger">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMessage && (
          <div className="flex items-start gap-2.5 rounded-lg border border-success-line bg-success-soft p-3 text-sm leading-relaxed text-success">
            <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}
      </form>
    </Modal>
  );
};