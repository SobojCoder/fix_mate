
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth/auth-client";
import Image from "next/image";

type AccountType = "Customer" | "Technician" | "admin";

type UserRow = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string | null;
  accountType?: AccountType;
  createdAt: string | Date;
};

/* Values the dropdown can hold — used for the select and for the fallback. */
const ACCOUNT_TYPES: AccountType[] = ["Customer", "Technician", "admin"];

const PAGE_SIZE = 10;

/* Show the value stored in the database as it is (case-insensitive match),
   so the dropdown always starts on the user's current account type. */
const toAccountType = (value?: string | null): AccountType => {
  const found = ACCOUNT_TYPES.find(
    (type) => type.toLowerCase() === (value ?? "").trim().toLowerCase()
  );
  return found ?? "Customer";
};

export default function TechniciansPage() {
  const { data: session, isPending } = authClient.useSession();

  const currentUserId = session?.user.id;

  const [users, setUsers] = useState<UserRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState("");

  // Load all users (only once the session is known)
  useEffect(() => {
    let cancelled = false;

    if (isPending || !currentUserId) return;

    async function loadUsers() {
      setLoading(true);
      setError("");

      const { data, error } = await authClient.admin.listUsers({
        query: {
          limit: PAGE_SIZE,
          offset: page * PAGE_SIZE,
          sortBy: "createdAt",
          sortDirection: "desc",
        },
      });

      if (cancelled) return;

      if (error || !data) {
        setError(error?.message || "Failed to load users");
      } else {
        setUsers(data.users as UserRow[]);
        setTotal(data.total);
      }

      setLoading(false);
    }

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, [page, isPending, currentUserId]);

  // Update accountType
  const updateAccountType = async (
    userId: string,
    newType: AccountType
  ) => {
    if (userId === currentUserId) return;

    const previousUser = users.find((user) => user.id === userId);

    if (!previousUser) return;

    setSavingId(userId);
    setError("");

    // Update UI first
    setUsers((oldUsers) =>
      oldUsers.map((user) =>
        user.id === userId
          ? { ...user, accountType: newType }
          : user
      )
    );

    // Update MongoDB through BetterAuth Admin Plugin
    const { error } = await authClient.admin.updateUser({
      userId: userId,
      data: {
        accountType: newType,
      },
    });

    if (error) {
      setError(error.message || "Failed to update account type");

      // Restore previous value
      setUsers((oldUsers) =>
        oldUsers.map((user) =>
          user.id === userId
            ? { ...user, accountType: previousUser.accountType }
            : user
        )
      );
    }

    setSavingId("");
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  /* Session finished loading and nobody is signed in → nothing to fetch. */
  const signedOut = !isPending && !currentUserId;

  return (
    <div className="p-6 text-white">

      {/* Heading */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">
          Technicians
        </h1>

        <p className="mt-1 text-sm text-gray-400">
          Manage customer, technician and admin accounts.
        </p>
      </div>

      {/* Error */}
      {error && (
        <p className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0B1020]">

        <table className="w-full min-w-[750px] text-left text-sm">

          <thead className="border-b border-white/10 text-gray-400">
            <tr>
              <th className="px-5 py-4">User</th>
              <th className="px-5 py-4">Email</th>
              <th className="px-5 py-4">Account Type</th>
              <th className="px-5 py-4">Joined Date</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/5">

            {loading && !signedOut && (
              <tr>
                <td colSpan={4} className="py-10 text-center text-gray-400">
                  Loading users...
                </td>
              </tr>
            )}

            {signedOut && (
              <tr>
                <td colSpan={4} className="py-10 text-center text-gray-400">
                  Sign in as an admin to view users.
                </td>
              </tr>
            )}

            {!loading && !signedOut && users.length === 0 && (
              <tr>
                <td colSpan={4} className="py-10 text-center text-gray-400">
                  No users found.
                </td>
              </tr>
            )}

            {!loading && !signedOut && users.map((user) => {
              const isSelf = user.id === currentUserId;

              /* Always show the account type currently stored for the user. */
              const accountType = toAccountType(user.accountType);

              return (
                <tr key={user.id} className="hover:bg-white/[0.03]">

                  {/* User */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">

                      {user.image ? (
                        <Image
                          src={user.image}
                          alt={user.name}
                          width={40}
                          height={40}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/10 text-blue-400">
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div>
                        <p className="font-medium">
                          {user.name}
                        </p>

                        {isSelf && (
                          <span className="text-xs text-gray-500">
                            You
                          </span>
                        )}
                      </div>

                    </div>
                  </td>

                  {/* Email */}
                  <td className="px-5 py-4 text-gray-400">
                    {user.email}
                  </td>

                  {/* Account Type */}
                  <td className="px-5 py-4">

                    <select
                      value={accountType}
                      disabled={isSelf || savingId === user.id}
                      onChange={(e) =>
                        updateAccountType(
                          user.id,
                          e.target.value as AccountType
                        )
                      }
                      className="rounded-lg border border-white/10 bg-[#111827] px-3 py-2 text-white outline-none disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {ACCOUNT_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type === "admin" ? "Admin" : type}
                        </option>
                      ))}
                    </select>

                    {savingId === user.id && (
                      <span className="ml-2 text-xs text-blue-400">
                        Saving...
                      </span>
                    )}

                  </td>

                  {/* Joined Date */}
                  <td className="px-5 py-4 text-gray-400">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>

                </tr>
              );
            })}

          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-5 flex items-center justify-between text-sm text-gray-400">

        <p>
          {total} users · Page {page + 1} of {totalPages}
        </p>

        <div className="flex gap-2">

          <button
            onClick={() => setPage((p) => p - 1)}
            disabled={page === 0 || loading}
            className="rounded-lg border border-white/10 px-4 py-2 disabled:opacity-40"
          >
            Previous
          </button>

          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page + 1 >= totalPages || loading}
            className="rounded-lg border border-white/10 px-4 py-2 disabled:opacity-40"
          >
            Next
          </button>

        </div>
      </div>

    </div>
  );
}
