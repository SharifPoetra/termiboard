import React, { useEffect, useState } from 'react';
import { useBoardStore } from '../../store/boardStore';
import { useAuthStore } from '../../store/authStore';
import { ConfirmModal } from './ConfirmModal';
import { Modal } from './Modal';
import { Shield, User, UserPlus, Loader2, XCircle } from 'lucide-react';
import { BoardMemberList } from '@termiboard/core';

interface BoardMembersModalProps {
  isOpen: boolean;
  onClose: () => void;
  boardId: string;
}

export const BoardMembersModal: React.FC<BoardMembersModalProps> = ({ isOpen, onClose, boardId }) => {
  const { boardMembers, currentUserRole, fetchBoardMembers, kickMember } = useBoardStore();
  const { user } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [kickingId, setKickingId] = useState<string | null>(null);

  // Track member selected for kick confirmation
  const [kickTarget, setKickTarget] = useState<BoardMemberList | null>(null);

  // Fetch members every time the modal opens to keep data fresh
  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    void (async () => {
      // Defer past the effect body so the loading flag is not set synchronously
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      try {
        await useBoardStore.getState().fetchBoardMembers(boardId);
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [isOpen, boardId]);

  // Execute kick after user confirms
  const handleConfirmKick = async () => {
    if (!kickTarget) return;
    setKickingId(kickTarget.id);
    try {
      await kickMember(boardId, kickTarget.userId);
      await fetchBoardMembers(boardId); // refresh list after removal
    } catch (err) {
      console.error('Kick failed', err);
    } finally {
      setKickingId(null);
      setKickTarget(null);
    }
  };

  const isAdminOrOwner = currentUserRole === 'admin' || currentUserRole === 'owner';
  const currentUserId = user?.id;

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={`Board members (${boardMembers.length})`}
        icon={<Shield size={18} className="text-brand-600 shrink-0" />}
      >
        <div className="space-y-2">
          {isLoading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="text-brand-600 animate-spin" size={18} />
            </div>
          ) : (
            boardMembers.map((member: BoardMemberList) => (
              <div
                key={member.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface-muted p-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface border border-line">
                    <User size={14} className="text-ink-subtle" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{member.username}</p>
                    <p className="truncate text-xs text-ink-subtle">{member.email}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {member.status === 'pending' ? (
                    <span className="rounded-md border border-warning-line bg-warning-soft px-2 py-0.5 text-xs font-medium text-warning">
                      Pending
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-md border border-brand-200 bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
                      <UserPlus size={12} /> {member.role}
                    </span>
                  )}

                  {/* Kick button only visible to admins/owners and not for themselves */}
                  {isAdminOrOwner && member.userId !== currentUserId && (
                    <button
                      onClick={() => setKickTarget(member)}
                      disabled={kickingId === member.id}
                      className="rounded-md p-1 text-ink-subtle transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
                      title="Kick member"
                    >
                      {kickingId === member.id ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={15} />}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </Modal>

      {/* Kick confirmation dialog */}
      <ConfirmModal
        isOpen={!!kickTarget}
        title="Kick Member"
        message={`Are you sure you want to kick "${kickTarget?.username}" from this board?`}
        onConfirm={handleConfirmKick}
        onCancel={() => setKickTarget(null)}
      />
    </>
  );
};
