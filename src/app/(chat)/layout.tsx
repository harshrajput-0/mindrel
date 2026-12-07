import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/Sidebar";
import { AppHeader } from "@/components/chat/AppHeader";

export default function Layout({ children }: { children: React.ReactNode }) {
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
        <AppHeader />
        {children}
      </main>
    </SidebarProvider>
  );
}
