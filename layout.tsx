import { auth } from "@/auth";
import AdminSidebar from "@/components/admin/AdminSidebar";
import SessionProviderClient from "@/components/admin/SessionProviderClient";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  // Middleware already redirects unauthenticated visitors away from /admin,
  // but the login page itself renders through this same layout, so only
  // show the sidebar shell once a session actually exists.
  if (!session?.user) {
    return <SessionProviderClient>{children}</SessionProviderClient>;
  }

  return (
    <SessionProviderClient>
      <div className="min-h-screen flex bg-gray-50">
        <AdminSidebar
          user={{
            name: session.user.name ?? "Admin",
            role: (session.user as any).role,
          }}
        />
        <div className="flex-1 min-w-0">
          <main className="p-6 max-w-6xl mx-auto">{children}</main>
        </div>
      </div>
    </SessionProviderClient>
  );
}
