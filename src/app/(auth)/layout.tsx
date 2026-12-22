import { AuthFrame } from "@/components/auth/AuthFrame";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AuthFrame>{children}</AuthFrame>;
}
