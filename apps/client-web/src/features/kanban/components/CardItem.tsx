import React, { useState } from 'react';
import { Card } from '@termiboard/core';
import { useBoardStore } from '../../../store/boardStore';
import { ConfirmModal } from '../../../components/ui/ConfirmModal';
import { EditCardModal } from '../../../components/ui/EditCardModal';
import { Calendar, Hash, Edit2, X, Loader2 } from 'lucide-react';
import { useSortable } from '@dnd-kit/react/sortable';
import { Feedback } from '@dnd-kit/dom';
import { closestCenter } from '@dnd-kit/collision';

interface CardItemProps {
  card: Card;
  isOverlay?: boolean;
  index?: number;
  isPersisting?: boolean;
}

export const CardItem: React.FC<CardItemProps> = React.memo(({ card, isOverlay = false, index = 0, isPersisting }) => {
  const { updateCard, deleteCard } = useBoardStore();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  // Connect to dnd-kit sortable
  const sortable = useSortable({
    id: card.id,
    index,
    disabled: isOverlay,
    data: { type: 'Card', columnId: card.columnId },
    plugins: isOverlay ? [] : [Feedback.configure({ feedback: 'clone' })],
    collisionDetector: closestCenter,
  });

  const { ref, isDragging } = sortable;

  // Hide original element during drag, only show overlay
  const style = {
    opacity: isDragging && !isOverlay ? 0 : 1,
  };

  const handleSaveCardData = async (newTitle: string, newContent: string) => {
    try {
      await updateCard(card.id, { title: newTitle, content: newContent });
    } catch (err) {
      console.error('Failed to update card', err);
    } finally {
      setIsEditOpen(false);
    }
  };

  const handleExecuteDeleteCard = async () => {
    try {
      await deleteCard(card.id);
    } catch (err) {
      console.error('Card deletion failed', err);
    } finally {
      setIsConfirmOpen(false);
    }
  };

  return (
    <div
      ref={ref}
      style={style}
      className={`relative min-w-0 wrap-break-word rounded-lg border bg-surface p-3 shadow-card transition-all group select-none ${
        isOverlay
          ? 'cursor-grabbing scale-[1.02] border-brand-500 shadow-pop ring-2 ring-brand-500/20'
          : 'cursor-grab border-line hover:border-line-strong hover:shadow-card-hover active:cursor-grabbing'
      }`}
    >
      <h4 className="mb-1 wrap-break-word whitespace-normal pr-14 text-sm font-medium leading-relaxed text-ink transition-colors group-hover:text-brand-600">
        {card.title}
      </h4>

      {card.content && (
        <p className="mb-3 wrap-break-word whitespace-pre-wrap text-xs leading-relaxed text-ink-muted">{card.content}</p>
      )}

      <div className="flex items-center justify-between border-t border-line pt-2 text-xs text-ink-subtle">
        <span className="flex items-center gap-1 truncate font-mono">
          <Hash size={12} className="shrink-0" /> {card.id ? card.id.substring(0, 6) : 'task'}
        </span>
        <span className="flex shrink-0 items-center gap-1">
          <Calendar size={12} /> {new Date(card.createdAt).toLocaleDateString()}
        </span>
      </div>

      {!isOverlay && (
        <div
          className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 rounded-md bg-surface/90 py-0.5 pl-1 backdrop-blur-xs"
          // Prevent button clicks from interfering with drag
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          {isPersisting ? (
            <Loader2 size={15} className="animate-spin text-brand-600" />
          ) : (
            <>
              <button
                onClick={() => setIsEditOpen(true)}
                className="cursor-pointer rounded-md border border-line bg-surface p-1 text-ink-subtle shadow-sm transition-colors hover:text-brand-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
                title="Edit task"
                aria-label="Edit task"
              >
                <Edit2 size={12} />
              </button>
              <button
                onClick={() => setIsConfirmOpen(true)}
                className="cursor-pointer rounded-md border border-line bg-surface p-1 text-ink-subtle shadow-sm transition-colors hover:text-danger focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
                title="Delete task"
                aria-label="Delete task"
              >
                <X size={13} />
              </button>
            </>
          )}
        </div>
      )}

      {!isOverlay && (
        <>
          {isEditOpen && (
            <EditCardModal
              initialTitle={card.title}
              initialContent={card.content || ''}
              onSave={handleSaveCardData}
              onCancel={() => setIsEditOpen(false)}
            />
          )}
          <ConfirmModal
            isOpen={isConfirmOpen}
            title="Delete Card"
            message={`Delete task "${card.title}"?`}
            onConfirm={handleExecuteDeleteCard}
            onCancel={() => setIsConfirmOpen(false)}
          />
        </>
      )}
    </div>
  );
});

CardItem.displayName = 'CardItem';
