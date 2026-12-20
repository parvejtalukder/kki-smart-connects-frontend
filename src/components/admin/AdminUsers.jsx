import AdminListState from "@/components/admin/AdminListState";

const AdminUsers = () => (
  <div className="space-y-5">
    <header>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
        Account management
      </p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
        Users
      </h1>
      <p className="mt-1 text-sm text-ink-500">
        Registered account management.
      </p>
    </header>

    <AdminListState
      title="User management is not available yet"
      message="This Admin area is reserved for the dedicated user management phase."
    />
  </div>
);

export default AdminUsers;
