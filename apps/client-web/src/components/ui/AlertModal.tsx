import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Modal } from './Modal';
import { modalButton } from './modalStyles';

interface AlertModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onClose: () => void;
}

export const AlertModal: React.FC<AlertModalProps> = ({ isOpen, title, message, onClose }) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="max-w-sm"
      icon={<ShieldAlert size={18} className="text-danger shrink-0" />}
      footer={
        <button type="button" onClick={onClose} className={`${modalButton.primary} w-full`}>
          Dismiss
        </button>
      }
    >
      <p className="rounded-lg border border-danger-line bg-danger-soft p-3 text-sm leading-relaxed text-danger">
        {message}
      </p>
    </Modal>
  );
};