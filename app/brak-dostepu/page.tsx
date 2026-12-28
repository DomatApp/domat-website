import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/school/Shell";
import { SignOutButton } from "@/components/school/SignOutButton";
import { buttonClass } from "@/components/school/buttonClass";
import { readSession } from "@/lib/school/session";
import { homeOf } from "@/lib/school/token";

export const metadata: Metadata = { title: "Brak dostępu", robots: { index: false, follow: false } };

export default async function ForbiddenPage() {
  const { claims } = await readSession();
  return (
    <Shell narrow>
      <div className="py-16 text-center">
        <p className="text-sm font-bold text-pink-300">403</p>
        <h1 className="mt-2 text-3xl font-extrabold text-white">To konto nie ma tu dostępu</h1>
        <p className="mt-4 text-slate-300">Ta część jest dla innej roli. Wróć do swojego panelu albo zaloguj się na inne konto.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={homeOf(claims?.roles ?? [])} className={buttonClass()}>Mój panel</Link>
          <SignOutButton />
        </div>
      </div>
    </Shell>
  );
}
