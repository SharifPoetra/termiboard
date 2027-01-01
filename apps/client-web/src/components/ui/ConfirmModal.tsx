import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { modalButton } from './modalStyles';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({ isOpen, title, message, onConfirm, onCancel }) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title="Confirm"
      size="max-w-md"
      icon={<AlertTriangle size={18} className="text-danger shrink-0" />}
      footer={
        <>
          <button type="button" onClick={onCancel} className={modalButton.ghost}>
            Cancel
          </button>
          <button type="button" onClick={onConfirm} className={modalButton.danger}>
            Confirm
          </button>
        </>
      }
    >
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <p className="mt-3 rounded-lg bg-surface-muted p-3 text-sm leading-relaxed text-ink-muted">{message}</p>
    </Modal>
  );
};