import prisma from "@/lib/prisma";
import { requirePageCapability } from "@/lib/authz";
import {
  createUserAction,
  resetUserPasswordAction,
  toggleUserActiveAction,
  updateUserRoleAction,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requirePageCapability("users:manage");
  const users = await prisma.adminUser.findMany({
    select: {
      id: true,
      username: true,
      role: true,
      is_active: true,
      created_at: true,
    },
    orderBy: [{ created_at: "desc" }],
  });

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Kelola User</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Fitur ini khusus ADMIN untuk membuat user, ubah role, status akun, dan reset password.
        </p>
      </section>

      <section className="bg-white border border-neutral-200 rounded-xl p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-neutral-900">Tambah User Baru</h2>
        <form action={createUserAction} className="grid gap-3 md:grid-cols-4">
          <input
            name="username"
            placeholder="Username"
            required
            className="h-10 rounded-md border border-neutral-200 px-3 text-sm"
          />
          <input
            name="password"
            type="password"
            placeholder="Password (min. 6)"
            minLength={6}
            maxLength={200}
            title="Password minimal 6 karakter"
            required
            className="h-10 rounded-md border border-neutral-200 px-3 text-sm"
          />
          <select
            name="role"
            defaultValue="STAFF"
            className="h-10 rounded-md border border-neutral-200 px-3 text-sm bg-white"
          >
            <option value="STAFF">STAFF</option>
            <option value="ADMIN">ADMIN</option>
          </select>
          <button
            type="submit"
            className="h-10 rounded-md bg-primary-500 text-white text-sm font-medium hover:bg-primary-600"
          >
            Simpan User
          </button>
        </form>
      </section>

      <section className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50">
              <th className="text-left px-4 py-3 font-semibold text-neutral-600">Username</th>
              <th className="text-left px-4 py-3 font-semibold text-neutral-600">Role</th>
              <th className="text-left px-4 py-3 font-semibold text-neutral-600">Status</th>
              <th className="text-left px-4 py-3 font-semibold text-neutral-600">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-neutral-100 last:border-none">
                <td className="px-4 py-3">
                  <p className="font-medium text-neutral-900">{user.username}</p>
                  <p className="text-xs text-neutral-400">
                    Dibuat {new Date(user.created_at).toLocaleDateString("id-ID")}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <form action={updateUserRoleAction} className="flex items-center gap-2">
                    <input type="hidden" name="userId" value={user.id} />
                    <select
                      name="role"
                      defaultValue={user.role}
                      className="h-9 rounded-md border border-neutral-200 px-2 bg-white"
                    >
                      <option value="STAFF">STAFF</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                    <button
                      type="submit"
                      className="h-9 px-3 rounded-md border border-neutral-200 hover:bg-neutral-50"
                    >
                      Update
                    </button>
                  </form>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex h-7 items-center rounded-full px-3 text-xs font-medium ${
                      user.is_active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {user.is_active ? "Aktif" : "Nonaktif"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <form action={toggleUserActiveAction}>
                      <input type="hidden" name="userId" value={user.id} />
                      <input
                        type="hidden"
                        name="isActive"
                        value={user.is_active ? "false" : "true"}
                      />
                      <button
                        type="submit"
                        className="h-9 px-3 rounded-md border border-neutral-200 hover:bg-neutral-50"
                      >
                        {user.is_active ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                    </form>

                    <form action={resetUserPasswordAction} className="flex items-center gap-2">
                      <input type="hidden" name="userId" value={user.id} />
                      <input
                        type="password"
                        name="newPassword"
                        minLength={6}
                        maxLength={200}
                        title="Password minimal 6 karakter"
                        required
                        placeholder="Password baru"
                        className="h-9 rounded-md border border-neutral-200 px-2"
                      />
                      <button
                        type="submit"
                        className="h-9 px-3 rounded-md border border-neutral-200 hover:bg-neutral-50"
                      >
                        Reset Password
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
