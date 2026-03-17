import { GuestNavbar } from "@/components/guest/navbar";
import { GuestFooter } from "@/components/guest/footer";

export default function GuestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800">
      {/* Decorative background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -left-40 w-96 h-96 bg-violet-500/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 right-1/4 w-80 h-80 bg-pink-500/15 rounded-full blur-3xl" />
      </div>

      <GuestNavbar />
      <main className="flex-1 relative pt-16">{children}</main>
      <GuestFooter />
    </div>
  );
}
