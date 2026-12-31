import React, { useState, useEffect } from 'react';
import { Cpu } from 'lucide-react';
import { Modal } from './Modal';
import { modalButton, modalField } from './modalStyles';

interface EditBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (name: string, description: string) => Promise<void>;
  initialData: { name: string; description: string } | null;
}

export const EditBoardModal: React.FC<EditBoardModalProps> = ({ isOpen, onClose, onConfirm, initialData }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && initialData) {
      setName(initialData.name);
      setDescription(initialData.description || '');
      setError('');
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Board name cannot be empty.');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      await onConfirm(name.trim(), description.trim());
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update board settings.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit board"
      icon={<Cpu size={18} className="text-brand-600 shrink-0" />}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={isLoading} className={modalButton.ghost}>
            Cancel
          </button>
          <button type="submit" form="edit-board-form" disabled={isLoading || !name.trim()} className={modalButton.primary}>
            {isLoading ? 'Saving…' : 'Save changes'}
          </button>
        </>
      }
    >
      <form id="edit-board-form" onSubmit={handleSubmit} className="space-y-4">
        {error && <p className={modalField.error}>{error}</p>}

        {/* FIELD: BOARD NAME */}
        <div className="space-y-1.5">
          <label htmlFor="edit-board-name" className={modalField.label}>
            Board name
          </label>
          <input
            id="edit-board-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter board name"
            className={modalField.input}
            disabled={isLoading}
            autoFocus
            required
          />
        </div>

        {/* FIELD: DESCRIPTION */}
        <div className="space-y-1.5">
          <label htmlFor="edit-board-description" className={modalField.label}>
            Description
          </label>
          <textarea
            id="edit-board-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter board description"
            className={`${modalField.input} h-24 resize-none leading-relaxed`}
            disabled={isLoading}
          />
        </div>
      </form>
    </Modal>
  );
};
