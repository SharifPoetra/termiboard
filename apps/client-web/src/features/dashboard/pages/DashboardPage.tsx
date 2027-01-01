import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Board } from '@termiboard/core';
import { useBoardStore } from '../../../store/boardStore';
import { useAuthStore } from '../../../store/authStore';
import { useNotificationStore } from '../../../store/notificationStore';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { ConfirmModal } from '../../../components/ui/ConfirmModal';
import { AlertModal } from '../../../components/ui/AlertModal';
import { EditBoardModal } from '../../../components/ui/EditBoardModal';
import { useSocket } from '../../../hooks/useSocket';
import { FolderPlus, Terminal, Layout, LogOut, TerminalSquare, Trash2, Edit2, Bell, Loader2 } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { boards, fetchBoards, createBoard, updateBoard, deleteBoard, isLoading, error, clearError } = useBoardStore();

  // Clear stale store error when leaving the page
  useEffect(() => () => clearError(), [clearError]);
  const { invitations, addInvitation, acceptInvitation, rejectInvitation, fetchPendingInvitations } =
    useNotificationStore();

  const [actionLoading, setActionLoading] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  const [newBoardDesc, setNewBoardDesc] = useState('');
  const [formError, setFormError] = useState('');
  const [isEvacuated, setIsEvacuated] = useState(() => sessionStorage.getItem('TERMINAL_EVAC_SIGNAL') === 'true');

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingBoard, setEditingBoard] = useState<{ id: string; name: string; description: string } | null>(null);

  const [notiDropdownOpen, setNotiDropdownOpen] = useState(false);
  const notiDropdownRef = useRef<HTMLDivElement>(null);

  const socket = useSocket({ subscribeNotifications: true });

  // Real-time invitation listener
  useEffect(() => {
    if (!socket) return;
    socket.on('invitation_received', (payload) => {
      console.log('[WS_STREAM] Live invitation package arrived:', payload);
      addInvitation(payload.data);
    });
    return () => {
      socket.off('invitation_received');
    };
  }, [socket, addInvitation]);

  // Initial fetch & evacuation signal
  useEffect(() => {
    fetchBoards();
    fetchPendingInvitations();
    sessionStorage.removeItem('TERMINAL_EVAC_SIGNAL');
  }, [fetchBoards, fetchPendingInvitations]);

  // Close notification dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notiDropdownRef.current && !notiDropdownRef.current.contains(event.target as Node)) {
        setNotiDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const handleFocusInput = () => {
    inputRef.current?.focus();
    inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleCreateBoard = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setFormError('');

    if (!newBoardName.trim()) {
      setFormError('Board name cannot be empty');
      return;
    }

    try {
      await createBoard({ name: newBoardName, description: newBoardDesc });
      setNewBoardName('');
      setNewBoardDesc('');
    } catch {
      // Error handled globally by the store
    }
  };

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedBoardData, setSelectedBoardData] = useState<{ id: string; name: string } | null>(null);

  const handleDeleteOpenConfirm = (e: React.MouseEvent, boardId: string, boardName: string) => {
    e.stopPropagation(); // Prevent navigation to board on delete click
    setSelectedBoardData({ id: boardId, name: boardName });
    setDeleteModalOpen(true);
  };

  const handleOpenEdit = (e: React.MouseEvent, board: Board) => {
    e.stopPropagation(); // Prevent navigation to board on edit click
    setEditingBoard({ id: board.id, name: board.name, description: board.description || '' });
    setEditModalOpen(true);
  };

  const handleExecuteDelete = async () => {
    if (!selectedBoardData) return;
    try {
      await deleteBoard(selectedBoardData.id);
    } catch (err) {
      console.error('Board destruction sequence aborted', err);
    } finally {
      setDeleteModalOpen(false);
      setSelectedBoardData(null);
    }
  };

  const handleAccept = async (boardId: string) => {
    setActionLoading(true);
    try {
      await acceptInvitation(boardId);
      await fetchBoards();
    } catch (err) {
      console.error('Failed to accept board sequence:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (boardId: string) => {
    setActionLoading(true);
    try {
      await rejectInvitation(boardId);
    } catch (err) {
      console.error('Failed to reject board sequence:', err);
    } finally {
      setActionLoading(false);
    }
  };

  // Logout then redirect to home
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas font-sans text-ink selection:bg-brand-100 selection:text-brand-900">
      <header className="sticky top-0 z-40 flex flex-row items-center justify-between gap-4 border-b border-line bg-surface/85 px-4 py-3 backdrop-blur-md md:px-6">
        <div className="flex min-w-0 items-center gap-2 md:gap-3">
          <Terminal className="shrink-0 text-brand-600" size={18} />
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 text-sm font-semibold tracking-tight text-ink">Dashboard</span>
            <button
              onClick={() => navigate('/profile')}
              className="cursor-pointer truncate rounded-md border border-line bg-surface-muted px-2 py-1 text-xs text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
              title="Open profile settings"
            >
              {user?.username}
            </button>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {/* Notification bell */}
          <div className="relative" ref={notiDropdownRef}>
            <button
              onClick={() => setNotiDropdownOpen(!notiDropdownOpen)}
              aria-label={`Notifications (${invitations.length})`}
              className="relative cursor-pointer rounded-lg border border-line bg-surface p-2 text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
              title="Notifications"
            >
              <Bell size={16} />
              {invitations.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-brand-600 text-xs font-medium text-white">
                  {invitations.length}
                </span>
              )}
            </button>

            {notiDropdownOpen && (
              <div className="absolute right-0 z-50 mt-2 w-72 rounded-xl border border-line bg-surface p-4 text-left shadow-pop animate-ui-enter xs:w-80">
                <div className="mb-3 flex items-center gap-2 border-b border-line pb-3">
                  <Bell className="shrink-0 text-brand-600" size={16} />
                  <h2 className="text-xs font-semibold text-ink">Invitations ({invitations.length})</h2>
                </div>

                {invitations.length === 0 ? (
                  <p className="py-2 text-center text-xs text-ink-subtle">No pending invitations.</p>
                ) : (
                  <div className="custom-scrollbar max-h-60 space-y-3 overflow-y-auto pr-1">
                    {invitations.map((inv) => (
                      <div key={inv.id} className="rounded-lg border border-line bg-surface-muted p-3">
                        <p className="mb-2 text-sm leading-relaxed text-ink-muted">
                          You were invited to collaborate on{' '}
                          <span className="font-mono font-medium text-ink">
                            #{inv.boardId.substring(0, 8)}
                          </span>
                        </p>
                        <div className="flex items-center justify-end gap-2 border-t border-line pt-2">
                          <button
                            onClick={() => handleReject(inv.boardId)}
                            disabled={actionLoading}
                            className="cursor-pointer rounded-md border-none bg-transparent px-2 py-1 text-xs font-medium text-danger transition-colors hover:bg-danger-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-danger/20 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Decline
                          </button>
                          <button
                            onClick={() => handleAccept(inv.boardId)}
                            disabled={actionLoading}
                            className="cursor-pointer rounded-md border-none bg-brand-600 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Accept
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            className="flex cursor-pointer items-center gap-1.5 border-none bg-transparent text-sm font-medium text-ink-muted transition-colors hover:text-danger focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 rounded-md"
          >
            <LogOut size={14} /> <span className="hidden xs:inline">Log out</span>
            <span className="xs:hidden">Exit</span>
          </button>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 p-4 sm:grid-cols-3 md:p-6 lg:grid-cols-4">
        {/* Create board panel */}
        <div className="space-y-6 sm:col-span-1">
          <section className="h-fit rounded-xl border border-line bg-surface p-5 shadow-card">
            <div className="mb-4 flex items-center gap-2.5 border-b border-line pb-3">
              <FolderPlus className="shrink-0 text-brand-600" size={18} />
              <h2 className="text-sm font-semibold text-ink">Create new board</h2>
            </div>

            {error && !formError && (
              <div className="mb-3 rounded-lg border border-danger-line bg-danger-soft p-3 text-sm text-danger">
                {error}
              </div>
            )}

            <form onSubmit={handleCreateBoard} className="space-y-1">
              <Input
                ref={inputRef}
                label="Board name"
                placeholder="e.g., Marketing Campaign"
                value={newBoardName}
                onChange={(e) => {
                  setNewBoardName(e.target.value);
                  if (formError) setFormError('');
                }}
                error={formError}
                disabled={isLoading}
              />
              <Input
                label="Description (optional)"
                placeholder="Brief summary of this project"
                value={newBoardDesc}
                onChange={(e) => setNewBoardDesc(e.target.value)}
                disabled={isLoading}
              />
              <Button type="submit" isLoading={isLoading} className="mt-2">
                Create board
              </Button>
            </form>
          </section>
        </div>

        {/* Board list */}
        <section className="flex flex-col gap-4 sm:col-span-2 lg:col-span-3">
          <div className="flex items-center gap-2.5 border-b border-line pb-3">
            <Layout className="shrink-0 text-brand-600" size={18} />
            <h2 className="text-sm font-semibold text-ink">My boards ({boards.length})</h2>
          </div>

          {isLoading && boards.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12">
              <Loader2 className="animate-spin text-brand-600" size={24} />
              <p className="text-sm text-ink-muted">Loading boards…</p>
            </div>
          ) : boards.length === 0 ? (
            <button
              onClick={handleFocusInput}
              className="group w-full cursor-pointer rounded-xl border border-dashed border-line-strong bg-surface p-10 text-center transition-colors hover:border-brand-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
            >
              <TerminalSquare className="mx-auto mb-3 text-ink-faint transition-colors group-hover:text-brand-600" size={32} />
              <p className="px-2 text-sm text-ink-muted transition-colors group-hover:text-ink">
                No boards yet. <span className="font-medium text-brand-600">Create your first board</span>
              </p>
            </button>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {boards.map((board) => (
                <div
                  key={board.id}
                  onClick={() => navigate(`/board/${board.id}`)}
                  className="group flex min-w-0 cursor-pointer flex-col justify-between wrap-break-word rounded-xl border border-line bg-surface p-4 shadow-card transition-all duration-150 hover:border-line-strong hover:shadow-card-hover"
                >
                  <div className="min-w-0">
                    <h3 className="mb-1.5 truncate text-sm font-semibold text-ink transition-colors group-hover:text-brand-600">
                      {board.name}
                    </h3>
                    <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-ink-muted">
                      {board.description || 'No description'}
                    </p>
                  </div>
                  <div className="mt-auto flex min-w-0 items-center justify-between gap-2 border-t border-line pt-3 text-xs text-ink-subtle">
                    <span className="flex-1 truncate font-mono">{board.id.substring(0, 8)}</span>
                    <div className="flex shrink-0 items-center gap-2">
                      <span>{new Date(board.createdAt).toLocaleDateString()}</span>
                      <button
                        onClick={(e) => handleOpenEdit(e, board)}
                        className="cursor-pointer rounded-md p-1 text-ink-subtle transition-colors hover:bg-brand-50 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
                        title="Edit board"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={(e) => handleDeleteOpenConfirm(e, board.id, board.name)}
                        className="cursor-pointer rounded-md p-1 text-ink-subtle transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
                        title="Delete board"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {editModalOpen && editingBoard && (
        <EditBoardModal
          key={editingBoard.id}
          isOpen
          initialData={editingBoard}
          onClose={() => {
            setEditModalOpen(false);
            setEditingBoard(null);
          }}
          onConfirm={async (name, description) => {
            if (editingBoard) await updateBoard(editingBoard.id, { name, description });
          }}
        />
      )}

      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete Project Board"
        message={`Are you sure you want to delete "${selectedBoardData?.name}"? This action will permanently delete all columns and cards inside this board.`}
        onConfirm={handleExecuteDelete}
        onCancel={() => {
          setDeleteModalOpen(false);
          setSelectedBoardData(null);
        }}
      />

      <AlertModal
        isOpen={isEvacuated}
        title="Board Deleted"
        message="This project board has been deleted by the administrator. You are redirected to the dashboard."
        onClose={() => setIsEvacuated(false)}
      />
    </div>
  );
};
