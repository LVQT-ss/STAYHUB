import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { AdminSidebar } from "@/components/admin/sidebar";

export const metadata: Metadata = {
  title: { default: "Admin Dashboard", template: "%s | StayHub Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard allowedRoles={["ADMIN"]} redirectTo="/login">
      <AdminSidebar>{children}</AdminSidebar>
    </AuthGuard>
  );
}
