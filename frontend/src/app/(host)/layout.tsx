import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/auth-guard";
import { HostSidebar } from "@/components/host/sidebar";

export const metadata: Metadata = {
  title: { default: "Host Dashboard", template: "%s | StayHub Host" },
  robots: { index: false, follow: false },
};

export default function HostLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard allowedRoles={["HOST"]} redirectTo="/login">
      <HostSidebar>{children}</HostSidebar>
    </AuthGuard>
  );
}
