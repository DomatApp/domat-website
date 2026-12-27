import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { GapTest } from "@/components/GapTest";
import { Navbar } from "@/components/Navbar";
import { API_URL } from "@/lib/school/session";

const title = "Test braków z matematyki dla klas 4–8";
const description = "Wybierz klasę, rozwiąż 10 krótkich zadań i od razu zobacz, od czego zacząć powtórkę. Bez zakładania konta.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/test" },
  openGraph: { title, description, url: "/test", images: "/domat.png" },
};

export default function TestPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-blue-600/20 blur-[130px]" />
        <div className="absolute top-1/3 -right-40 h-[520px] w-[520px] rounded-full bg-pink-600/20 blur-[140px]" />
      </div>
      <Navbar />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 sm:px-6">
        <GapTest apiUrl={API_URL} titleTag="h1" />
      </main>
      <Footer />
    </div>
  );
}
