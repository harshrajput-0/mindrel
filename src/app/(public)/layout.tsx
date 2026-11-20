import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen flex-col">
            <PublicHeader />
            <main className="flex min-w-0 flex-1 flex-col">
                {children}
            </main>
            <PublicFooter />
        </div>
    )
}