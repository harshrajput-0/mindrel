import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/Sidebar"

import { MobileSidebarTrigger } from "@/components/layout/MobileSidebarTrigger"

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
      <main>
        <MobileSidebarTrigger />
        {children}
      </main>
    </SidebarProvider>
  )
}