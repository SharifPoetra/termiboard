import React from 'react';
import { Plus, LayoutGrid } from 'lucide-react';

interface AddColumnFormProps {
  isAdding: boolean;
  columnName: string;
  onColumnNameChange: (value: string) => void;
  onStartAdding: () => void;
  onCancel: () => void;
  onSubmit: (e: React.SyntheticEvent) => void;
}

export const AddColumnForm: React.FC<AddColumnFormProps> = ({
  isAdding,
  columnName,
  onColumnNameChange,
  onStartAdding,
  onCancel,
  onSubmit,
}) => {
  if (!isAdding) {
    return (
      <button
        onClick={onStartAdding}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong py-2.5 text-xs font-medium text-ink-muted transition-colors hover:border-brand-300 hover:bg-surface hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
      >
        <LayoutGrid size={14} /> Add column
      </button>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-xl border border-brand-200 bg-surface p-3 shadow-card">
      <div>
        <label htmlFor="add-column-name" className="mb-1.5 block text-xs font-medium text-ink-muted">
          Column name
        </label>
        <input
          id="add-column-name"
          type="text"
          placeholder="e.g., In Progress"
          value={columnName}
          onChange={(e) => onColumnNameChange(e.target.value)}
          className="w-full rounded-lg border border-line bg-surface px-2.5 py-2 text-sm text-ink outline-none transition-shadow placeholder:text-ink-faint focus-visible:border-brand-500 focus-visible:ring-4 focus-visible:ring-brand-500/20"
          autoFocus
        />
      </div>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="cursor-pointer rounded-md border-none bg-transparent px-2.5 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!columnName.trim()}
        >
          <Plus size={13} /> Add
        </button>
      </div>
    </form>
  );
};
