import React from 'react';
import { ShieldCheck, FileText } from 'lucide-react';
import { Modal } from './Modal';
import { modalButton } from './modalStyles';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'privacy' | 'terms';
}

const HEADING = 'text-sm font-semibold text-ink';
const BODY = 'text-sm leading-relaxed text-ink-muted';

export const LegalModal: React.FC<LegalModalProps> = ({ isOpen, onClose, type }) => {
  const isPrivacy = type === 'privacy';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isPrivacy ? 'Privacy Policy' : 'Terms of Use'}
      size="max-w-lg"
      icon={
        isPrivacy ? (
          <ShieldCheck size={18} className="text-brand-600 shrink-0" />
        ) : (
          <FileText size={18} className="text-brand-600 shrink-0" />
        )
      }
      footer={
        <button type="button" onClick={onClose} className={modalButton.primary}>
          Got it
        </button>
      }
    >
      <div className="space-y-4">
        <p className="text-xs text-ink-subtle border-b border-line pb-2">
          Last updated {new Date().getFullYear()}
        </p>

        {isPrivacy ? (
          /* PRIVACY POLICY CONTENT */
          <>
            <section className="space-y-1.5">
              <h3 className={HEADING}>1. Information we collect</h3>
              <p className={BODY}>
                TermiBoard collects basic profile details (username, email address, and encrypted passwords) solely to
                create personal user workspaces and maintain secure session authorization.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className={HEADING}>2. Data synchronization</h3>
              <p className={BODY}>
                When you interact with a real-time board, changes are synchronized instantly across its members. Your
                board data stays isolated and is never sold or shared with third parties.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className={HEADING}>3. Storage &amp; security</h3>
              <p className={BODY}>
                Local storage and session cookies are used strictly to keep you signed in. Logging out clears all
                authentication state.
              </p>
            </section>
          </>
        ) : (
          /* TERMS OF USE CONTENT */
          <>
            <section className="space-y-1.5">
              <h3 className={HEADING}>1. Account responsibility</h3>
              <p className={BODY}>
                By creating a TermiBoard account you are responsible for keeping your login credentials secure. Access
                is personal and non-transferable.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className={HEADING}>2. Acceptable use</h3>
              <p className={BODY}>
                You may not abuse the real-time communication systems, attempt unauthorized API access, or overload
                board synchronization with automated traffic.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className={HEADING}>3. Limitation of liability</h3>
              <p className={BODY}>
                TermiBoard is provided "as-is". We are not liable for connection dropouts, hosting errors, or
                unavoidable data desynchronization.
              </p>
            </section>
          </>
        )}
      </div>
    </Modal>
  );
};