import AdminShell from "@/components/admin/AdminShell";
import AllowAdminOnly from "@/lib/protection/AllowAdminOnly";

export const metadata = {
  title: "Admin | KKI Smart Connects",
  description: "Administration dashboard for KKI Smart Connects.",
};

export default function AdminLayout({ children }) {
  return (
    <AllowAdminOnly>
      <AdminShell>{children}</AdminShell>
    </AllowAdminOnly>
  );
}
