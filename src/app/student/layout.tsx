import { AppHeader } from "@/components/app-header";
import { requireRole } from "@/lib/auth/guards";
import type { RootLayoutProps } from "@/types/next-app";
export default async function StudentLayout({ children }: RootLayoutProps) { const { profile } = await requireRole("student"); return <><AppHeader name={profile.full_name} role="student" />{children}</>; }
