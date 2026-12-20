"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, RefreshCw, RotateCcw, Search } from "lucide-react";
import toast from "react-hot-toast";
import AdminConfirmDialog from "@/components/admin/AdminConfirmDialog";
import AdminDialog from "@/components/admin/AdminDialog";
import AdminListState from "@/components/admin/AdminListState";
import AdminPagination from "@/components/admin/AdminPagination";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import useAdminResource from "@/hooks/useAdminResource";
import useAuth from "@/hooks/useAuth";
import apiFetch from "@/utils/apiFetch";
import {
  ADMIN_PAGE_SIZE,
  adminFieldClass,
  adminPanelClass,
  buildAdminUrl,
  formatDate,
  initialsOf,
} from "@/utils/admin";

const ROLE_OPTIONS = [
  { value: "", label: "All roles" },
  { value: "reader", label: "Reader" },
  { value: "author", label: "Author" },
  { value: "admin", label: "Admin" },
];

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "blocked", label: "Blocked" },
];

const ROLE_CHOICES = ROLE_OPTIONS.filter((option) => option.value);

const ROLE_LABELS = {
  reader: "Reader",
  author: "Author",
  admin: "Admin",
};

const STATUS_LABELS = {
  active: "Active",
  blocked: "Blocked",
};

const ROLE_TONES = {
  reader: "bg-paper-100 text-ink-500 ring-paper-200",
  author: "bg-brand-50 text-brand-800 ring-brand-200",
  admin: "bg-royal-50 text-royal-700 ring-royal-200",
};

const STATUS_TONES = {
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  blocked: "bg-red-50 text-red-700 ring-red-200",
};

