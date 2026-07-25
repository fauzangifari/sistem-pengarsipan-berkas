import { signOut } from "@/auth";
import NavClient from "@/components/nav-client";
import { requirePageCapability } from "@/lib/authz";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requirePageCapability("arsip:read");

  async function signOutAction() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  return (
    <div className="flex min-h-screen bg-neutral-50 font-sans selection:bg-primary-100 selection:text-primary-700">
      {/* Sidebar & Mobile Header Logic */}
      <NavClient session={session} signOutAction={signOutAction} />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 p-4 lg:p-8 pt-20 lg:pt-8 transition-all duration-300">
          <div className="max-w-[1200px] mx-auto w-full min-h-[calc(100vh-64px)] flex flex-col">
            <div className="flex-1">
              {children}
            </div>
            
            <footer className="w-full mt-12 py-6 border-t border-neutral-200 flex justify-center items-center">
              <p className="text-xs text-neutral-400">
                &copy; {new Date().getFullYear()} PT Bank Rakyat Indonesia (Persero) Tbk.
              </p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
