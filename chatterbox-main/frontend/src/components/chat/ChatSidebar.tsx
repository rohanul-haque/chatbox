'use client';

import {
  Hash,
  KeyRound,
  Loader2,
  LogOut,
  MessageSquare,
  Plus,
  RefreshCw,
  Users,
  X,
} from 'lucide-react';
import UserAvatar from '@/components/chat/UserAvatar';
import { cn } from '@/lib/utils';
import type { Group, User } from '@/types';

interface ChatSidebarProps {
  user: User | null;
  groups: Group[];
  selectedGroupId: string | null;
  isLoadingGroups: boolean;
  groupsError: string | null;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectGroup: (groupId: string) => void;
  onOpenCreateModal: () => void;
  onOpenJoinModal: () => void;
  onRetryGroups: () => void;
  onLogout: () => void;
}

export default function ChatSidebar({
  user,
  groups,
  selectedGroupId,
  isLoadingGroups,
  groupsError,
  isMobileOpen,
  onCloseMobile,
  onSelectGroup,
  onOpenCreateModal,
  onOpenJoinModal,
  onRetryGroups,
  onLogout,
}: ChatSidebarProps) {
  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-80 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 shadow-sm shadow-indigo-600/20">
              <MessageSquare className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900">Chatterbox</h1>
              <p className="text-xs text-slate-500">Real-time group chat</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Group Actions */}
        <div className="grid grid-cols-2 gap-2 border-b border-slate-200 p-3">
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Create Group
          </button>
          <button
            type="button"
            onClick={onOpenJoinModal}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <KeyRound className="h-4 w-4" />
            Join Group
          </button>
        </div>

        {/* Groups List */}
        <div className="flex-1 overflow-y-auto px-3 py-3">
          <div className="mb-2 flex items-center justify-between px-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Your Groups ({groups.length})
            </span>
            <button
              type="button"
              onClick={onRetryGroups}
              title="Refresh groups"
              aria-label="Refresh groups"
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', isLoadingGroups && 'animate-spin')} />
            </button>
          </div>

          {isLoadingGroups && groups.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
              <p className="mt-2 text-xs">Loading groups...</p>
            </div>
          ) : groupsError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-center text-xs text-red-700">
              <p>{groupsError}</p>
              <button
                type="button"
                onClick={onRetryGroups}
                className="mt-2 font-semibold text-red-700 underline hover:text-red-900"
              >
                Try again
              </button>
            </div>
          ) : groups.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-5 text-center">
              <Users className="mx-auto h-7 w-7 text-slate-400" />
              <p className="mt-2 text-sm font-medium text-slate-700">No groups yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Create a new group or join one with an invite code.
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {groups.map((group) => {
                const isSelected = group.id === selectedGroupId;
                const memberCount = group._count?.members ?? group.members?.length ?? 0;
                const myRole = group.members?.[0]?.role;

                return (
                  <li key={group.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectGroup(group.id);
                        onCloseMobile();
                      }}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition',
                        isSelected
                          ? 'bg-indigo-50 text-indigo-950 ring-1 ring-indigo-200'
                          : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900',
                      )}
                    >
                      <div
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                          isSelected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-500',
                        )}
                      >
                        <Hash className="h-4 w-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-medium">{group.name}</span>
                          {myRole === 'ADMIN' && (
                            <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-700">
                              Admin
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {memberCount} {memberCount === 1 ? 'member' : 'members'}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* User Profile Footer */}
        <div className="border-t border-slate-200 bg-slate-50/70 p-3">
          <div className="flex items-center gap-3 rounded-xl bg-white p-2.5 ring-1 ring-slate-200/80">
            <UserAvatar name={user?.name} avatarUrl={user?.avatarUrl} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{user?.name ?? 'User'}</p>
              <p className="truncate text-xs text-slate-500">{user?.email ?? ''}</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
