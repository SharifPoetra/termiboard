import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Terminal, Edit2, Trash2, UserPlus, Users, LogOut, MoreVertical } from 'lucide-react';

interface BoardHeaderProps {
  boardName: string;
  boardId: string;
  onEdit: () => void;
  onDelete: () => void;
  onLeave: () => void;
  onInvite: () => void;
  onMembers: () => void;
}

export const BoardHeader: React.FC<BoardHeaderProps> = ({
  boardName,
  boardId,
  onEdit,
  onDelete,
  onLeave,
  onInvite,
  onMembers,
}) => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const MENU_ITEMS = [
    { label: 'Invite user', icon: UserPlus, action: onInvite, tone: 'default' },
    { label: 'View members', icon: Users, action: onMembers, tone: 'default' },
    { label: 'Edit board', icon: Edit2, action: onEdit, tone: 'default' },
    { label: 'Leave board', icon: LogOut, action: onLeave, tone: 'default' },
    { label: 'Delete board', icon: Trash2, action: onDelete, tone: 'danger' },
  ] as const;

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-surface/85 px-4 py-3 backdrop-blur-md md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={() => navigate('/dashboard')}
          className="shrink-0 cursor-pointer rounded-md border-none bg-transparent p-1.5 text-ink-subtle transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
          aria-label="Back to dashboard"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex min-w-0 items-center gap-2">
          <Terminal className="shrink-0 text-brand-600" size={18} />
          <span className="flex items-center gap-2 truncate text-sm font-semibold tracking-tight text-ink">
            {boardName || `${boardId.substring(0, 8)}…`}
          </span>

          {/* Desktop-only action icons */}
          <button
            onClick={onEdit}
            className="hidden cursor-pointer border-none bg-transparent p-1 text-ink-subtle transition-colors hover:text-brand-600 md:inline-block focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 rounded-md"
            title="Edit board"
            aria-label="Edit board"
          >
            <Edit2 size={13} />
          </button>
          <button
            onClick={onDelete}
            className="hidden cursor-pointer border-none bg-transparent p-1 text-ink-subtle transition-colors hover:text-danger md:inline-block focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 rounded-md"
            title="Delete board"
            aria-label="Delete board"
          >
            <Trash2 size={13} />
          </button>
          <button
            onClick={onLeave}
            className="hidden cursor-pointer border-none bg-transparent p-1 text-ink-subtle transition-colors hover:text-warning md:inline-block focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 rounded-md"
            title="Leave board"
            aria-label="Leave board"
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Desktop action buttons */}
        <button
          onClick={onInvite}
          className="hidden cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink md:flex focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
        >
          <UserPlus size={13} />
          <span>Invite</span>
        </button>
        <button
          onClick={onMembers}
          className="hidden cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink md:flex focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
        >
          <Users size={13} />
          <span>Members</span>
        </button>

        {/* Live sync indicator */}
        <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-success-line bg-success-soft px-2.5 py-1 text-xs font-medium text-success">
          <div className="h-1.5 w-1.5 rounded-full bg-success" />
          <span>Live sync</span>
        </div>

        {/* Mobile dropdown */}
        <div className="relative md:hidden" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="cursor-pointer rounded-lg border border-line bg-surface p-2 text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
            aria-label="Board actions"
            aria-expanded={dropdownOpen}
          >
            <MoreVertical size={15} />
          </button>
          {dropdownOpen && (
            <div className="absolute right-0 z-50 mt-1.5 w-44 overflow-hidden rounded-xl border border-line bg-surface text-sm shadow-pop animate-ui-enter">
              {MENU_ITEMS.map(({ label, icon: Icon, action, tone }, i) => (
                <button
                  key={label}
                  onClick={() => {
                    action();
                    setDropdownOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center gap-2 border-none bg-transparent px-3 py-2.5 text-left font-medium transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand-500/25 ${
                    i > 0 ? 'border-t border-line' : ''
                  } ${tone === 'danger' ? 'text-danger hover:bg-danger-soft' : 'text-ink-muted hover:bg-surface-muted hover:text-ink'}`}
                >
                  <Icon size={14} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
