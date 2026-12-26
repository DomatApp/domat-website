import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Panel szkoły",
  description: "Logowanie nauczycieli i uczniów do klas w DoMat.",
  robots: { index: false, follow: false },
};

export default function SchoolLayout({ children }: { children: React.ReactNode }) {
  return children;
}
