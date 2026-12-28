import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { buttonClass } from "@/components/school/buttonClass";

export const metadata: Metadata = { title: "Nie ma takiej strony" };

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <Navbar />
      <main className="flex-1 px-4 py-24 text-center">
        <p className="text-sm font-bold text-pink-300">404</p>
        <h1 className="mt-2 text-3xl font-extrabold text-white">Nie ma takiej strony</h1>
        <p className="mt-4 text-slate-300">Adres jest błędny albo strona została przeniesiona.</p>
        <Link href="/" className={`${buttonClass()} mt-8`}>Strona główna</Link>
      </main>
      <Footer />
    </div>
  );
}
