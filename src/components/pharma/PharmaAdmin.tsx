import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, RefreshCw, ShieldAlert, ShieldCheck, Trash2, UserCog, Users } from "lucide-react";
import {
  AdminUsersResponse,
  ApiError,
  AuthUser,
  deleteAdminUser,
  fetchAdminUsers,
  StoredSession,
  updateAdminUserRole,
} from "../../lib/api";

interface PharmaAdminProps {
  session: StoredSession | null;
  onNavigate: (path: string) => void;
  onSessionInvalid: () => void;
}

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

export default function PharmaAdmin({ session, onNavigate, onSessionInvalid }: PharmaAdminProps) {
  const [data, setData] = useState<AdminUsersResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState("");
  const [forbidden, setForbidden] = useState(false);
  const [busyId, setBusyId] = useState("");
  const slowTimer = useRef<number | undefined>(undefined);

  const loadUsers = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError("");
    setForbidden(false);
    setSlow(false);
    if (slowTimer.current) window.clearTimeout(slowTimer.current);
    slowTimer.current = window.setTimeout(() => setSlow(true), 4000);
    try {
      const result = await fetchAdminUsers(session.token);
      setData(result);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          onSessionInvalid();
          return;
        }
        if (err.status === 403) {
          setForbidden(true);
          return;
        }
        setError(err.message);
      } else {
        setError(err instanceof Error ? err.message : "Could not load users.");
      }
    } finally {
      if (slowTimer.current) window.clearTimeout(slowTimer.current);
      setLoading(false);
      setSlow(false);
    }
  }, [session, onSessionInvalid]);

  useEffect(() => {
    if (session) loadUsers();
    return () => {
      if (slowTimer.current) window.clearTimeout(slowTimer.current);
    };
  }, [loadUsers, session]);

  const handleToggleRole = async (target: AuthUser) => {
    if (!session) return;
    const nextRole = target.role === "admin" ? "user" : "admin";
    setBusyId(target.id);
    setError("");
    try {
      const updated = await updateAdminUserRole(session.token, target.id, nextRole);
      setData((prev) =>
        prev
          ? {
              total: prev.total,
              users: prev.users.map((u) => (u.id === updated.id ? updated : u)),
            }
          : prev
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onSessionInvalid();
        return;
      }
      setError(err instanceof Error ? err.message : "Could not update user.");
    } finally {
      setBusyId("");
    }
  };

  const handleDelete = async (target: AuthUser) => {
    if (!session) return;
    if (!window.confirm(`Delete the account for ${target.email}? This cannot be undone.`)) {
      return;
    }
    setBusyId(target.id);
    setError("");
    try {
      await deleteAdminUser(session.token, target.id);
      setData((prev) =>
        prev
          ? {
              total: Math.max(0, prev.total - 1),
              users: prev.users.filter((u) => u.id !== target.id),
            }
          : prev
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onSessionInvalid();
        return;
      }
      setError(err instanceof Error ? err.message : "Could not delete user.");
    } finally {
      setBusyId("");
    }
  };

  if (!session) {
    return (
      <div className="bg-wise-sage min-h-[70vh] py-14 px-5">
        <div className="max-w-md mx-auto rounded-[24px] bg-wise-canvas border border-wise-ink/10 p-7 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-wise-sage text-wise-ink">
            <ShieldAlert size={22} />
          </div>
          <h1 className="font-display font-black text-2xl text-wise-ink">Admin panel</h1>
          <p className="mt-2 text-sm text-wise-body">
            Log in with an admin account to view registered users.
          </p>
          <button
            type="button"
            onClick={() => onNavigate("/pharma/login")}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active transition-colors cursor-pointer min-h-[48px]"
          >
            Go to login
          </button>
        </div>
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="bg-wise-sage min-h-[70vh] py-14 px-5">
        <div className="max-w-md mx-auto rounded-[24px] bg-wise-canvas border border-wise-ink/10 p-7 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#fdecec] text-wise-negative-deep">
            <ShieldAlert size={22} />
          </div>
          <h1 className="font-display font-black text-2xl text-wise-ink">Access denied</h1>
          <p className="mt-2 text-sm text-wise-body">
            This account does not have admin access.
          </p>
          <button
            type="button"
            onClick={() => onNavigate("/pharma")}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-green px-6 py-3 text-base font-semibold text-wise-ink hover:bg-wise-green-active transition-colors cursor-pointer min-h-[48px]"
          >
            Back to Pharma Hub
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-wise-sage min-h-[70vh] py-12 sm:py-16 px-5">
      <div className="max-w-[1000px] mx-auto">
        <button
          type="button"
          onClick={() => onNavigate("/pharma")}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-wise-body hover:text-wise-ink mb-5 cursor-pointer"
        >
          <ArrowLeft size={15} /> Back to Pharma Hub
        </button>

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-wise-canvas px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase text-wise-ink-deep mb-4">
              <span className="w-2 h-2 rounded-full bg-wise-positive" />
              Admin panel
            </div>
            <h1 className="font-display font-black tracking-[-0.02em] text-3xl sm:text-[44px] leading-[1.05] text-wise-ink">
              Registered users
            </h1>
            <p className="mt-2 text-sm sm:text-base text-wise-body">
              Signed in as <span className="font-semibold text-wise-ink">{session.user.email}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={loadUsers}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-[24px] bg-wise-canvas border border-wise-ink px-5 py-2.5 text-sm font-semibold text-wise-ink hover:bg-wise-green-pale disabled:opacity-60 transition-colors cursor-pointer min-h-[44px]"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-[16px] bg-[#fdecec] px-4 py-3 text-sm font-medium text-wise-negative-deep"
          >
            {error}
          </div>
        )}

        {loading && !data ? (
          <div className="rounded-[24px] bg-wise-canvas p-10 text-center">
            <div className="mx-auto h-10 w-10 rounded-full border-4 border-wise-green/30 border-t-wise-positive animate-spin" />
            <p className="mt-4 text-sm font-semibold text-wise-ink">Loading users...</p>
            {slow && (
              <p role="status" className="mt-2 text-sm text-wise-body">
                The server is waking up. This can take up to a minute on the first request.
              </p>
            )}
          </div>
        ) : data ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="rounded-[24px] bg-wise-canvas p-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-wise-body mb-2">
                  <Users size={16} /> Total users
                </div>
                <div className="font-display font-black text-4xl text-wise-ink">{data.total}</div>
              </div>
              <div className="rounded-[24px] bg-wise-canvas p-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-wise-body mb-2">
                  <ShieldCheck size={16} /> Admins
                </div>
                <div className="font-display font-black text-4xl text-wise-ink">
                  {data.users.filter((u) => u.role === "admin").length}
                </div>
              </div>
              <div className="rounded-[24px] bg-wise-canvas p-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-wise-body mb-2">
                  <Users size={16} /> Shown below
                </div>
                <div className="font-display font-black text-4xl text-wise-ink">
                  {data.users.length}
                </div>
              </div>
            </div>

            <div className="rounded-[24px] bg-wise-canvas p-5 sm:p-7 overflow-hidden">
              {data.users.length === 0 ? (
                <p className="text-sm text-wise-body text-center py-8">No registered users yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-wise-ink/10 text-xs uppercase tracking-[0.1em] text-wise-mute">
                        <th className="py-3 pr-4 font-semibold">Name</th>
                        <th className="py-3 pr-4 font-semibold">Email</th>
                        <th className="py-3 pr-4 font-semibold">Role</th>
                        <th className="py-3 pr-4 font-semibold">Joined</th>
                        <th className="py-3 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.users.map((user: AuthUser) => (
                        <tr key={user.id} className="border-b border-wise-ink/10 last:border-b-0">
                          <td className="py-3 pr-4 font-semibold text-wise-ink">{user.name || "—"}</td>
                          <td className="py-3 pr-4 text-wise-body break-all">{user.email}</td>
                          <td className="py-3 pr-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                user.role === "admin"
                                  ? "bg-wise-green-pale text-wise-positive-deep"
                                  : "bg-wise-sage text-wise-ink-deep"
                              }`}
                            >
                              {user.role}
                            </span>
                          </td>
                          <td className="py-3 pr-4 text-wise-body whitespace-nowrap">
                            {formatDate(user.createdAt)}
                          </td>
                          <td className="py-3">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleRole(user)}
                                disabled={busyId === user.id || user.id === session.user.id}
                                title={user.role === "admin" ? "Make user" : "Make admin"}
                                className="inline-flex items-center gap-1 rounded-full border border-wise-ink px-3 py-1 text-xs font-semibold text-wise-ink hover:bg-wise-green-pale disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                              >
                                <UserCog size={13} />
                                {user.role === "admin" ? "Make user" : "Make admin"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(user)}
                                disabled={busyId === user.id || user.id === session.user.id}
                                title="Delete user"
                                className="inline-flex items-center gap-1 rounded-full border border-wise-ink px-3 py-1 text-xs font-semibold text-wise-negative-deep hover:bg-[#fdecec] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                              >
                                <Trash2 size={13} />
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        ) : !error ? (
          <div className="rounded-[24px] bg-wise-canvas p-10 text-center text-sm text-wise-body">
            No user data loaded.
          </div>
        ) : null}
      </div>
    </div>
  );
}
