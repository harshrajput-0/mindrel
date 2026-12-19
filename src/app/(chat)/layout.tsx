import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/Sidebar";
// import { AppHeader } from "@/components/chat/AppHeader";

// TODO (UNCOMMENT): REDIRECT TO LOGIN IF NOT LOGGED IN 
// import { redirect } from "next/navigation";
// import { getSession } from "@/lib/auth/session";



export default async function Layout({ children }: { children: React.ReactNode }) {

  // TODO (UNCOMMENT): REDIRECT TO LOGIN IF NOT LOGGED IN 
  // const session = await getSession();
  // if (!session) redirect("/login");
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "20rem",
          "--sidebar-width-mobile": "20rem",
        } as React.CSSProperties
      }
    >
      <AppSidebar />
      <main className="flex h-svh min-w-0 flex-1 flex-col overflow-hidden">
        {/* <AppHeader /> */}
        {children}
      </main>
    </SidebarProvider>
  );
}
