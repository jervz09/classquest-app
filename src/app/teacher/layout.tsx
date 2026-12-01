import { AppHeader } from "@/components/app-header";
import { requireRole } from "@/lib/auth/guards";
import type { RootLayoutProps } from "@/types/next-app";
export default async function TeacherLayout({ children }: RootLayoutProps) { const { profile } = await requireRole("teacher"); return <><AppHeader name={profile.full_name} role="teacher" />{children}</>; }