const Pill = ({ tone, children }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${tone}`}
  >
    {children}
  </span>
);

const UserAvatar = ({ user, className = "size-9" }) => (
  <Avatar className={`${className} shrink-0`}>
    <AvatarImage
      src={user.photoURL || undefined}
      alt={user.displayName || user.email || "User"}
    />
    <AvatarFallback className="bg-brand-100 text-xs font-bold text-brand-800">
      {initialsOf(user.displayName || user.email)}
    </AvatarFallback>
  </Avatar>
);

const UserIdentity = ({ user }) => (
  <div className="flex items-center gap-3">
    <UserAvatar user={user} />

    <div className="min-w-0">
      <p className="truncate font-semibold text-ink-700">
        {user.displayName || "Unnamed user"}
      </p>
      <p className="truncate text-xs text-ink-300">
        {user.email || "No email"}
      </p>
    </div>
  </div>
);

const AdminUsers = () => {
  const { user: authUser } = useAuth();
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState("");
  const [roleDraft, setRoleDraft] = useState("");
  const [pendingAction, setPendingAction] = useState(null);
  const [actioning, setActioning] = useState(false);

  const currentUserId = String(authUser?.dbUser?._id || "");

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  const listUrl = useMemo(
    () =>
      buildAdminUrl("/admin/users", {
        role,
        status,
        q: appliedSearch,
        page,
        limit: ADMIN_PAGE_SIZE,
      }),
    [role, status, appliedSearch, page]
  );

  const list = useAdminResource(listUrl);
  const detail = useAdminResource(
    selectedId ? `/admin/users/${selectedId}` : null
  );

  const users = list.data?.users ?? [];
  const pagination = list.data?.pagination ?? null;
  const selectedUser = detail.data?.user ?? null;

  const resetFilters = () => {
    setSearch("");
    setAppliedSearch("");
    setRole("");
    setStatus("");
    setPage(1);
  };

  const refreshAll = () => {
    list.reload();

    if (selectedId) {
      detail.reload();
    }
  };

  const changeRoleFilter = (value) => {
    setRole(value);
    setPage(1);
  };

  const changeStatusFilter = (value) => {
    setStatus(value);
    setPage(1);
  };

  const openDetail = (user) => {
    setSelectedId(user._id);
    setPendingAction(null);
    setRoleDraft(user.role || "reader");
  };

  const closeDetail = () => {
    if (actioning) return;

    setSelectedId("");
    setPendingAction(null);
  };

  const requestStatusChange = (user, nextStatus) => {
    setPendingAction({ type: "status", user, status: nextStatus });
  };

  const requestRoleChange = () => {
    if (!selectedUser || !roleDraft) return;

    setPendingAction({
      type: "role",
      user: selectedUser,
      role: roleDraft,
    });
  };

  const runAction = async () => {
    if (!pendingAction || actioning) return;

    setActioning(true);

    try {
      const { type, user, role: nextRole, status: nextStatus } = pendingAction;
      const result = await apiFetch(
        type === "role"
          ? `/admin/users/${user._id}/role`
          : `/admin/users/${user._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify(
            type === "role" ? { role: nextRole } : { status: nextStatus }
          ),
        }
      );

      toast.success(result?.message || "User updated.");

      if (type === "role") {
        setRoleDraft(nextRole);
      }

      setPendingAction(null);
      await list.reload();

      if (selectedId) {
        await detail.reload();
      }
    } catch (error) {
      toast.error(error.message || "Could not update this user.");
    } finally {
      setActioning(false);
    }
  };

  const renderActions = (user, fullWidth = false) => {
    const isSelf = String(user._id) === currentUserId;
    const blocked = (user.status || "active") === "blocked";
    const actionsClass = fullWidth ? "flex w-full gap-2" : "inline-flex items-center gap-2";

    return (
      <div className={actionsClass}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={fullWidth ? "flex-1" : undefined}
          onClick={() => openDetail(user)}
        >
          <Eye className="size-3.5" />
          View
        </Button>

        {blocked ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={fullWidth ? "flex-1" : undefined}
            onClick={() => requestStatusChange(user, "active")}
          >
            Unblock
          </Button>
        ) : (
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className={fullWidth ? "flex-1" : undefined}
            disabled={isSelf}
            title={isSelf ? "You cannot block your own admin account" : undefined}
            onClick={() => requestStatusChange(user, "blocked")}
          >
            Block
          </Button>
        )}
      </div>
    );
  };

  const filters = (
    <section className={adminPanelClass}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative sm:col-span-2">
          <span className="sr-only">Search users</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email"
            className={`${adminFieldClass} pl-9`}
          />
        </label>

        <select
          value={role}
          onChange={(event) => changeRoleFilter(event.target.value)}
          aria-label="Filter by role"
          className={adminFieldClass}
        >
          {ROLE_OPTIONS.map((option) => (
            <option key={option.value || "all"} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(event) => changeStatusFilter(event.target.value)}
          aria-label="Filter by account status"
          className={adminFieldClass}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value || "all"} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-ink-500">
          {pagination
            ? `${pagination.total} ${pagination.total === 1 ? "user" : "users"}`
            : "Loading users..."}
        </p>

        <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
          <RotateCcw className="size-3.5" />
          Reset filters
        </Button>
      </div>
    </section>
  );

  const listState = list.loading ? (
    <AdminListState tone="loading" title="Loading users" />
  ) : list.error ? (
    <AdminListState
      title="Could not load users"
      message={list.error}
      action={
        <Button type="button" variant="outline" size="sm" onClick={list.reload}>
          Try again
        </Button>
      }
    />
  ) : users.length === 0 ? (
    <AdminListState
      title="No users found"
      message="Adjust the filters or try a different search."
      action={
        <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
          Reset filters
        </Button>
      }
    />
  ) : null;

  const tableView = (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full min-w-[820px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-paper-100 text-[11px] uppercase tracking-wide text-ink-300">
            <th className="px-4 py-3 font-semibold">User</th>
            <th className="px-4 py-3 font-semibold">Role</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold">Registered</th>
            <th className="px-4 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => {
            const userRole = user.role || "reader";
            const userStatus = user.status || "active";

            return (
              <tr
                key={user._id}
                className="border-b border-paper-100 last:border-0 hover:bg-paper-50/70"
              >
                <td className="max-w-xs px-4 py-3">
                  <UserIdentity user={user} />
                </td>

                <td className="px-4 py-3">
                  <Pill tone={ROLE_TONES[userRole] ?? "bg-paper-100 text-ink-500 ring-paper-200"}>
                    {ROLE_LABELS[userRole] ?? userRole}
                  </Pill>
                </td>

                <td className="px-4 py-3">
                  <Pill tone={STATUS_TONES[userStatus] ?? "bg-paper-100 text-ink-500 ring-paper-200"}>
                    {STATUS_LABELS[userStatus] ?? userStatus}
                  </Pill>
                </td>

                <td className="whitespace-nowrap px-4 py-3 text-xs text-ink-500 tabular-nums">
                  {formatDate(user.createdAt)}
                </td>

                <td className="px-4 py-3 text-right">
                  {renderActions(user)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  const cardsView = (
    <div className="space-y-3 p-4 md:hidden">
      {users.map((user) => {
        const userRole = user.role || "reader";
        const userStatus = user.status || "active";

        return (
          <article
            key={user._id}
            className="rounded-xl border border-paper-200 p-4"
          >
            <UserIdentity user={user} />

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Pill tone={ROLE_TONES[userRole] ?? "bg-paper-100 text-ink-500 ring-paper-200"}>
                {ROLE_LABELS[userRole] ?? userRole}
              </Pill>
              <Pill tone={STATUS_TONES[userStatus] ?? "bg-paper-100 text-ink-500 ring-paper-200"}>
                {STATUS_LABELS[userStatus] ?? userStatus}
              </Pill>
              <span className="ml-auto text-xs text-ink-300 tabular-nums">
                {formatDate(user.createdAt)}
              </span>
            </div>

            <div className="mt-3">{renderActions(user, true)}</div>
          </article>
        );
      })}
    </div>
  );

  const listView = listState ?? (
    <section className="rounded-2xl border border-paper-200 bg-white shadow-sm">
      {tableView}
      {cardsView}

      <div className="px-4 pb-4">
        <AdminPagination
          pagination={pagination}
          onPageChange={setPage}
          disabled={list.loading}
        />
      </div>
    </section>
  );

  const selectedRole = selectedUser?.role || "reader";
  const selectedStatus = selectedUser?.status || "active";
  const selectedName = selectedUser
    ? selectedUser.displayName || selectedUser.email || "this user"
    : "this user";
  const pendingUser = pendingAction?.user ?? null;
  const pendingName = pendingUser
    ? pendingUser.displayName || pendingUser.email || "this user"
    : selectedName;
  const pendingCurrentRole = pendingUser?.role || selectedRole;

  const detailDialog = (
    <AdminDialog
      open={Boolean(selectedId)}
      onClose={closeDetail}
      title={selectedUser ? selectedName : "User details"}
      description={selectedUser?.email || "Registered account details"}
      size="lg"
      footer={
        <Button
          type="button"
          variant="outline"
          onClick={closeDetail}
          disabled={actioning}
        >
          Close
        </Button>
      }
    >
      {detail.loading ? (
        <AdminListState tone="loading" title="Loading user" />
      ) : detail.error ? (
        <AdminListState
          title="Could not load this user"
          message={detail.error}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={detail.reload}
            >
              Try again
            </Button>
          }
        />
      ) : selectedUser ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <UserAvatar user={selectedUser} className="size-16" />

            <div className="min-w-0">
              <h3 className="text-lg font-bold text-ink">
                {selectedUser.displayName || "Unnamed user"}
              </h3>
              <p className="mt-0.5 break-words text-sm text-ink-500">
                {selectedUser.email || "No email"}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Pill
                  tone={
                    ROLE_TONES[selectedRole] ??
                    "bg-paper-100 text-ink-500 ring-paper-200"
                  }
                >
                  {ROLE_LABELS[selectedRole] ?? selectedRole}
                </Pill>
                <Pill
                  tone={
                    STATUS_TONES[selectedStatus] ??
                    "bg-paper-100 text-ink-500 ring-paper-200"
                  }
                >
                  {STATUS_LABELS[selectedStatus] ?? selectedStatus}
                </Pill>
              </div>
            </div>
          </div>

          <dl className="grid gap-3 rounded-xl border border-paper-100 bg-paper-50 p-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-ink-300">Registered</dt>
              <dd className="mt-1 font-semibold text-ink-700 tabular-nums">
                {formatDate(selectedUser.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-ink-300">Last updated</dt>
              <dd className="mt-1 font-semibold text-ink-700 tabular-nums">
                {formatDate(selectedUser.updatedAt)}
              </dd>
            </div>
          </dl>

          <section className="rounded-xl border border-paper-100 bg-paper-50 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wide text-ink-300">
              Author profile
            </h4>

            {selectedUser.authorProfile ? (
              <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-ink-300">Public name</dt>
                  <dd className="mt-1 font-semibold text-ink-700">
                    {selectedUser.authorProfile.publicName || "Not set"}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-300">Slug</dt>
                  <dd className="mt-1 font-semibold text-ink-700">
                    {selectedUser.authorProfile.slug || "Not set"}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-300">Verification</dt>
                  <dd className="mt-1 font-semibold text-ink-700">
                    {selectedUser.authorProfile.verified ? "Verified" : "Unverified"}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-300">Verified at</dt>
                  <dd className="mt-1 font-semibold text-ink-700 tabular-nums">
                    {formatDate(selectedUser.authorProfile.verifiedAt)}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-2 text-xs leading-5 text-ink-500">
                No author profile record exists for this account.
              </p>
            )}

            <p className="mt-3 text-xs leading-5 text-ink-300">
              Changing this account&apos;s role to Author does not verify an
              author profile, approve an authorship application, or modify
              publication ownership.
            </p>
          </section>

          <section className="rounded-xl border border-paper-200 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wide text-ink-300">
              Role management
            </h4>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
              <label className="flex-1">
                <span className="mb-1 block text-xs font-semibold text-ink-700">
                  Account role
                </span>
                <select
                  value={roleDraft}
                  onChange={(event) => setRoleDraft(event.target.value)}
                  className={adminFieldClass}
                  disabled={actioning}
                >
                  {ROLE_CHOICES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <Button
                type="button"
                size="sm"
                disabled={actioning || !roleDraft || roleDraft === selectedRole}
                onClick={requestRoleChange}
              >
                Update role
              </Button>
            </div>
          </section>

          <section className="rounded-xl border border-paper-200 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wide text-ink-300">
              Account access
            </h4>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs leading-5 text-ink-500">
                Blocked accounts cannot access protected application features or
                real-time connections.
              </p>

              {selectedStatus === "blocked" ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={actioning}
                  onClick={() => requestStatusChange(selectedUser, "active")}
                >
                  Unblock account
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={
                    actioning ||
                    String(selectedUser._id) === currentUserId
                  }
                  title={
                    String(selectedUser._id) === currentUserId
                      ? "You cannot block your own admin account"
                      : undefined
                  }
                  onClick={() => requestStatusChange(selectedUser, "blocked")}
                >
                  Block account
                </Button>
              )}
            </div>
          </section>
        </div>
      ) : null}
    </AdminDialog>
  );

  const confirmDialog = (
    <AdminConfirmDialog
      open={Boolean(pendingAction)}
      title={
        pendingAction?.type === "role"
          ? "Update user role?"
          : pendingAction?.status === "blocked"
            ? "Block this account?"
            : "Unblock this account?"
      }
      message={
        pendingAction?.type === "role"
          ? `Change ${pendingName}'s role from ${
              ROLE_LABELS[pendingCurrentRole] ?? pendingCurrentRole
            } to ${
              ROLE_LABELS[pendingAction?.role] ?? pendingAction?.role
            }? Role changes do not verify author profiles or publish content.`
          : pendingAction?.status === "blocked"
            ? `Block ${pendingName}? Blocked users cannot access protected application features or real-time connections. Their account, author profile, and publications are preserved.`
            : `Unblock ${pendingName}? This restores access to protected application features.`
      }
      confirmLabel={
        pendingAction?.type === "role"
          ? "Update role"
          : pendingAction?.status === "blocked"
            ? "Block account"
            : "Unblock account"
      }
      tone={
        pendingAction?.type === "status" &&
        pendingAction?.status === "blocked"
          ? "danger"
          : "primary"
      }
      loading={actioning}
      onConfirm={runAction}
      onClose={() => {
        if (actioning) return;

        setPendingAction(null);
      }}
    >
      {pendingAction?.user ? (
        <p className="mt-4 rounded-xl bg-paper-50 p-3 text-sm font-semibold text-ink-700">
          {pendingAction.user.displayName || "Unnamed user"}
          {pendingAction.user.email ? ` · ${pendingAction.user.email}` : ""}
        </p>
      ) : null}
    </AdminConfirmDialog>
  );

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
            Account management
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Users
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Manage registered accounts, roles, and access.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={refreshAll}
          disabled={list.loading}
        >
          <RefreshCw className={`size-3.5 ${list.loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </header>

      {filters}
      {listView}
      {detailDialog}
      {confirmDialog}
    </div>
  );
};

export default AdminUsers;
