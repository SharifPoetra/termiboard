import React, { useState, useEffect } from 'react';
import { SquarePen } from 'lucide-react';
import { Modal } from './Modal';
import { modalButton, modalField } from './modalStyles';

interface EditCardModalProps {
  isOpen: boolean;
  initialTitle: string;
  initialContent: string;
  onSave: (title: string, content: string) => Promise<void>;
  onCancel: () => void;
}

export const EditCardModal: React.FC<EditCardModalProps> = ({
  isOpen,
  initialTitle,
  initialContent,
  onSave,
  onCancel,
}) => {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTitle(initialTitle);
      setContent(initialContent);
      setError('');
    }
  }, [isOpen, initialTitle, initialContent]);

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title cannot be empty.');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      await onSave(title.trim(), content.trim());
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update task card data.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isLoading ? () => undefined : onCancel}
      title="Edit card"
      icon={<SquarePen size={18} className="text-brand-600 shrink-0" />}
      footer={
        <>
          <button type="button" onClick={onCancel} disabled={isLoading} className={modalButton.ghost}>
            Cancel
          </button>
          <button
            type="submit"
            form="edit-card-form"
            disabled={isLoading || !title.trim()}
            className={modalButton.primary}
          >
            {isLoading ? 'Saving…' : 'Save changes'}
          </button>
        </>
      }
    >
      <form id="edit-card-form" onSubmit={handleSubmit} className="space-y-4">
        {error && <p className={modalField.error}>{error}</p>}

        {/* FIELD: TITLE */}
        <div className="space-y-1.5">
          <label htmlFor="edit-card-title" className={modalField.label}>
            Task title
          </label>
          <input
            id="edit-card-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title"
            className={modalField.input}
            disabled={isLoading}
            autoFocus
            required
          />
        </div>

        {/* FIELD: CONTENT */}
        <div className="space-y-1.5">
          <label htmlFor="edit-card-content" className={modalField.label}>
            Description
          </label>
          <textarea
            id="edit-card-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Enter task description or content"
            className={`${modalField.input} h-28 resize-none leading-relaxed`}
            disabled={isLoading}
          />
        </div>
      </form>
    </Modal>
  );
};