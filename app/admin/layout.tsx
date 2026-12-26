import type { Metadata } from "next";
import { RolesProvider } from "@/components/admin/Roles";
import { readSession } from "@/lib/school/session";

export const metadata: Metadata = {
  title: "Panel admina",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { claims } = await readSession();
  return <RolesProvider roles={claims?.roles ?? []}>{children}</RolesProvider>;
}
