import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/authStore';
import { useBoardStore } from '../../../store/boardStore';
import { ColumnContainer } from '../components/ColumnContainer';
import { CardItem } from '../components/CardItem';
import { BoardHeader } from '../components/BoardHeader';
import { AddColumnForm } from '../components/AddColumnForm';
import { ConfirmModal } from '../../../components/ui/ConfirmModal';
import { EditBoardModal } from '../../../components/ui/EditBoardModal';
import { InviteUserModal } from '../../../components/ui/InviteUserModal';
import { BoardMembersModal } from '../../../components/ui/BoardMembersModal';
import { useDragAndDrop } from '../hooks/useDragAndDrop';
import { useBoardSocket } from '../hooks/useBoardSocket';
import { Card } from '@termiboard/core';
import { DragDropProvider, DragOverlay } from '@dnd-kit/react';
import { PointerSensor, PointerActivationConstraints } from '@dnd-kit/dom';
import { LayoutGrid, Plus } from 'lucide-react';

export const BoardDetailPage: React.FC = () => {
  const { boardId } = useParams<{ boardId: string }>();
  if (!boardId) return null;

  return <BoardDetailContent boardId={boardId} />;
};

interface BoardDetailContentProps {
  boardId: string;
}

const BoardDetailContent: React.FC<BoardDetailContentProps> = ({ boardId }) => {
  const navigate = useNavigate();
  const {
    columns,
    cards,
    currentBoard,
    boards,
    deleteBoard,
    kickMember,
    setCurrentBoard,
    fetchColumns,
    createColumn,
    updateBoard,
  } = useBoardStore();

  const { user } = useAuthStore();

  // Drag & drop hook
  const {
    localCards,
    setLocalCards,
    activeCard,
    persistingCardId,
    isLocallyDragging,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
  } = useDragAndDrop();

  // WebSocket hook
  useBoardSocket(boardId, user?.id);

  // --- Modal & UI State ---
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);
  const [newColumnName, setNewColumnName] = useState('');
  const [isAddingColumn, setIsAddingColumn] = useState(false);

  // Sensors configuration
  const sensors = [
    PointerSensor.configure({
      activationConstraints: [
        new PointerActivationConstraints.Delay({
          value: 250,
          tolerance: 5,
        }),
      ],
    }),
  ];

  // Fetch columns on mount
  useEffect(() => {
    fetchColumns(boardId);
  }, [boardId, fetchColumns]);

  // Sync current board from boards list
  useEffect(() => {
    const active = boards.find((b) => b.id === boardId) || null;
    setCurrentBoard(active);
  }, [boardId, boards, setCurrentBoard]);

  // Sync local cards from store unless dragging
  useEffect(() => {
    if (isLocallyDragging.current) return;
    setLocalCards(cards);
  }, [cards, setLocalCards, isLocallyDragging]);

  // --- Board Actions ---
  const handleExecuteUpdateBoard = async (name: string, description: string) => {
    try {
      await updateBoard(boardId, { name, description });
    } catch (err) {
      console.error('Board update failed', err);
    } finally {
      setEditModalOpen(false);
    }
  };

  const handleExecuteDeleteBoard = async () => {
    try {
      await deleteBoard(boardId);
      navigate('/dashboard');
    } catch (err) {
      console.error('Board delete failed', err);
    } finally {
      setIsConfirmOpen(false);
    }
  };

  const handleLeaveBoard = async () => {
    if (!user?.id) return;
    try {
      await kickMember(boardId, user.id);
      navigate('/dashboard');
    } catch (err) {
      console.error('Leave board failed', err);
    }
  };

  const handleCreateColumn = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!newColumnName.trim()) return;
    try {
      const nextPosition = String(columns.length + 1);
      await createColumn({ boardId, name: newColumnName, position: nextPosition });
      setNewColumnName('');
      setIsAddingColumn(false);
    } catch (err) {
      console.error('Create column failed', err);
    }
  };

  const EMPTY_CARDS: Card[] = [];

  return (
    <div className="flex min-h-screen flex-col overflow-x-auto bg-canvas font-sans text-ink selection:bg-brand-100 selection:text-brand-900">
      {/* Header */}
      <BoardHeader
        boardName={currentBoard?.name || ''}
        boardId={boardId}
        onEdit={() => setEditModalOpen(true)}
        onDelete={() => setIsConfirmOpen(true)}
        onLeave={() => setIsLeaveModalOpen(true)}
        onInvite={() => setInviteModalOpen(true)}
        onMembers={() => setIsMembersModalOpen(true)}
      />

      {/* Kanban Board */}
      <DragDropProvider
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <main
          style={{ touchAction: 'pan-x pan-y' }}
          className="custom-scrollbar flex flex-1 items-start gap-4 overflow-x-auto p-4 md:p-6 select-none"
        >
          {columns.length === 0 ? (
            isAddingColumn ? (
              // Show form in center when adding first column
              <div className="flex h-full min-h-[60vh] flex-1 items-center justify-center">
                <div className="w-72 sm:w-80">
                  <AddColumnForm
                    isAdding={isAddingColumn}
                    columnName={newColumnName}
                    onColumnNameChange={setNewColumnName}
                    onStartAdding={() => setIsAddingColumn(true)}
                    onCancel={() => setIsAddingColumn(false)}
                    onSubmit={handleCreateColumn}
                  />
                </div>
              </div>
            ) : (
              /* Empty board state */
              <div className="flex h-full min-h-[60vh] flex-1 items-center justify-center">
                <div className="max-w-sm space-y-4 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50">
                    <LayoutGrid className="text-brand-600" size={22} />
                  </div>
                  <h3 className="text-sm font-semibold text-ink">No columns yet</h3>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    This board has no columns. Create your first one to start organizing tasks.
                  </p>
                  <button
                    onClick={() => setIsAddingColumn(true)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
                  >
                    <Plus size={15} /> Add first column
                  </button>
                </div>
              </div>
            )
          ) : (
            <>
              {columns.map((column) => {
                const columnCards = localCards[column.id] ?? EMPTY_CARDS;
                return (
                  <ColumnContainer
                    key={column.id}
                    column={column}
                    localCards={columnCards}
                    persistingCardId={persistingCardId}
                  />
                );
              })}

              {/* Add Column */}
              <div className="w-72 shrink-0 sm:w-80">
                <AddColumnForm
                  isAdding={isAddingColumn}
                  columnName={newColumnName}
                  onColumnNameChange={setNewColumnName}
                  onStartAdding={() => setIsAddingColumn(true)}
                  onCancel={() => setIsAddingColumn(false)}
                  onSubmit={handleCreateColumn}
                />
              </div>
            </>
          )}
        </main>

        {/* Drag Overlay */}
        <DragOverlay dropAnimation={{ duration: 200, easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)' }}>
          {activeCard ? (
            <div className="w-72 scale-105 rotate-1 transform cursor-grabbing opacity-80 transition-transform sm:w-80">
              <CardItem card={activeCard} isOverlay />
            </div>
          ) : null}
        </DragOverlay>
      </DragDropProvider>

      {/* Modals */}
      <ConfirmModal
        isOpen={isConfirmOpen}
        title="Delete board"
        message="Are you sure you want to permanently delete this board? This will delete all columns and cards inside it."
        onConfirm={handleExecuteDeleteBoard}
        onCancel={() => setIsConfirmOpen(false)}
      />
      {editModalOpen && (
        <EditBoardModal
          key={currentBoard?.id ?? boardId}
          isOpen
          onClose={() => setEditModalOpen(false)}
          initialData={currentBoard ? { name: currentBoard.name, description: currentBoard.description || '' } : null}
          onConfirm={handleExecuteUpdateBoard}
        />
      )}
      <InviteUserModal isOpen={inviteModalOpen} onClose={() => setInviteModalOpen(false)} boardId={boardId} />
      <ConfirmModal
        isOpen={isLeaveModalOpen}
        title="Leave board"
        message="Are you sure you want to leave this board? You will be removed from the member list."
        onConfirm={handleLeaveBoard}
        onCancel={() => setIsLeaveModalOpen(false)}
      />
      <BoardMembersModal isOpen={isMembersModalOpen} onClose={() => setIsMembersModalOpen(false)} boardId={boardId!} />
    </div>
  );
};
