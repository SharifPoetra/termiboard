import React, { useEffect, useState } from 'react';
import { Column, Card } from '@termiboard/core';
import { useBoardStore } from '../../../store/boardStore';
import { CardItem } from './CardItem';
import { ConfirmModal } from '../../../components/ui/ConfirmModal';
import { Plus, PlusCircle, Trash2 } from 'lucide-react';
import { useDroppable } from '@dnd-kit/react';
import { pointerIntersection } from '@dnd-kit/collision';

interface ColumnContainerProps {
  column: Column;
  localCards?: Card[];
  persistingCardId?: string | null;
}

export const ColumnContainer: React.FC<ColumnContainerProps> = ({ column, localCards, persistingCardId }) => {
  if (!column) return null;

  return <ColumnContent column={column} localCards={localCards} persistingCardId={persistingCardId} />;
};

interface ColumnContentProps {
  column: Column;
  localCards?: Card[];
  persistingCardId?: string | null;
}

const ColumnContent: React.FC<ColumnContentProps> = ({ column, localCards, persistingCardId }) => {
  const { cards, fetchCards, createCard, updateColumn, deleteColumn } = useBoardStore();

  const [isAdding, setIsAdding] = useState(false);
  const [cardTitle, setCardTitle] = useState('');
  const [cardContent, setCardContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [columnName, setColumnName] = useState(column.name);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  // Make column a drop target for cards
  const { ref } = useDroppable({
    id: column.id,
    data: { type: 'Column', columnId: column.id },
    collisionDetector: pointerIntersection,
  });

  // Load cards on mount if not cached
  useEffect(() => {
    if (column.id && !useBoardStore.getState().cards[column.id]) {
      fetchCards(column.id);
    }
  }, [column.id, fetchCards]);

  const columnCards = localCards || cards[column.id] || [];

  const handleUpdateColumnName = async () => {
    if (!columnName.trim() || columnName === column.name) {
      setIsEditingTitle(false);
      return;
    }
    try {
      await updateColumn(column.id, { name: columnName });
    } catch (err) {
      console.error('Failed to update column name', err);
    } finally {
      setIsEditingTitle(false);
    }
  };

  const handleAddCard = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!cardTitle.trim()) return;
    setIsSubmitting(true);
    try {
      const nextPosition = String(columnCards.length + 1);
      await createCard({
        columnId: column.id,
        title: cardTitle,
        content: cardContent,
        position: nextPosition,
      });
      setCardTitle('');
      setCardContent('');
      setIsAdding(false);
    } catch (err) {
      console.error('Failed to create task card', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExecuteDeleteColumn = async () => {
    try {
      await deleteColumn(column.id);
    } catch (err) {
      console.error('Column deletion failed', err);
    } finally {
      setIsConfirmOpen(false);
    }
  };

  return (
    <div
      ref={ref}
      className="flex max-h-[75vh] w-72 shrink-0 flex-col rounded-xl border border-line bg-surface-muted/70 sm:w-80"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between rounded-t-xl border-b border-line bg-surface/70 px-3 py-2.5 backdrop-blur-sm">
        <div className="mr-2 flex min-w-0 flex-1 items-center gap-2">
          {isEditingTitle ? (
            <input
              type="text"
              value={columnName}
              onChange={(e) => setColumnName(e.target.value)}
              onBlur={handleUpdateColumnName}
              onKeyDown={(e) => e.key === 'Enter' && handleUpdateColumnName()}
              aria-label="Column name"
              className="w-full rounded-md border border-brand-500 bg-surface px-2 py-1 text-sm font-medium text-ink outline-none ring-4 ring-brand-500/20"
              autoFocus
            />
          ) : (
            <h3
              onClick={() => {
                // Seed the input from the latest column name when entering edit mode
                setColumnName(column.name);
                setIsEditingTitle(true);
              }}
              className="flex min-w-0 cursor-pointer items-center gap-1 truncate text-sm font-semibold text-ink transition-colors hover:text-brand-600"
              title="Click to rename column"
            >
              <span className="truncate">{column.name}</span>
            </h3>
          )}
          <span className="shrink-0 rounded-md border border-line bg-surface px-1.5 py-0.5 text-xs text-ink-subtle">
            {columnCards.length}
          </span>
        </div>
        <button
          onClick={() => setIsConfirmOpen(true)}
          className="shrink-0 cursor-pointer rounded-md border-none bg-transparent p-1 text-ink-subtle transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
          title="Delete column"
          aria-label="Delete column"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="custom-scrollbar flex-1 space-y-2 overflow-y-auto bg-surface-muted/30 p-2.5">
        {columnCards.map((card, index) => (
          <CardItem key={card.id} card={card} index={index} isPersisting={persistingCardId === card.id} />
        ))}

        {columnCards.length === 0 && !isAdding && (
          <p className="py-4 text-center text-xs text-ink-faint">No cards yet</p>
        )}

        {isAdding && (
          <form onSubmit={handleAddCard} className="space-y-2 rounded-lg border border-brand-200 bg-surface p-3 shadow-card">
            <input
              type="text"
              placeholder="Task title"
              value={cardTitle}
              onChange={(e) => setCardTitle(e.target.value)}
              aria-label="Task title"
              className="w-full rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm text-ink outline-none transition-shadow placeholder:text-ink-faint focus-visible:border-brand-500 focus-visible:ring-4 focus-visible:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              autoFocus
              disabled={isSubmitting}
            />
            <textarea
              placeholder="Task description"
              value={cardContent}
              onChange={(e) => setCardContent(e.target.value)}
              aria-label="Task description"
              className="h-14 w-full resize-none rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm text-ink outline-none transition-shadow placeholder:text-ink-faint focus-visible:border-brand-500 focus-visible:ring-4 focus-visible:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isSubmitting}
            />
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="cursor-pointer rounded-md border-none bg-transparent px-2.5 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex cursor-pointer items-center gap-1.5 rounded-md bg-brand-600 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isSubmitting || !cardTitle.trim()}
              >
                <Plus size={13} /> Add
              </button>
            </div>
          </form>
        )}
      </div>

      {!isAdding && (
        <div className="border-t border-line bg-surface/50 p-2">
          <button
            onClick={() => setIsAdding(true)}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-line-strong bg-transparent py-2 text-xs font-medium text-ink-muted transition-colors hover:border-brand-300 hover:bg-surface hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
          >
            <PlusCircle size={13} /> Add card
          </button>
        </div>
      )}

      <ConfirmModal
        isOpen={isConfirmOpen}
        title="Delete column"
        message={`Delete column "${column.name}"? This will remove all cards inside.`}
        onConfirm={handleExecuteDeleteColumn}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </div>
  );
};
